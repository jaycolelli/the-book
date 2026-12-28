export default {
  "id": 13,
  "roman": "XIII",
  "title": "Parting of the Red Sea",
  "shortTitle": "The Red Sea",
  "subtitle": "Pillar of Cloud & Fire, Walls of Water & Song of Triumph",
  "ref": "Exodus 13–15",
  "enterLabel": "Enter the Red Sea Shore",
  "quote": "“The Israelites went through the sea on dry ground, with walls of water on their right and on their left.”",
  "quoteRef": "Exodus 14:22",
  "completeText": "The LORD parted the Red Sea with a strong east wind, saved Israel on dry ground, and filled the eastern shore with songs of praise.",
  "audioBase": "audio/ch13/",
  "spawn": {
    "x": 0,
    "z": 36,
    "facing": 3.141592653589793
  },
  "biome": {
    "biomeStyle": "sinai_canyon",
    "architecture": "wilderness",
    "skyColor": 9025494,
    "fogColor": 10405598,
    "fogDensity": 0.0036,
    "groundLow": 14270090,
    "groundMid": 13215856,
    "groundHigh": 10386767,
    "foliageColor": 5012034,
    "treeStyle": "palm",
    "hillAmp": 1,
    "river": false,
    "mapBgInner": "#1e455c",
    "mapBgOuter": "#0e2230"
  },
  "setPieces": [
    {
      "type": "pillar_of_fire",
      "x": 0,
      "z": -38
    },
    {
      "type": "red_sea_walls",
      "x": 0,
      "z": -4,
      "length": 52,
      "height": 14.5,
      "gap": 18
    },
    {
      "type": "caravan_camp",
      "x": -16,
      "z": 32
    },
    {
      "type": "nomad_tents",
      "x": 18,
      "z": -44
    },
    {
      "type": "stone_altar",
      "x": -14,
      "z": -44
    }
  ],
  "animals": [
    {
      "kind": "horse",
      "x": -10,
      "z": 30
    },
    {
      "kind": "horse",
      "x": 10,
      "z": 30
    },
    {
      "kind": "camel",
      "x": -6,
      "z": 20
    },
    {
      "kind": "donkey",
      "x": 6,
      "z": 16
    },
    {
      "kind": "sheep",
      "x": 12,
      "z": -36
    },
    {
      "kind": "horse",
      "x": -10,
      "z": -36
    }
  ],
  "harvestTypes": [
    {
      "name": "Sea-Breeze Figs",
      "color": 9323168,
      "glow": 14060287
    },
    {
      "name": "Shoreline Dates",
      "color": 14256683,
      "glow": 16762478
    },
    {
      "name": "Wilderness Honey",
      "color": 15251768,
      "glow": 16773258
    }
  ],
  "harvestCoords": [
    [
      -6,
      26
    ],
    [
      6,
      24
    ],
    [
      -5,
      10
    ],
    [
      5,
      4
    ],
    [
      -5,
      -6
    ],
    [
      5,
      -14
    ],
    [
      -5,
      -24
    ],
    [
      6,
      -32
    ],
    [
      -14,
      34
    ],
    [
      14,
      34
    ],
    [
      -14,
      -40
    ],
    [
      14,
      -40
    ]
  ],
  "points": [
    {
      "id": "s1",
      "file": "s1.mp3",
      "x": -10,
      "z": 28,
      "radius": 6.5,
      "title": "Pillar of Cloud & Fire",
      "shortLabel": "Pillar of Fire",
      "speaker": "Narrator · Exodus 13:21 (BSB)",
      "ref": "Exodus 13:21",
      "prompt": "Press E — Behold the Guiding Pillar",
      "hint": "Look north from the encampment toward the Pillar of Fire",
      "verse": "“And the LORD went before them in a pillar of cloud to guide their way by day, and in a pillar of fire to give them light by night, so that they could travel by day or night.”"
    },
    {
      "id": "s2",
      "file": "s2.mp3",
      "x": 0,
      "z": 22,
      "radius": 6.5,
      "title": "Trapped at the Sea",
      "shortLabel": "Stand Firm",
      "speaker": "Narrator · Exodus 14:13–14 (BSB)",
      "ref": "Exodus 14:13–14",
      "prompt": "Press E — Hear Moses’ Call to Stand Firm",
      "hint": "Walk to the southern mouth of the parted sea",
      "verse": "“But Moses told the people, “Do not be afraid. Stand firm and you will see the LORD’s salvation, which He will accomplish for you today; for the Egyptians you see today, you will never see again. The LORD will fight for you; you need only to be still.””"
    },
    {
      "id": "s3",
      "file": "s3.mp3",
      "x": 0,
      "z": 10,
      "radius": 6.5,
      "title": "Stretch Out Your Hand",
      "shortLabel": "Divide the Sea",
      "speaker": "Narrator · Exodus 14:16 (BSB)",
      "ref": "Exodus 14:16",
      "prompt": "Press E — Lift the Staff Over the Waters",
      "hint": "Step onto the dry seabed between the rising waves",
      "verse": "“And as for you, lift up your staff and stretch out your hand over the sea and divide it, so that the Israelites can go through the sea on dry ground.”"
    },
    {
      "id": "s4",
      "file": "s4.mp3",
      "x": 0,
      "z": -6,
      "radius": 6.5,
      "title": "Walls of Water on Right & Left",
      "shortLabel": "Dry Seabed",
      "speaker": "Narrator · Exodus 14:21–22 (BSB)",
      "ref": "Exodus 14:21–22",
      "prompt": "Press E — Walk Between the Walls of Water",
      "hint": "Cross the center of the dry seabed corridor",
      "verse": "“Then Moses stretched out his hand over the sea, and all that night the LORD drove back the sea with a strong east wind that turned it into dry land. So the waters were divided, and the Israelites went through the sea on dry ground, with walls of water on their right and on their left.”"
    },
    {
      "id": "s5",
      "file": "s5.mp3",
      "x": 0,
      "z": -24,
      "radius": 6.5,
      "title": "The Sea Returns",
      "shortLabel": "Dawn Victory",
      "speaker": "Narrator · Exodus 14:27, 30 (BSB)",
      "ref": "Exodus 14:27, 30",
      "prompt": "Press E — Reach the Far Shore at Daybreak",
      "hint": "Continue north to the far shore beneath the Pillar of Fire",
      "verse": "“So Moses stretched out his hand over the sea, and at daybreak the sea returned to its normal state. As the Egyptians were retreating, the LORD swept them into the sea. That day the LORD saved Israel from the hand of the Egyptians, and Israel saw the Egyptians dead on the shore.”"
    },
    {
      "id": "s6",
      "file": "s6.mp3",
      "x": 0,
      "z": -38,
      "radius": 7,
      "title": "Song of Moses & Miriam",
      "shortLabel": "Song of Triumph",
      "speaker": "Narrator · Exodus 15:1–2 (BSB)",
      "ref": "Exodus 15:1–2",
      "prompt": "Press E — Sing the Song of Deliverance",
      "hint": "Gather beneath the Pillar of Fire on the far shore",
      "verse": "“Then Moses and the Israelites sang this song to the LORD: “I will sing to the LORD, for He is highly exalted. The horse and rider He has thrown into the sea. The LORD is my strength and my song, and He has become my salvation. He is my God, and I will praise Him, my father’s God, and I will exalt Him.”"
    }
  ],
  "epilogue": {
    "duration": 34,
    "mood": "golden_dawn",
    "camRadius": 48,
    "camY": 20,
    "lookY": 7,
    "beats": [
      {
        "t": 0,
        "tag": "EXODUS 13:21 · PILLAR OF CLOUD & FIRE",
        "title": "The LORD Goes Before Them",
        "text": "Day and night the presence of God guides Israel to the sea."
      },
      {
        "t": 10,
        "tag": "EXODUS 14:22 · WALLS OF WATER",
        "title": "Dry Ground Through the Deep",
        "text": "The east wind divides the sea with towering walls on right and left."
      },
      {
        "t": 21,
        "tag": "EXODUS 15:2 · SONG OF DELIVERANCE",
        "title": "The LORD Is My Strength and My Song",
        "text": "Israel rejoices on the eastern shore in victory."
      },
      {
        "t": 28,
        "tag": "NEXT CHAPTER · LEVEL 14",
        "title": "Manna, Water & Mount Sinai",
        "text": "Journey into the wilderness to receive the Ten Commandments."
      }
    ]
  }
};
