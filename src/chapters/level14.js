export default {
  "id": 14,
  "roman": "XIV",
  "title": "Manna, Water & Mount Sinai",
  "shortTitle": "Mount Sinai",
  "subtitle": "Bread from Heaven, Water from the Rock & Ten Commandments",
  "ref": "Exodus 16–24",
  "enterLabel": "Enter the Wilderness of Sinai",
  "quote": "“All that the LORD has spoken we will do, and we will be obedient.”",
  "quoteRef": "Exodus 24:7",
  "completeText": "Sustained by manna from heaven and water from the rock, Israel stood trembling beneath Mount Sinai and received God’s covenant law.",
  "audioBase": "audio/ch14/",
  "spawn": {
    "x": -24,
    "z": 28,
    "facing": 2.4504422698000385
  },
  "biome": {
    "biomeStyle": "sinai_canyon",
    "architecture": "wilderness",
    "skyColor": 13214587,
    "fogColor": 12556400,
    "fogDensity": 0.0044,
    "groundLow": 12885868,
    "groundMid": 10911826,
    "groundHigh": 7231042,
    "foliageColor": 6058810,
    "treeStyle": "olive",
    "hillAmp": 2.6,
    "river": false,
    "mapBgInner": "#473726",
    "mapBgOuter": "#1f1710"
  },
  "setPieces": [
    {
      "type": "nomad_tents",
      "x": -16,
      "z": 18
    },
    {
      "type": "horeb_rock",
      "x": 18,
      "z": 14
    },
    {
      "type": "sinai_summit",
      "x": 0,
      "z": -18
    },
    {
      "type": "stone_altar",
      "x": -18,
      "z": -16
    },
    {
      "type": "shepherd_camp",
      "x": 24,
      "z": -14
    }
  ],
  "animals": [
    {
      "kind": "camel",
      "x": -10,
      "z": 24
    },
    {
      "kind": "sheep",
      "x": -20,
      "z": 10
    },
    {
      "kind": "sheep",
      "x": -16,
      "z": 8
    },
    {
      "kind": "donkey",
      "x": 12,
      "z": 20
    },
    {
      "kind": "horse",
      "x": 20,
      "z": -4
    },
    {
      "kind": "ox",
      "x": -14,
      "z": -24
    }
  ],
  "harvestTypes": [
    {
      "name": "Heavenly Manna",
      "color": 16117468,
      "glow": 16775364
    },
    {
      "name": "Sinai Honey",
      "color": 15251768,
      "glow": 16771453
    },
    {
      "name": "Desert Figs",
      "color": 9323168,
      "glow": 14060287
    }
  ],
  "points": [
    {
      "id": "s1",
      "file": "s1.mp3",
      "x": -16,
      "z": 18,
      "radius": 6.5,
      "title": "Bread from Heaven (Manna)",
      "shortLabel": "Manna Camp",
      "speaker": "Narrator · Exodus 16:4, 15 (BSB)",
      "ref": "Exodus 16:4, 15",
      "prompt": "Press E — Gather Bread from Heaven",
      "hint": "Visit the Israelite camp to witness the morning manna",
      "verse": "“Then the LORD said to Moses, “Behold, I will rain down bread from heaven for you. Each day the people are to go out and gather enough for that day. In this way I will test whether or not they will follow My instructions. When the Israelites saw it, they asked one another, “What is it?” For they did not know what it was. So Moses told them, “It is the bread that the LORD has given you to eat.”"
    },
    {
      "id": "s2",
      "file": "s2.mp3",
      "x": 18,
      "z": 14,
      "radius": 6.5,
      "title": "Water from the Rock",
      "shortLabel": "Rock at Horeb",
      "speaker": "Narrator · Exodus 17:6 (BSB)",
      "ref": "Exodus 17:6",
      "prompt": "Press E — Drink from the Rock at Horeb",
      "hint": "Walk east to the cleft boulder gushing with clear water",
      "verse": "“Behold, I will stand there before you by the rock at Horeb. And when you strike the rock, water will come out of it for the people to drink.” So Moses did this in the sight of the elders of Israel.”"
    },
    {
      "id": "s3",
      "file": "s3.mp3",
      "x": 0,
      "z": -8,
      "radius": 6.8,
      "title": "Thunder & Fire on Sinai",
      "shortLabel": "Sinai Thunder",
      "speaker": "Narrator · Exodus 19:16, 18 (BSB)",
      "ref": "Exodus 19:16, 18",
      "prompt": "Press E — Stand Before Quaking Sinai",
      "hint": "Approach the foot of thunder-crowned Mount Sinai",
      "verse": "“On the third day, when morning came, there was thunder and lightning. A thick cloud was upon the mountain, and a very loud blast of the ram’s horn went out, so that all the people in the camp trembled. Mount Sinai was completely enveloped in smoke, because the LORD had descended on it in fire. And the smoke rose like the smoke of a furnace, and the whole mountain quaked violently.”"
    },
    {
      "id": "s4",
      "file": "s4.mp3",
      "x": 0,
      "z": -13,
      "radius": 6.5,
      "title": "“I Am the LORD Your God”",
      "shortLabel": "First Tablets",
      "speaker": "Narrator · Exodus 20:2–3 (BSB)",
      "ref": "Exodus 20:2–3",
      "prompt": "Press E — Read the First Commandments",
      "hint": "Step up to the Two Stone Tablets glowing before Sinai",
      "verse": "““I am the LORD your God, who brought you out of the land of Egypt, out of the house of slavery. You shall have no other gods before Me.”"
    },
    {
      "id": "s5",
      "file": "s5.mp3",
      "x": 14,
      "z": -14,
      "radius": 6.5,
      "title": "Honor & Love Thy Neighbor",
      "shortLabel": "Ten Commandments",
      "speaker": "Narrator · Exodus 20:12–17 (BSB)",
      "ref": "Exodus 20:12–17",
      "prompt": "Press E — Hear the Moral Law",
      "hint": "Walk east along the ridge of Sinai",
      "verse": "“Honor your father and mother, so that your days may be long in the land that the LORD your God is giving you. You shall not murder. You shall not commit adultery. You shall not steal. You shall not bear false witness against your neighbor. You shall not covet your neighbor’s house. You shall not covet your neighbor’s wife, or his manservant or maidservant, or his ox or donkey, or anything that belongs to your neighbor.””"
    },
    {
      "id": "s6",
      "file": "s6.mp3",
      "x": -18,
      "z": -16,
      "radius": 6.5,
      "title": "The Book of the Covenant",
      "shortLabel": "Covenant Altar",
      "speaker": "Narrator · Exodus 24:7 (BSB)",
      "ref": "Exodus 24:7",
      "prompt": "Press E — Seal the Covenant",
      "hint": "Return west to the twelve-pillar Covenant Altar",
      "verse": "“Then he took the Book of the Covenant and read it to the people, who replied, “All that the LORD has spoken we will do, and we will be obedient.””"
    }
  ],
  "epilogue": {
    "duration": 30,
    "mood": "sinai_thunder",
    "camRadius": 46,
    "camY": 19,
    "lookY": 8,
    "beats": [
      {
        "t": 0,
        "tag": "EXODUS 16–17 · WILDERNESS PROVISION",
        "title": "Manna & Living Water",
        "text": "Bread rained from heaven and water poured from the rock at Horeb."
      },
      {
        "t": 9,
        "tag": "EXODUS 19–20 · MOUNT SINAI",
        "title": "The Ten Commandments",
        "text": "Thunder, lightning, and fire crowned Sinai as God spoke His law."
      },
      {
        "t": 19,
        "tag": "EXODUS 24:7 · THE COVENANT",
        "title": "We Will Be Obedient",
        "text": "Moses ascends into the cloud to receive the pattern of God’s dwelling."
      },
      {
        "t": 25,
        "tag": "NEXT CHAPTER · LEVEL 15",
        "title": "The Tabernacle & Leviticus",
        "text": "Step into the Golden Sanctuary and behold the Ark of the Covenant."
      }
    ]
  }
};
