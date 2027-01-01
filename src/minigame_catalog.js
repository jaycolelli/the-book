// ============================================================================
// THE BOOK — Complete 40-Level (250-Step) Verse-Themed Mini-Game Catalog
// Every step across Genesis 1 to Revelation 22 maps to a chase-cam 3D action
// mini-game template with authentic BSB verse theming & active opposition.
// Templates: runner | escape | gather | herd | build | sling | sail | ascend
// ============================================================================

export const BIOME_THEMES = {
  eden: {
    sky: 0x7fd2ff, fog: 0xaee6ff, ground: 0x4ca94d, track: 0xd9c28a,
    rail: 0xffe08a, accent: 0x50e890, hazard: 0x8b5a2b, water: 0x26b4e6,
    sun: 0xfff6d6,
  },
  east_eden: {
    sky: 0xdcb484, fog: 0xd4aa7c, ground: 0x8e7246, track: 0xc29e68,
    rail: 0xf4c468, accent: 0xffb347, hazard: 0x6e3b24, water: 0x3b8698,
    sun: 0xffe0a8,
  },
  preflood: {
    sky: 0x5e7c94, fog: 0x728da3, ground: 0x4f7848, track: 0x9b825d,
    rail: 0x80d8ff, accent: 0x5cd6ff, hazard: 0x3e4c59, water: 0x1e5c8a,
    sun: 0xd9ecff,
  },
  babel: {
    sky: 0xe3b87d, fog: 0xdca96c, ground: 0xb68a52, track: 0xd4a96e,
    rail: 0xffcf70, accent: 0xff9f40, hazard: 0x7b3f20, water: 0x3b7b9e,
    sun: 0xffe2a8,
  },
  uz_steppe: {
    sky: 0xd9b98b, fog: 0xd3af7f, ground: 0xa48554, track: 0xcab07e,
    rail: 0xf6d27a, accent: 0xffca58, hazard: 0x694228, water: 0x3a7f96,
    sun: 0xffe8b8,
  },
  canaan_hills: {
    sky: 0x8bc9f5, fog: 0xb5dbf2, ground: 0x6c934c, track: 0xd2bd8e,
    rail: 0xffe082, accent: 0x7be888, hazard: 0x6b4730, water: 0x2a93c7,
    sun: 0xfff5d4,
  },
  egypt_nile: {
    sky: 0xe6c385, fog: 0xe0b97a, ground: 0xd2a866, track: 0xe5cb93,
    rail: 0xffd564, accent: 0x38d9c0, hazard: 0x8c3a22, water: 0x1c7ea6,
    sun: 0xfff0c0,
  },
  sinai_canyon: {
    sky: 0xdc9d6e, fog: 0xd49263, ground: 0xa8643c, track: 0xcf8e5d,
    rail: 0xffb74d, accent: 0xff7b38, hazard: 0x5c2614, water: 0x1d6f96,
    sun: 0xffd79e,
  },
  royal_jerusalem: {
    sky: 0x99cef5, fog: 0xc4e0f5, ground: 0xb8a378, track: 0xe6d8b5,
    rail: 0xffdf78, accent: 0xffd24c, hazard: 0x6c4a32, water: 0x2d87b8,
    sun: 0xfff6dc,
  },
  mesopotamia_babylon: {
    sky: 0x89a8d6, fog: 0xa6bad6, ground: 0x9c7b52, track: 0xc7a778,
    rail: 0x5cc4ff, accent: 0xffaa44, hazard: 0x5c3024, water: 0x256799,
    sun: 0xffe3b0,
  },
  galilee_mediterranean: {
    sky: 0x74c6f7, fog: 0xa8ddf7, ground: 0x5e9652, track: 0xd8c9a0,
    rail: 0x88f0ff, accent: 0x4de8c8, hazard: 0x4a5568, water: 0x177fb8,
    sun: 0xfff7dc,
  },
  new_jerusalem: {
    sky: 0xb8d9ff, fog: 0xd6e8ff, ground: 0xd8c89a, track: 0xfff3cc,
    rail: 0x80f0ff, accent: 0xffe680, hazard: 0x5a4c8a, water: 0x4fd8ff,
    sun: 0xffffff,
  },
};

function s(id, template, title, ref, goal, opts = {}) {
  return {
    id,
    template,
    title,
    ref,
    goal,
    itemLabel: opts.item || null,
    hazardLabel: opts.hazard || null,
    pursuerLabel: opts.pursuer || null,
    targetOverride: opts.target || null,
    durationOverride: opts.duration || null,
  };
}

