export default {
  "id": 11,
  "roman": "XI",
  "title": "Moses & The Burning Bush",
  "shortTitle": "Nile & Horeb",
  "subtitle": "Basket on the Nile, Midian’s Well & Holy Ground at Horeb",
  "ref": "Exodus 1–4",
  "enterLabel": "Enter Midian & Mount Horeb",
  "quote": "“Take off your sandals, for the place where you are standing is holy ground.”",
  "quoteRef": "Exodus 3:5",
  "completeText": "From a papyrus basket on the Nile to the blazing bush on Mount Horeb, God called Moses by His eternal name—I AM WHO I AM.",
  "audioBase": "audio/ch11/",
  "spawn": {
    "x": -24,
    "z": 28,
    "facing": 2.4504422698000385
  },
  "biome": {
    "biomeStyle": "egypt_nile",
    "architecture": "egypt",
    "skyColor": 14923906,
    "fogColor": 14463098,
    "fogDensity": 0.0044,
    "groundLow": 14201204,
    "groundMid": 12751702,
    "groundHigh": 9333058,
    "bankColor": 5211199,
    "waterColor": 2523043,
    "foliageColor": 4880950,
    "treeStyle": "palm",
    "hillAmp": 2.2,
    "river": true,
    "riverX": -36,
    "riverWidth": 12.5,
    "mapBgInner": "#4d3820",
    "mapBgOuter": "#24190d"
  },
  "setPieces": [
    {
      "type": "nile_basket",
      "x": -22,
      "z": 18
    },
    {
      "type": "shepherd_camp",
      "x": 14,
      "z": 20
    },
    {
      "type": "burning_bush",
      "x": 0,
      "z": -6
    },
    {
      "type": "stone_altar",
      "x": -16,
      "z": -20
    },
    {
      "type": "nomad_tents",
      "x": 24,
      "z": -18
    },
    {
      "type": "egyptian_obelisk",
      "x": -46,
      "z": -26
    }
  ],
  "animals": [
    {
      "kind": "sheep",
      "x": -12,
      "z": 10
    },
    {
      "kind": "sheep",
      "x": 8,
      "z": 14
    },
    {
      "kind": "camel",
      "x": 22,
      "z": 12
    },
    {
      "kind": "donkey",
      "x": -18,
      "z": -12
    },
    {
      "kind": "horse",
      "x": 14,
      "z": -24
    },
    {
      "kind": "camel",
      "x": -6,
      "z": 26
    }
  ],
  "harvestTypes": [
    {
      "name": "Nile Dates",
      "color": 14256683,
      "glow": 16762478
    },
    {
      "name": "Midian Figs",
      "color": 9323168,
      "glow": 14060287
    },
    {
      "name": "Horeb Olives",
      "color": 7310392,
      "glow": 11590492
    }
  ],
  "points": [
    {
      "id": "s1",
      "file": "s1.mp3",
      "x": -22,
      "z": 18,
      "radius": 6.5,
      "title": "Basket in the Nile",
      "shortLabel": "Nile Reeds",
      "speaker": "Narrator · Exodus 2:3 (BSB)",
      "ref": "Exodus 2:3",
      "prompt": "Press E — Inspect the Papyrus Basket",
      "hint": "Walk west toward the reeds along the bank of the Nile",
      "verse": "“But when she could no longer hide him, she got him a papyrus basket and coated it with tar and pitch. Then she placed the child in the basket and set it among the reeds along the bank of the Nile.”"
    },
    {
      "id": "s2",
      "file": "s2.mp3",
      "x": 14,
      "z": 20,
      "radius": 6.5,
      "title": "Flight to Midian",
      "shortLabel": "Midian Well",
      "speaker": "Narrator · Exodus 2:15 (BSB)",
      "ref": "Exodus 2:15",
      "prompt": "Press E — Rest at the Well in Midian",
      "hint": "Travel east to the shepherd camp in Midian",
      "verse": "“When Pharaoh heard about this matter, he sought to kill Moses. But Moses fled from Pharaoh and settled in the land of Midian, where he sat down beside a well.”"
    },
    {
      "id": "s3",
      "file": "s3.mp3",
      "x": 0,
      "z": -2,
      "radius": 6.5,
      "title": "The Burning Bush",
      "shortLabel": "Burning Bush",
      "speaker": "Narrator · Exodus 3:2 (BSB)",
      "ref": "Exodus 3:2",
      "prompt": "Press E — Behold the Burning Bush",
      "hint": "Approach the blazing bush at the center of Mount Horeb",
      "verse": "“There the angel of the LORD appeared to him in a blazing fire from within a bush. Moses saw the bush ablaze with fire, but it was not consumed.”"
    },
    {
      "id": "s4",
      "file": "s4.mp3",
      "x": 6,
      "z": -10,
      "radius": 6.5,
      "title": "Holy Ground",
      "shortLabel": "Holy Ground",
      "speaker": "Narrator · Exodus 3:5 (BSB)",
      "ref": "Exodus 3:5",
      "prompt": "Press E — Stand on Holy Ground",
      "hint": "Step reverently beside the burning bush on Horeb",
      "verse": "““Do not come any closer,” God said. “Take off your sandals, for the place where you are standing is holy ground.””"
    },
    {
      "id": "s5",
      "file": "s5.mp3",
      "x": -16,
      "z": -20,
      "radius": 6.5,
      "title": "“I AM WHO I AM”",
      "shortLabel": "Name of God",
      "speaker": "Narrator · Exodus 3:14 (BSB)",
      "ref": "Exodus 3:14",
      "prompt": "Press E — Hear the Eternal Name",
      "hint": "Walk northwest to the stone overlook of Horeb",
      "verse": "“God said to Moses, “I AM WHO I AM. This is what you are to say to the Israelites: ‘I AM has sent me to you.’””"
    },
    {
      "id": "s6",
      "file": "s6.mp3",
      "x": 24,
      "z": -18,
      "radius": 6.5,
      "title": "Staff & Promise",
      "shortLabel": "Return to Egypt",
      "speaker": "Narrator · Exodus 4:12 (BSB)",
      "ref": "Exodus 4:12",
      "prompt": "Press E — Take Up the Staff of God",
      "hint": "Journey northeast to prepare for the return to Egypt",
      "verse": "“Now go! I will help you as you speak, and I will teach you what to say.””"
    }
  ],
  "epilogue": {
    "duration": 30,
    "mood": "burning_gold",
    "camRadius": 42,
    "camY": 16,
    "lookY": 5,
    "beats": [
      {
        "t": 0,
        "tag": "EXODUS 2 · DRAWN FROM THE WATER",
        "title": "Preserved for God’s Purpose",
        "text": "From a papyrus basket in the Nile to forty years in Midian."
      },
      {
        "t": 9,
        "tag": "EXODUS 3 · MOUNT HOREB",
        "title": "The Flame That Never Consumes",
        "text": "“I AM WHO I AM. This is what you are to say to the Israelites.”"
      },
      {
        "t": 19,
        "tag": "EXODUS 4 · THE STAFF OF GOD",
        "title": "Returning to Egypt",
        "text": "With the staff in his hand and Aaron at his side, Moses sets out."
      },
      {
        "t": 24,
        "tag": "NEXT CHAPTER · LEVEL 12",
        "title": "Plagues & The Passover",
        "text": "Stand before Pharaoh and witness the night of Israel’s deliverance."
      }
    ]
  }
};