export const LEVEL_MINIGAMES = {
  // ---------------- LEVEL 1: THE GARDEN OF EDEN (10 steps) ----------------
  1: {
    biome: 'eden',
    steps: [
      s('light', 'runner', 'Dawn Over the Void', 'Genesis 1:3–4', 'Race the morning ridge through shafts of golden light—dodge shadow-pillars!'),
      s('earth', 'gather', 'Seeds of the Blooming Earth', 'Genesis 1:12', 'Gather 12 golden seeds across the wildflower valley while dodging tumbling boulders!', { item: 'Seeds' }),
      s('creatures', 'herd', 'Meadow of Living Creatures', 'Genesis 1:25', 'Guide the joyful creatures through 10 sunlit gates past charging rockslides!'),
      s('waters', 'sail', 'Four Headwaters of Eden', 'Genesis 2:10', 'Steer your reed raft down the rushing headwaters past rapids and river rocks!'),
      s('god_presence', 'ascend', 'Ascent to the Northern Sanctuary', 'Genesis 2:15–17', 'Climb the sunlit sanctuary steps while dodging rolling stones and wind gusts!'),
      s('tree_of_life', 'gather', 'Fruits of the Garden', 'Genesis 2:9', 'Collect 12 radiant garden fruits while avoiding sweeping thorn-gusts!', { item: 'Fruits' }),
      s('npc_adam', 'herd', 'Naming Every Living Creature', 'Genesis 2:19–20', 'Lead the parade of creatures cleanly through 10 golden naming arches!'),
      s('npc_eve', 'runner', 'Walk Through the Heart of Eden', 'Genesis 2:22–23', 'Carve down the blooming garden trail—leap fallen logs and rolling stones!'),
      s('serpent_whisper', 'escape', 'Flee the Shadowed Glade', 'Genesis 3:1', 'Outrun the creeping mist of deceit back toward the sunlit clearing!', { pursuer: 'Creeping Mist' }),
      s('tree_of_knowledge', 'escape', 'Storm Over the Eastern Glade', 'Genesis 3:4–5', 'Sprint out of the darkening glade as thunderbolts and falling branches strike!', { pursuer: 'Gathering Storm' }),
    ],
  },

  // ---------------- LEVEL 2: OUTSIDE EDEN — CAIN & ABEL (8 steps) ----------------
  2: {
    biome: 'east_eden',
    steps: [
      s('p1_gate', 'escape', 'Past the Flaming Sword', 'Genesis 3:24', 'Sprint east from the guarded gate while dodging sweeping sparks and falling stones!', { pursuer: 'Fiery Barrier' }),
      s('p2_homestead', 'build', 'Build the First Homestead', 'Genesis 4:1–2', 'Lock 10 timber beams into place along the homestead ridge while dodging dust-devils!', { item: 'Beams' }),
      s('p3_cain_fields', 'gather', 'Harvest of the Tilled Soil', 'Genesis 4:2–3', 'Gather 12 sheaves of wheat across the furrowed fields past rolling boulders!', { item: 'Sheaves' }),
      s('p4_abel_flock', 'herd', 'Shepherd Abel’s Firstborn Flock', 'Genesis 4:4', 'Guide the white flock through 10 pasture gates past lurking shadow-wolves!'),
      s('p5_altars_warning', 'ascend', 'Climb to the Twin Altars', 'Genesis 4:5–7', 'Ascend the altar ridge through swirling smoke gusts and collapsing ledges!'),
      s('p6_field_mercy', 'escape', 'Outrun the Rising Dust Storm', 'Genesis 4:8–15', 'Race across the windswept plains ahead of the roaring dust squall!', { pursuer: 'Dust Squall' }),
      s('p7_seth', 'runner', 'Trail of the Appointed Line', 'Genesis 4:25–26', 'Dash down the sunlit valley road, jumping ravines and dodging rolling rocks!'),
      s('p8_enoch', 'ascend', 'Walk with God Upward', 'Genesis 5:22–24', 'Ascend the radiant highland stairway past tumbling stones to the summit!'),
    ],
  },

  // ---------------- LEVEL 3: NOAH’S ARK & THE FLOOD (8 steps) ----------------
  3: {
    biome: 'preflood',
    steps: [
      s('p1_call', 'runner', 'Messenger of Righteousness', 'Genesis 6:8–9', 'Race through the darkening foothills past scoffers’ patrols and rolling boulders!'),
      s('p2_cypress', 'gather', 'Haul the Cypress Timber', 'Genesis 6:14', 'Collect 12 seasoned cypress logs while dodging mudslides and lightning strikes!', { item: 'Timbers' }),
      s('p3_blueprint', 'build', 'Frame the Great Ark', 'Genesis 6:15–16', 'Place 10 massive hull planks in rhythm along the Ark ramp past swinging beams!', { item: 'Planks' }),
      s('p4_covenant', 'build', 'Seal the Ark with Pitch', 'Genesis 6:18', 'Lock 10 watertight pitch seals along the upper deck while storm hail falls!', { item: 'Seals' }),
      s('p5_creatures', 'herd', 'Two by Two Up the Ramp', 'Genesis 6:19–20', 'Guide pairs of creatures through 10 Ark-bound gates ahead of the squalls!'),
      s('p6_obedience', 'gather', 'Store Provisions for the Voyage', 'Genesis 6:22; 7:1', 'Gather 12 grain sacks for the Ark while avoiding rolling barrels and gusts!', { item: 'Provisions' }),
      s('p7_storm', 'escape', 'Outrun the Rising Floodwaters', 'Genesis 7:4, 11', 'Sprint up the valley ridge to the Ark as the surging floodwall roars behind you!', { pursuer: 'Floodwall' }),
      s('p8_door', 'sail', 'Ride the First Flood Waves', 'Genesis 7:16', 'Steer the Ark’s bow through crashing storm swells and drifting timber!'),
    ],
  },

  // ---------------- LEVEL 4: THE TOWER OF BABEL (8 steps) ----------------
  4: {
    biome: 'babel',
    steps: [
      s('p1_nations', 'runner', 'Journey Across the Plain', 'Genesis 10:1, 32', 'Carve across the sunlit Shinar caravan trail, dodging stray carts and boulders!'),
      s('p2_shinar', 'gather', 'Clay of the Shinar Valley', 'Genesis 11:1–2', 'Collect 12 baskets of river clay while dodging sweeping sand-whirlwinds!', { item: 'Clay' }),
      s('p3_kilns', 'build', 'Fire the Kiln Bricks', 'Genesis 11:3', 'Stack 10 kiln-fired bricks with bitumen mortar while dodging flying kiln embers!', { item: 'Bricks' }),
      s('p4_ambition', 'ascend', 'Climb the Lower Ziggurat', 'Genesis 11:4', 'Sprint up the stepped brick ramps past falling masonry and builder patrols!'),
      s('p5_tower', 'build', 'Raise the High Tiers', 'Genesis 10:10; 11:4', 'Lock 10 high-tier stone blocks into the tower wall while scaffolding sways!', { item: 'Blocks' }),
      s('p6_lord_comes_down', 'ascend', 'Ascend to the Cloud Deck', 'Genesis 11:5', 'Climb the narrow upper ledges as wind gusts and collapsing steps test your footing!'),
      s('p7_nothing_impossible', 'sling', 'Shatter the Pride Seals', 'Genesis 11:6', 'Time 7 resonant strikes on the tower’s boastful crests while dodging falling stones!'),
      s('p8_tongues', 'escape', 'Scattering of the Nations', 'Genesis 11:7–9', 'Race down from the crumbling tower ahead of the collapsing brick cascade!', { pursuer: 'Falling Tiers' }),
    ],
  },

  // ---------------- LEVELS 5–10: JOB & PATRIARCHS ----------------
  5: {
    biome: 'uz_steppe',
    steps: [
      s('s1', 'herd', 'Flocks of the Land of Uz', 'Job 1:1, 3', 'Guide Job’s vast flocks through 10 pasture gates past desert whirlwinds!'),
      s('s2', 'escape', 'Outrun the Desert Windstorm', 'Job 1:21', 'Sprint across the steppe ahead of the howling desert gale and falling embers!', { pursuer: 'Desert Gale' }),
      s('s3', 'runner', 'Road Through the Ash Valley', 'Job 2:8, 13', 'Endure the rocky valley sprint—leap fissures and dodge sweeping dust storms!'),
      s('s4', 'sling', 'Stand Firm Against Doubt', 'Job 19:25', 'Send 7 golden beacons through swirling storm clouds while dodging lightning!'),
      s('s5', 'escape', 'Voice From the Whirlwind', 'Job 38:1–4', 'Race along the canyon rim as the mighty whirlwind surges and hailstones fall!', { pursuer: 'Whirlwind' }),
      s('s6', 'gather', 'Double Restoration of Uz', 'Job 42:5, 10', 'Gather 13 blessings of restoration across the renewed steppe past rolling rocks!', { item: 'Blessings' }),
    ],
  },
  6: {
    biome: 'uz_steppe',
    steps: [
      s('s1', 'runner', 'Departing Ur of the Chaldeans', 'Genesis 11:31', 'Lead the caravan out of Ur along the river road—dodge patrols and carts!'),
      s('s2', 'herd', 'Journey Toward the Promised Land', 'Genesis 12:1–3', 'Guide the pilgrim caravan through 10 desert way-gates past sandstorms!'),
      s('s3', 'build', 'Build the Altar at Moreh', 'Genesis 12:6–7', 'Place 10 uncut altar stones beneath the great oak while avoiding rolling boulders!', { item: 'Stones' }),
      s('s4', 'herd', 'Dividing the Grazing Lands', 'Genesis 13:8–9', 'Guide Abram’s herds cleanly through 10 highland passes away from rival patrols!'),
      s('s5', 'runner', 'Meeting Melchizedek of Salem', 'Genesis 14:18–19', 'Dash down the King’s Valley trail past raiders’ barricades and rolling stones!'),
      s('s6', 'gather', 'Count the Stars of Promise', 'Genesis 15:5–6', 'Gather 13 falling starlight shards across the night ridge past dark gusts!', { item: 'Stars' }),
    ],
  },
  7: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Haste at the Oaks of Mamre', 'Genesis 18:1–2', 'Sprint between tent and grove to welcome the visitors—leap logs and boulders!'),
      s('s2', 'gather', 'Prepare the Feast of Hospitality', 'Genesis 18:14', 'Collect 13 choice provisions across Mamre’s hills past sweeping gusts!', { item: 'Provisions' }),
      s('s3', 'runner', 'Joy at the Birth of Isaac', 'Genesis 21:1–3', 'Carve down the sunlit Beersheba ridge, leaping dry wadis and rolling rocks!'),
      s('s4', 'ascend', 'Climb Mount Moriah', 'Genesis 22:2, 6', 'Ascend the steep mountain path carrying firewood past tumbling scree and ledges!'),
      s('s5', 'build', 'Altar on the Summit', 'Genesis 22:8, 11–13', 'Place 10 altar stones on Moriah’s peak while dodging mountain squalls!', { item: 'Stones' }),
      s('s6', 'gather', 'Water at Rebekah’s Well', 'Genesis 24:15, 67', 'Fill and carry 13 water jars from the well past charging camel caravans!', { item: 'Jars' }),
    ],
  },
  8: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Hills of Two Nations', 'Genesis 25:23', 'Race along the rugged ridge road—dodge rolling boulders and canyon patrols!'),
      s('s2', 'gather', 'Gather the Stones at Bethel', 'Genesis 28:11', 'Collect 13 twilight stones across the rocky hill before nightfall closes in!', { item: 'Stones' }),
      s('s3', 'ascend', 'Jacob’s Ladder to Heaven', 'Genesis 28:12–15', 'Ascend the radiant golden stairway—leap fading steps and dodge wind bursts!'),
      s('s4', 'herd', 'Shepherd Laban’s Flocks', 'Genesis 29:18, 20', 'Guide the speckled flocks through 10 Haran gates past prowling coyotes!'),
      s('s5', 'sling', 'Hold Fast Until Daybreak', 'Genesis 32:24, 28', 'Stand firm at the ford of Jabbok—strike 7 dawn crests while dodging shockwaves!'),
      s('s6', 'runner', 'Crossing to Meet Esau', 'Genesis 33:4', 'Sprint down the valley road past dust-storms and barricades toward reconciliation!'),
    ],
  },
  9: {
    biome: 'egypt_nile',
    steps: [
      s('s1', 'runner', 'Errand to Shechem & Dothan', 'Genesis 37:3', 'Dash across the sunlit hill trails wearing the bright tunic—dodge rockslides!'),
      s('s2', 'gather', 'Sheaves of the Dream', 'Genesis 37:7, 9', 'Gather 13 golden wheat sheaves across the glowing field past sweeping gusts!', { item: 'Sheaves' }),
      s('s3', 'escape', 'Ambush at Dothan', 'Genesis 37:23–24', 'Sprint through the canyon past closing rockfalls and pursuing raiders!', { pursuer: 'Canyon Dust' }),
      s('s4', 'runner', 'Caravan Trail to Egypt', 'Genesis 37:28', 'Carve along the desert trade route—dodge rolling spice crates and sandstorms!'),
      s('s5', 'build', 'Steward of Potiphar’s House', 'Genesis 39:2–3', 'Organize 10 royal storehouse chests in rhythm while dodging bustling patrols!', { item: 'Chests' }),
      s('s6', 'sling', 'Interpret the Royal Dreams', 'Genesis 40:8', 'Align 7 golden dream-seals in the prison courtyard while dodging falling shadows!'),
    ],
  },
  10: {
    biome: 'egypt_nile',
    steps: [
      s('s1', 'runner', 'Ride to Pharaoh’s Palace', 'Genesis 41:15–16', 'Race down the Nile avenue—dodge royal guards and bronze chariots!'),
      s('s2', 'runner', 'Chariot of the Vizier', 'Genesis 41:41–43', 'Carve at full speed along the avenue of obelisks—leap barriers and pass gates!'),
      s('s3', 'gather', 'Fill the Seven-Year Granaries', 'Genesis 41:48–49', 'Collect 14 golden grain sacks before the famine wind overtakes the silos!', { item: 'Grain' }),
      s('s4', 'herd', 'Guide the Caravan From Canaan', 'Genesis 42:6', 'Steer the brothers’ grain-laden donkeys through 10 border gates past sand squalls!'),
      s('s5', 'build', 'Load the Wagons of Goshen', 'Genesis 45:3–5', 'Stack 11 royal supply crates onto Jacob’s wagons while dodging palace patrols!', { item: 'Crates' }),
      s('s6', 'runner', 'Journey Down to Goshen', 'Genesis 50:20', 'Sprint along the fertile Nile delta trail, leaping canals and rolling stones!'),
    ],
  },

  // ---------------- LEVELS 11–16: EXODUS – DEUTERONOMY ----------------
  11: {
    biome: 'egypt_nile',
    steps: [
      s('s1', 'sail', 'Basket Among the Reeds', 'Exodus 2:3', 'Steer the woven papyrus basket down the rushing Nile past crocodiles and rocks!'),
      s('s2', 'escape', 'Flight Into Midian', 'Exodus 2:15', 'Outrun Pharaoh’s desert scouts across the dunes and canyon passes!', { pursuer: 'Royal Scouts' }),
      s('s3', 'ascend', 'Climb Mount Horeb', 'Exodus 3:2', 'Ascend the rocky crags toward the blazing bush—dodge falling scree and gusts!'),
      s('s4', 'runner', 'Approach Holy Ground', 'Exodus 3:5', 'Carve carefully up the glowing canyon trail past rolling boulders and fissures!'),
      s('s5', 'sling', 'Sign of the Shepherd’s Staff', 'Exodus 3:14', 'Channel 7 golden light-pulses at the desert seals while dodging swirling sparks!'),
      s('s6', 'runner', 'Return Toward Egypt', 'Exodus 4:12', 'Sprint down the mountain pass—leap canyon gaps and outmaneuver desert patrols!'),
    ],
  },
  12: {
    biome: 'egypt_nile',
    steps: [
      s('s1', 'runner', 'March to Pharaoh’s Court', 'Exodus 5:1', 'Dash through the temple colonnade dodging patrolling spear-guards and barricades!'),
      s('s2', 'sail', 'Across the Crimson Nile', 'Exodus 7:20', 'Steer your skiff through surging red currents and drifting stone barges!'),
      s('s3', 'escape', 'Through the Three-Day Darkness', 'Exodus 10:21–22', 'Follow the golden lantern path out of the encroaching shadow-wall!', { pursuer: 'Shadow Wall' }),
      s('s4', 'herd', 'Bring the Unblemished Lamb', 'Exodus 12:5, 7', 'Guide the spotless lamb through 10 Goshen lanes past Egyptian patrols!'),
      s('s5', 'build', 'Mark the Doorposts', 'Exodus 12:13', 'Apply 11 covenant marks along the Goshen homes before the midnight bell tolls!', { item: 'Doorposts' }),
      s('s6', 'escape', 'Exodus From Egypt', 'Exodus 12:31, 41', 'Lead the swift night march out of Ramses ahead of the gathering alarm!', { pursuer: 'City Alarm' }),
    ],
  },
  13: {
    biome: 'sinai_canyon',
    steps: [
      s('s1', 'runner', 'Follow the Pillar of Fire', 'Exodus 13:21', 'Sprint beneath the blazing pillar—carve past desert crags and night patrols!'),
      s('s2', 'escape', 'Chariots at Pi-hahiroth', 'Exodus 14:13–14', 'Outrun Pharaoh’s thundering chariot dust along the sea-shore ridge!', { pursuer: 'Chariots' }),
      s('s3', 'sling', 'Stretch Out the Staff', 'Exodus 14:16', 'Send 7 wind-surges into the dark storm swells while dodging crashing spray!'),
      s('s4', 'escape', 'Between the Walls of Water', 'Exodus 14:21–22', 'Race across the dry seabed corridor as towering water walls press in behind you!', { pursuer: 'Closing Sea' }),
      s('s5', 'escape', 'Reach the Eastern Shore', 'Exodus 14:27, 30', 'Sprint the final surge up the sandy bank ahead of the returning tide!', { pursuer: 'Returning Tide' }),
      s('s6', 'gather', 'Tambourines of Miriam’s Song', 'Exodus 15:1–2', 'Collect 14 golden song-banners along the shore while leaping rolling surf-rocks!', { item: 'Banners' }),
    ],
  },
  14: {
    biome: 'sinai_canyon',
    steps: [
      s('s1', 'gather', 'Gather the Morning Manna', 'Exodus 16:4, 15', 'Collect 14 baskets of white manna before the desert sun melts it—dodge whirlwinds!', { item: 'Manna' }),
      s('s2', 'sling', 'Strike the Rock at Horeb', 'Exodus 17:6', 'Time 7 staff strikes on the glowing rock face while dodging canyon boulders!'),
      s('s3', 'ascend', 'Ascend Thundering Mount Sinai', 'Exodus 19:16, 18', 'Climb the shaking mountain path dodging telegraphed lightning and collapsing ledges!'),
      s('s4', 'build', 'Carve the First Tablets', 'Exodus 20:2–3', 'Lock 11 glowing stone commandments into place while mountain winds howl!', { item: 'Tablets' }),
      s('s5', 'runner', 'Carry the Law to the Camp', 'Exodus 20:12–17', 'Race down the switchback ridge—leap crevices and dodge rolling stones!'),
      s('s6', 'build', 'Build the Twelve-Pillar Altar', 'Exodus 24:7', 'Raise 12 memorial pillars at Sinai’s foot past swirling desert gusts!', { item: 'Pillars' }),
    ],
  },
  15: {
    biome: 'sinai_canyon',
    steps: [
      s('s1', 'gather', 'Offerings of Gold & Linen', 'Exodus 25:8', 'Collect 14 sanctuary offerings across the camp while dodging dust-devils!', { item: 'Offerings' }),
      s('s2', 'build', 'Craft the Ark of the Covenant', 'Exodus 25:10, 22', 'Assemble 11 acacia-and-gold panels in rhythm while sparks fly!', { item: 'Panels' }),
      s('s3', 'escape', 'Descend From the Mountain', 'Exodus 32:19, 32', 'Race down the canyon trail ahead of rolling rockslides and thunder!', { pursuer: 'Rockslide' }),
      s('s4', 'ascend', 'Climb to the Cleft of the Rock', 'Exodus 34:6', 'Ascend the high granite ledges through gusting winds and falling scree!'),
      s('s5', 'build', 'Raise the Tabernacle Curtains', 'Exodus 40:34', 'Lock 12 sanctuary frames into place before the cloud of glory descends!', { item: 'Frames' }),
      s('s6', 'runner', 'Walk the Path of Holiness', 'Leviticus 19:2, 18', 'Carve cleanly down the sunlit camp avenue—dodge stumbling blocks and gusts!'),
    ],
  },
  16: {
    biome: 'sinai_canyon',
    steps: [
      s('s1', 'gather', 'Cluster of Grapes From Eshcol', 'Numbers 13:27, 30', 'Scout the valley and gather 14 clusters while dodging giant-city patrols!', { item: 'Clusters' }),
      s('s2', 'runner', 'Carry the Aaronic Blessing', 'Numbers 6:24–26', 'Sprint across the golden wilderness trail, leaping wadis and rolling boulders!'),
      s('s3', 'ascend', 'Raise the Bronze Standard', 'Numbers 21:8–9', 'Climb the central desert ridge past darting hazards and falling rocks!'),
      s('s4', 'runner', 'March of the Shema', 'Deuteronomy 6:4–5', 'Dash down the plains of Moab—carve past dust storms and rock barriers!'),
      s('s5', 'herd', 'Lead the Tribes to Choose Life', 'Deuteronomy 30:19', 'Guide the twelve banners through 11 covenant gates past desert whirlwinds!'),
      s('s6', 'ascend', 'Summit of Mount Nebo', 'Deuteronomy 34:1, 4', 'Climb the high Pisgah trail past tumbling stones to behold the Promised Land!'),
    ],
  },

  // ---------------- LEVELS 17–22: JOSHUA, JUDGES, RUTH & SAMUEL ----------------
  17: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Charge of Courage', 'Joshua 1:8–9', 'Sprint through the camp of Shittim—leap barricades and dodge rolling carts!'),
      s('s2', 'escape', 'Escape From Jericho’s Roof', 'Joshua 2:11, 18', 'Dash along the wall-road past city watchmen to the scarlet-cord descent!', { pursuer: 'Watchmen' }),
      s('s3', 'escape', 'Cross the Parted Jordan', 'Joshua 3:15–17', 'Race across the riverbed corridor before the heaped-up waters surge back!', { pursuer: 'Jordan Surge' }),
      s('s4', 'build', 'Twelve Stones at Gilgal', 'Joshua 4:6–7', 'Stack 12 river boulders into the Gilgal memorial while dodging wind gusts!', { item: 'Stones' }),
      s('s5', 'runner', 'Scout Before Jericho', 'Joshua 5:14–15', 'Carve through the palm valley—dodge enemy sentries and falling stones!'),
      s('s6', 'sling', 'Trumpets & Shout at Jericho', 'Joshua 6:16, 20', 'Sound 8 ram’s-horn blasts at Jericho’s glowing wall joints while dodging debris!'),
    ],
  },
  18: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'build', 'Altar of Uncut Stones on Ebal', 'Joshua 8:30, 34', 'Place 12 stone blocks on Mount Ebal’s ridge past tumbling scree!', { item: 'Stones' }),
      s('s2', 'runner', 'All-Night March to Gibeon', 'Joshua 10:12–13', 'Race down the Beth-horon pass under the standing sun—dodge hailstones and patrols!'),
      s('s3', 'ascend', 'Caleb Claims Hebron’s Heights', 'Joshua 14:11–12', 'Climb the steep hill-country trail past rolling boulders and collapsing ledges!'),
      s('s4', 'gather', 'Allotments of the Twelve Tribes', 'Joshua 21:43, 45', 'Collect 14 boundary markers across Canaan’s hills past sweeping patrols!', { item: 'Markers' }),
      s('s5', 'herd', 'Gather the Tribes at Shechem', 'Joshua 24:14–15', 'Guide the assembly through 11 valley gates past crosswind gusts!'),
      s('s6', 'build', 'Raise the Witness Stone', 'Joshua 24:26–27', 'Set 12 foundation stones beneath the oak of Shechem past falling rocks!', { item: 'Stones' }),
    ],
  },
  19: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Summons From Deborah’s Palm', 'Judges 4:4–5', 'Carry Deborah’s urgent scroll north—dodge iron-chariot patrols and rocks!'),
      s('s2', 'escape', 'Charge Down Mount Tabor', 'Judges 4:14–15', 'Sprint through the Kishon torrent as storm flash-floods sweep the chariots!', { pursuer: 'Kishon Flood' }),
      s('s3', 'gather', 'Banners of Victory', 'Judges 5:2–3', 'Gather 14 celebration banners along the hills while leaping muddy ravines!', { item: 'Banners' }),
      s('s4', 'gather', 'Threshing Wheat in Secret', 'Judges 6:12, 14', 'Collect 14 hidden wheat bundles before Midianite scouts sweep the valley!', { item: 'Wheat' }),
      s('s5', 'runner', 'Run to the Dewy Fleece', 'Judges 6:36–38', 'Dash across the twilight threshing floor—dodge night raiders and boulders!'),
      s('s6', 'sling', 'Three Hundred Torches & Jars', 'Judges 7:20', 'Shatter 8 clay jars & sound trumpets on the ridge while dodging flying sparks!'),
    ],
  },
  20: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Trail of Zorah & Eshtaol', 'Judges 13:5, 24', 'Sprint through the terraced hill country—leap stone walls and rolling boulders!'),
      s('s2', 'escape', 'Vineyards of Timnah', 'Judges 14:5–6', 'Outrun the roaring shadow-cat through the terraced vineyard rows!', { pursuer: 'Charging Lion' }),
      s('s3', 'gather', 'Sweetness From the Strong', 'Judges 14:14', 'Gather 14 golden honeycombs across the rocky cleft past darting hornets!', { item: 'Honey' }),
      s('s4', 'ascend', 'Climb to the Spring at Lehi', 'Judges 15:18–19', 'Ascend the parched limestone cliffs past falling rocks to the gushing spring!'),
      s('s5', 'ascend', 'Carry the Gates Up Hebron Hill', 'Judges 16:3', 'Power up the steep hillside carrying the gate-posts past patrolling guards!'),
      s('s6', 'sling', 'Brace Between the Pillars', 'Judges 16:28', 'Land 8 mighty pillar-shoves in rhythm while dodging falling ceiling tiles!'),
    ],
  },
  21: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Road From Moab to Bethlehem', 'Ruth 1:16–17', 'Sprint along the dusty mountain highway—dodge rockslides and bandits’ patrols!'),
      s('s2', 'gather', 'Gleaning in Boaz’s Barley Field', 'Ruth 2:2–3', 'Gather 15 golden barley sheaves before dusk while dodging rolling harvest-carts!', { item: 'Barley' }),
      s('s3', 'herd', 'Shelter Under the LORD’s Wings', 'Ruth 2:12', 'Guide the harvest carriers through 11 terraced field gates past dust squalls!'),
      s('s4', 'runner', 'Night Path to the Threshing Floor', 'Ruth 3:11', 'Carve swiftly along the lantern-lit ridge—leap low walls and avoid watchmen!'),
      s('s5', 'build', 'Witnesses at Bethlehem’s Gate', 'Ruth 4:9–10', 'Seat 12 town elders’ stones at the gate court while dodging bustling crowds!', { item: 'Witnesses' }),
      s('s6', 'runner', 'Joyful Procession in Bethlehem', 'Ruth 4:14, 17', 'Race down the sunlit town avenue leaping festival arches and rolling barrels!'),
    ],
  },
  22: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'ascend', 'Ascend to the House at Shiloh', '1 Samuel 1:10–11, 27', 'Climb the sanctuary steps past wind gusts and rolling flagstones!'),
      s('s2', 'runner', 'Song of the Exalted Horn', '1 Samuel 2:1–2', 'Sprint across the Ephraim ridge—carve past rock barriers and falling debris!'),
      s('s3', 'gather', 'Trim the Lamps Before Dawn', '1 Samuel 3:9–10', 'Light and collect 15 golden sanctuary lamps before the night shadows close in!', { item: 'Lamps' }),
      s('s4', 'runner', 'Circuit of the Prophet', '1 Samuel 3:19–20', 'Ride from Dan to Beersheba along the ridge—dodge patrols and boulders!'),
      s('s5', 'herd', 'Escort the Ark to Beth-shemesh', '1 Samuel 6:13–14', 'Guide the ox-drawn cart through 12 valley gates past rolling rocks!'),
      s('s6', 'build', 'Raise the Stone of Ebenezer', '1 Samuel 7:12', 'Stack 12 victory stones at Mizpah while storm thunderbolts strike!', { item: 'Stones' }),
    ],
  },

  // ---------------- LEVELS 23–28: KINGDOM & WISDOM ----------------
  23: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Assembly at Ramah', '1 Samuel 8:6–7', 'Race up the hill-country road dodging rushing crowds and rolling carts!'),
      s('s2', 'herd', 'Search for the Lost Donkeys', '1 Samuel 10:1, 24', 'Guide the stray herd through 12 canyon gates past prowling wolves!'),
      s('s3', 'escape', 'Storm Over Gilgal', '1 Samuel 15:22', 'Outrun the sweeping highland squall and tumbling boulders!', { pursuer: 'Highland Squall' }),
      s('s4', 'runner', 'Journey to Bethlehem', '1 Samuel 16:7', 'Dash along the cedar-lined trail dodging patrols and fallen branches!'),
      s('s5', 'herd', 'Call the Youngest Shepherd', '1 Samuel 16:12–13', 'Guide David’s sheep through 12 sunlit meadow gates past lurking bears!'),
      s('s6', 'sling', 'Chords of Peace', '1 Samuel 16:23', 'Send 8 golden harp-notes into the storm shadows while dodging dark gusts!'),
    ],
  },
  24: {
    biome: 'canaan_hills',
    steps: [
      s('s1', 'runner', 'Provisions to the Valley of Elah', '1 Samuel 17:4, 8', 'Sprint down the ridge road carrying bread & cheese—dodge Philistine scouts!'),
      s('s2', 'escape', 'Defend the Flock From Lion & Bear', '1 Samuel 17:37', 'Sprint across the rocky pasture ahead of the charging shadow-beast!', { pursuer: 'Charging Beast' }),
      s('s3', 'gather', 'Five Smooth Stones From the Brook', '1 Samuel 17:40, 45', 'Collect 15 smooth brook stones along the rushing stream—dodge javelins & rocks!', { item: 'Stones' }),
      s('s4', 'sling', 'Sling Against Goliath’s Crest', '1 Samuel 17:49–50', 'Dodge thrown bronze spears & shockwaves—land 8 clean sling hits to topple the giant!'),
      s('s5', 'runner', 'Flight With Jonathan’s Signal', '1 Samuel 18:3–4', 'Race across the open field past royal patrols and flying signal arrows!'),
      s('s6', 'escape', 'Escape Through En-gedi Caves', '1 Samuel 24:10, 12', 'Outrun Saul’s searching patrol through the winding cliffside trail!', { pursuer: 'Royal Patrol' }),
    ],
  },
  25: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'runner', 'Ride to Hebron’s Coronation', '2 Samuel 5:3–4', 'Carve through the Judean hills—leap ravines and dodge rival pickets!'),
      s('s2', 'herd', 'Procession of the Ark to Zion', '2 Samuel 6:14–15', 'Guide the joyful Ark procession through 12 city gates past rolling drums & gusts!'),
      s('s3', 'build', 'Foundations of the House of David', '2 Samuel 7:16', 'Place 12 royal cedar beams along Mount Zion while wind squalls blow!', { item: 'Beams' }),
      s('s4', 'herd', 'Through the Shadowed Valley', 'Psalm 23:1–4', 'Shepherd the flock through 12 still-water gates past dark valley hazards!'),
      s('s5', 'escape', 'Stronghold of Light', 'Psalm 27:1', 'Sprint toward the radiant hilltop fortress ahead of the encroaching shadow!', { pursuer: 'Darkness' }),
      s('s6', 'gather', 'Enter His Gates With Thanksgiving', 'Psalm 100:1–3, 5', 'Collect 15 golden praise-scrolls along the temple road past gusts!', { item: 'Scrolls' }),
    ],
  },
  26: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'ascend', 'Ascend to Gibeon’s High Place', '1 Kings 3:9, 12', 'Climb the marble steps through night gusts and collapsing flagstones!'),
      s('s2', 'gather', 'Scrolls of Royal Wisdom', '1 Kings 4:29–30', 'Gather 15 golden wisdom scrolls across Jerusalem’s terrace past patrols!', { item: 'Scrolls' }),
      s('s3', 'build', 'Raise Solomon’s Golden Temple', '1 Kings 6:7, 14', 'Lock 13 pre-cut quarry stones & cedar panels silently in rhythm!', { item: 'Stones' }),
      s('s4', 'escape', 'Cloud of Glory Fills the Courts', '1 Kings 8:10–11', 'Sprint down the temple courtyard ahead of the rolling golden incense cloud!', { pursuer: 'Glory Cloud' }),
      s('s5', 'ascend', 'Look Toward the Highest Heavens', '1 Kings 8:27', 'Climb the sunlit temple towers past high winds and swaying banners!'),
      s('s6', 'herd', 'Escort the Queen of Sheba’s Caravan', '1 Kings 10:6–7, 9', 'Guide the spice-and-gold caravan through 12 royal arches past bandits!'),
    ],
  },
  27: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'runner', 'Road of the Wise', 'Proverbs 1:7', 'Dash along the marble colonnade—dodge folly’s traps and rolling stone urns!'),
      s('s2', 'runner', 'Straight Paths of Trust', 'Proverbs 3:5–6', 'Carve cleanly along the sunlit mountain ridge—leap chasms and boulders!'),
      s('s3', 'sling', 'Guard the Heart’s Gate', 'Proverbs 4:23; 16:9', 'Deflect 8 drifting snare-orbs at the city gate while dodging sweeping gusts!'),
      s('s4', 'gather', 'A Time for Every Season', 'Ecclesiastes 3:1–4', 'Collect 15 seasonal lanterns along the garden terrace past shifting winds!', { item: 'Lanterns' }),
      s('s5', 'runner', 'Blossoms of Springtime', 'Song of Solomon 2:11–12', 'Race through the terraced fig-and-vineyard hills leaping low stone walls!'),
      s('s6', 'ascend', 'Summit of Understanding', 'Ecclesiastes 12:13', 'Climb the golden tower steps past crumbling ledges and mountain winds!'),
    ],
  },
  28: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'runner', 'Road Outside Jerusalem', '1 Kings 11:31–32', 'Sprint down the ridge road past royal riders and rolling stone barrels!'),
      s('s2', 'gather', 'Seek the Elders’ Counsel', '1 Kings 12:6–7', 'Collect 15 counsel scrolls through the palace courts past hurrying guards!', { item: 'Scrolls' }),
      s('s3', 'escape', 'Flight From Shechem', '1 Kings 12:16', 'Outrun the roaring crowd surge along the chariot highway!', { pursuer: 'Chariot Dust' }),
      s('s4', 'sling', 'Sign Against the False Altar', '1 Kings 13:2', 'Send 8 prophetic shockwaves to split the stone altar while dodging falling blocks!'),
      s('s5', 'runner', 'Keep the Lamp of David Burning', '1 Kings 15:4', 'Carry the golden flame down Zion’s ramparts—dodge gusting winds and guards!'),
      s('s6', 'build', 'Fortify the Hill of Samaria', '1 Kings 16:24, 30', 'Place 13 limestone wall-blocks along the hilltop while dodging rockfalls!', { item: 'Blocks' }),
    ],
  },

  // ---------------- LEVELS 29–34: PROPHETS & EXILE ----------------
  29: {
    biome: 'mesopotamia_babylon',
    steps: [
      s('s1', 'escape', 'Outrun the Drought to Kerith', '1 Kings 17:1', 'Race down the parched ravine ahead of the scorching desert windstorm!', { pursuer: 'Heat Squall' }),
      s('s2', 'gather', 'Flour & Oil at Zarephath', '1 Kings 17:14', 'Collect 15 jars of oil and flour along the coastal cliffs past dust storms!', { item: 'Jars' }),
      s('s3', 'ascend', 'Climb Mount Carmel', '1 Kings 18:21', 'Ascend the steep ridge through crowds, rolling boulders, and gusting winds!'),
      s('s4', 'build', 'Rebuild the Twelve-Stone Altar', '1 Kings 18:38–39', 'Stack 13 altar stones & drench the trench before fire falls from heaven!', { item: 'Stones' }),
      s('s5', 'escape', 'Wind, Earthquake & Fire at Horeb', '1 Kings 19:12', 'Sprint along the cliff trail past shattering rocks and roaring gusts to the still cave!', { pursuer: 'Quake Wave' }),
      s('s6', 'runner', 'Chariot of Fire Across Jordan', '2 Kings 2:11', 'Race beside the blazing whirlwind trail—leap canyon cracks and embers!'),
    ],
  },
  30: {
    biome: 'mesopotamia_babylon',
    steps: [
      s('s1', 'gather', 'Borrow Empty Jars for Oil', '2 Kings 4:6', 'Gather 15 clay jars across the village lanes while dodging rolling carts!', { item: 'Jars' }),
      s('s2', 'sail', 'Seven Dips in the Jordan', '2 Kings 5:14', 'Steer your river craft through 7 swift Jordan rapids and rocky shoals!'),
      s('s3', 'escape', 'Surrounded at Dothan', '2 Kings 6:17', 'Sprint up the hillside ringed with fiery chariots ahead of Aram’s scouts!', { pursuer: 'Aram Scouts' }),
      s('s4', 'sail', 'Tempest Toward Tarshish', 'Jonah 1:17', 'Steer the pitching merchant ship through towering storm waves and sea rocks!'),
      s('s5', 'escape', 'Surge From the Deep', 'Jonah 2:9', 'Ride the rushing sea-current upward past swirling whirlpools and reef spikes!', { pursuer: 'Deep Undertow' }),
      s('s6', 'runner', 'Cry Through Great Nineveh', 'Jonah 3:10', 'Dash down Nineveh’s grand avenue—dodge royal patrols and market carts!'),
    ],
  },
  31: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'ascend', 'Vision of the High Throne', 'Isaiah 6:3', 'Ascend the glowing temple steps through trembling pillars and incense clouds!'),
      s('s2', 'runner', 'Herald of the LORD', 'Isaiah 6:8', 'Sprint along Zion’s walls carrying the glowing coal—dodge guards and gusts!'),
      s('s3', 'gather', 'Tokens of Immanuel', 'Isaiah 7:14', 'Collect 15 golden promise-scrolls along the conduit road past dust squalls!', { item: 'Scrolls' }),
      s('s4', 'runner', 'Light in the Valley of Shadow', 'Isaiah 9:6', 'Carve through the twilight ridge toward the great dawn—leap dark chasms!'),
      s('s5', 'build', 'Fortify Hezekiah’s Tunnel Wall', '2 Kings 19:19', 'Lock 13 defense stones into Jerusalem’s rampart while siege boulders fly!', { item: 'Stones' }),
      s('s6', 'ascend', 'Road of the Suffering Servant', 'Isaiah 53:5', 'Climb the solemn hilltop path past rolling stones and fierce crosswinds!'),
    ],
  },
  32: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'runner', 'Call of the Young Prophet', 'Jeremiah 1:5', 'Dash from Anathoth to Jerusalem dodging patrolling riders and boulders!'),
      s('s2', 'build', 'Wheel of the Master Potter', 'Jeremiah 18:6', 'Shape and place 13 clay vessels in rhythm while dodging kiln sparks!', { item: 'Vessels' }),
      s('s3', 'gather', 'Letters of Hope to the Exiles', 'Jeremiah 29:11', 'Collect 15 sealed scrolls along the highway past desert patrols!', { item: 'Letters' }),
      s('s4', 'runner', 'New Covenant Written on the Heart', 'Jeremiah 31:33', 'Carve down the sunlit hill road—leap broken walls and rolling rocks!'),
      s('s5', 'escape', 'Escape the Falling Walls', 'Jeremiah 52:13', 'Sprint out of the burning quarter ahead of collapsing masonry and embers!', { pursuer: 'Falling Wall' }),
      s('s6', 'ascend', 'New Mercies Every Morning', 'Lamentations 3:22–23', 'Climb the dawn-lit ridge past crumbling steps to the golden sunrise!'),
    ],
  },
  33: {
    biome: 'mesopotamia_babylon',
    steps: [
      s('s1', 'gather', 'Vegetables & Pure Water', 'Daniel 1:8', 'Collect 16 simple provisions across Babylon’s terrace—dodge palace guards!', { item: 'Provisions' }),
      s('s2', 'sling', 'Stone That Shatters the Statue', 'Daniel 2:28', 'Launch 8 radiant mountain-stones at the giant idol’s clay feet—dodge shockwaves!'),
      s('s3', 'escape', 'Walk Through the Fiery Furnace', 'Daniel 3:25', 'Sprint along the golden safe path past surging flame-jets and falling embers!', { pursuer: 'Furnace Blaze' }),
      s('s4', 'escape', 'Night in the Lions’ Den', 'Daniel 6:22', 'Carve through the moonlit stone pit—leap pitfalls and avoid pacing lions until dawn!', { pursuer: 'Shadow Lions' }),
      s('s5', 'ascend', 'Clouds of the Ancient of Days', 'Daniel 7:13–14', 'Ascend the glowing celestial steps past wind bursts and fading ledges!'),
      s('s6', 'sling', 'Prophesy to the Dry Valley', 'Ezekiel 37:5', 'Send 8 golden breath-winds across the valley while dodging desert dust-devils!'),
    ],
  },
  34: {
    biome: 'royal_jerusalem',
    steps: [
      s('s1', 'herd', 'Return From Babylon Under Cyrus', 'Ezra 1:3', 'Guide the returning exiles’ wagons through 13 mountain passes past raiders!'),
      s('s2', 'runner', 'Urgent Ride Across Susa', 'Esther 4:14', 'Sprint through Susa’s royal avenues—dodge palace guards and rushing chariots!'),
      s('s3', 'runner', 'Approach the Golden Scepter', 'Esther 5:2', 'Carve cleanly down the marble throne hall past sweeping royal spear-patrols!'),
      s('s4', 'build', 'Rebuild Jerusalem’s Broken Wall', 'Nehemiah 2:17', 'Lock 14 wall-stones into place while dodging rival raiders’ flying rocks!', { item: 'Stones' }),
      s('s5', 'gather', 'Scrolls of the Water Gate', 'Nehemiah 8:10', 'Gather 16 joyful feast-scrolls across the plaza past gusting winds!', { item: 'Scrolls' }),
      s('s6', 'ascend', 'Rise of the Sun of Righteousness', 'Malachi 4:2', 'Climb the dawn-lit temple mount past tumbling stones into golden light!'),
    ],
  },

  // ---------------- LEVELS 35–40: GOSPELS (WITNESS-ONLY), ACTS, EPISTLES & REVELATION ----------------
  35: {
    biome: 'galilee_mediterranean',
    steps: [
      s('s1', 'runner', 'Shepherds’ Haste to Bethlehem', 'Luke 2:10–11', 'Race down the starlit Judean hills—leap stone walls and rocky terraces!'),
      s('s2', 'herd', 'Follow the Star From the East', 'Matthew 2:9–10', 'Guide the Magi’s camel caravan through 13 star-lit desert gates past squalls!'),
      s('s3', 'runner', 'Down to the Jordan Bank', 'Matthew 3:16–17', 'Sprint along the Jordan reed-trail—dodge river boulders and surging eddies!'),
      s('s4', 'sail', 'Cast Nets on the Sea of Galilee', 'Matthew 4:18–19', 'Steer the fishermen’s boat through choppy Galilee waves and reef rocks!'),
      s('s5', 'ascend', 'Climb the Mount of Beatitudes', 'Matthew 5:3–9', 'Ascend the grassy Galilee hillside past tumbling stones and gusts!'),
      s('s6', 'gather', 'City Set on a Hill', 'Matthew 5:14, 16', 'Light and gather 16 hilltop lamps along the ridge before night winds blow!', { item: 'Lamps' }),
    ],
  },
  36: {
    biome: 'galilee_mediterranean',
    steps: [
      s('s1', 'sail', 'Row Through the Galilee Squall', 'Mark 4:39', 'Steer the disciples’ boat through towering storm swells and jagged shoals!'),
      s('s2', 'gather', 'Twelve Baskets of Loaves & Fish', 'John 6:11', 'As a disciple, gather 16 overflowing baskets across the hillside past wind gusts!', { item: 'Baskets' }),
      s('s3', 'herd', 'Branches of the Mustard Tree', 'Matthew 13:31–32', 'Guide the flock of hillside birds through 13 sunlit olive-grove arches!'),
      s('s4', 'runner', 'Run Home to the Father', 'Luke 15:20', 'Sprint down the dusty valley road—leap dry ditches and dodge rolling carts!'),
      s('s5', 'ascend', 'Climb the High Mountain', 'Matthew 17:2, 5', 'Ascend the steep stony ridge with the three witnesses past falling scree!'),
      s('s6', 'runner', 'Haste to Bethany', 'John 11:25–26', 'Dash along the Jericho-to-Bethany trail dodging rockfalls and patrols!'),
    ],
  },
  37: {
    biome: 'galilee_mediterranean',
    steps: [
      s('s1', 'gather', 'Spread Palm Branches on the Road', 'Matthew 21:9', 'Collect 16 palm branches along the Mount of Olives road past rushing crowds!', { item: 'Palms' }),
      s('s2', 'runner', 'Follow the Man With the Water Jar', 'Luke 22:19–20', 'Weave through Jerusalem’s crowded narrow streets dodging guards and carts!'),
      s('s3', 'escape', 'Watch Through the Night in Gethsemane', 'Luke 22:42', 'Stay awake on the olive-grove trail ahead of the approaching lantern patrol!', { pursuer: 'Night Patrol' }),
      s('s4', 'ascend', 'Witness Upon the Hill', 'Luke 23:34; John 19:30', 'Climb the darkened ridge through earthquake tremors and falling stones!'),
      s('s5', 'runner', 'Run to Tell the Disciples!', 'Matthew 28:5–6', 'Sprint at dawn from the empty garden tomb—leap stone steps and barricades!'),
      s('s6', 'herd', 'Go to All Nations', 'Matthew 28:18–20', 'Guide the heralds’ caravan through 13 open mountain passes past storms!'),
    ],
  },
  38: {
    biome: 'galilee_mediterranean',
    steps: [
      s('s1', 'ascend', 'Mount of Olives Witness', 'Acts 1:8', 'Ascend the sunlit olive ridge past rolling stones and gusts!'),
      s('s2', 'gather', 'Rushing Wind & Tongues of Fire', 'Acts 2:2–4', 'Collect 16 golden flame-sparks across the courtyard while wind gusts sweep!', { item: 'Sparks' }),
      s('s3', 'build', 'Strengthen the First Fellowship', 'Acts 2:46–47', 'Carry and set 14 shared bread-tables in rhythm across the courtyard!', { item: 'Tables' }),
      s('s4', 'runner', 'Leaping Through the Beautiful Gate', 'Acts 3:6', 'Sprint joyfully through the temple colonnade—leap pillars and dodge guards!'),
      s('s5', 'runner', 'Road to Damascus', 'Acts 9:3–5', 'Race along the sunlit Syrian highway dodging desert storms and patrols!'),
      s('s6', 'escape', 'Angel Breaks the Prison Chains', 'Acts 12:7', 'Slip past patrolling prison guards and closing iron gates to freedom!', { pursuer: 'Prison Watch' }),
    ],
  },
  39: {
    biome: 'galilee_mediterranean',
    steps: [
      s('s1', 'escape', 'Earthquake at Philippi', 'Acts 16:25–26', 'Dash through the shaking prison corridor ahead of falling beams and stones!', { pursuer: 'Quake Dust' }),
      s('s2', 'ascend', 'Climb Mars Hill in Athens', 'Acts 17:22–23', 'Ascend the marble Areopagus steps past tumbling stones and gusts!'),
      s('s3', 'sail', 'Voyage Across the Aegean', '1 Corinthians 13:4, 7, 13', 'Steer Paul’s merchant vessel through Mediterranean swells and jagged reefs!'),
      s('s4', 'sail', 'Shipwreck Storm Off Malta', 'Romans 8:38–39', 'Battle the Euroclydon gale—steer past towering waves and hidden sandbars!'),
      s('s5', 'sling', 'Shield of Faith & Sword of the Spirit', 'Ephesians 6:10–11', 'Deflect 9 fiery darts in rhythm while weaving past sweeping storm-gusts!'),
      s('s6', 'runner', 'Finish the Race of Faith', '2 Timothy 4:7', 'Full-speed championship run down the Roman stone highway—leap every barrier!'),
    ],
  },
  40: {
    biome: 'new_jerusalem',
    steps: [
      s('s1', 'sail', 'Voyage to the Island of Patmos', 'Revelation 1:8–9', 'Steer across the glittering Aegean swells past rocky sea-stacks!'),
      s('s2', 'ascend', 'Ascend to the Sea of Glass', 'Revelation 4:2–3, 6', 'Climb the radiant crystal stairway past thunder-flashes and shifting steps!'),
      s('s3', 'gather', 'Seven Golden Lampstands', 'Revelation 5:12', 'Gather 16 celestial light-orbs across the crystal court past sweeping winds!', { item: 'Orbs' }),
      s('s4', 'escape', 'Passing of the Former Shadow', 'Revelation 21:1–4', 'Race into the dawning New Creation ahead of the fading ancient storm!', { pursuer: 'Fading Night' }),
      s('s5', 'build', 'Twelve Gates of Pearl', 'Revelation 21:21–23', 'Set 14 radiant foundation jewels into the New Jerusalem’s luminous wall!', { item: 'Jewels' }),
      s('s6', 'runner', 'Along the River of Life', 'Revelation 22:1–2', 'Final celebratory high-speed run beside the crystal river to the Tree of Life!'),
    ],
  },
};

export function getStepMinigameConfig(levelId, stepId, stepIndex = 0) {
  const lvl = LEVEL_MINIGAMES[levelId] || LEVEL_MINIGAMES[1];
  let cfg = lvl.steps.find((item) => item.id === stepId);
  if (!cfg) cfg = lvl.steps[stepIndex] || lvl.steps[0];
  const theme = BIOME_THEMES[lvl.biome] || BIOME_THEMES.eden;
  // Gentle difficulty curve across levels 1..40 (always fair & beatable, a little tough)
  const diff = 1 + Math.min(0.45, ((levelId - 1) / 39) * 0.45);
  return {
    ...cfg,
    levelId,
    stepIndex,
    biome: lvl.biome,
    theme,
    difficulty: diff,
  };
}
