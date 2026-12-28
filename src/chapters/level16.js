export default {
  "id": 16,
  "roman": "XVI",
  "title": "Wilderness & Mount Nebo",
  "shortTitle": "Mount Nebo",
  "subtitle": "Twelve Spies, Bronze Serpent, The Shema & Promised Land Vista",
  "ref": "Numbers–Deuteronomy",
  "enterLabel": "Enter the Plains of Moab",
  "quote": "“Hear, O Israel: The LORD our God, the LORD is One.”",
  "quoteRef": "Deuteronomy 6:4",
  "completeText": "From the plains of Moab to the summit of Mount Nebo, Moses blessed Israel, urged them to choose life, and beheld the Promised Land.",
  "audioBase": "audio/ch16/",
  "spawn": {
    "x": 24,
    "z": 26,
    "facing": -2.4504422698000385
  },
  "biome": {
    "biomeStyle": "sinai_canyon",
    "architecture": "wilderness",
    "skyColor": 14271128,
    "fogColor": 13941908,
    "fogDensity": 0.004,
    "groundLow": 13150580,
    "groundMid": 11242070,
    "groundHigh": 8021320,
    "bankColor": 5212741,
    "waterColor": 2852264,
    "foliageColor": 5012536,
    "treeStyle": "olive",
    "hillAmp": 2.5,
    "river": true,
    "riverX": -40,
    "riverWidth": 11.5,
    "mapBgInner": "#463a24",
    "mapBgOuter": "#201a10"
  },
  "setPieces": [
    {
      "type": "caravan_camp",
      "x": 18,
      "z": 16
    },
    {
      "type": "stone_altar",
      "x": 4,
      "z": 22
    },
    {
      "type": "bronze_serpent",
      "x": 16,
      "z": -12
    },
    {
      "type": "ancient_oak",
      "x": -4,
      "z": -16
    },
    {
      "type": "nomad_tents",
      "x": -18,
      "z": 10
    },
    {
      "type": "nebo_overlook",
      "x": -22,
      "z": -18
    }
  ],
  "animals": [
    {
      "kind": "camel",
      "x": 14,
      "z": 22
    },
    {
      "kind": "horse",
      "x": -10,
      "z": 18
    },
    {
      "kind": "sheep",
      "x": 22,
      "z": 4
    },
    {
      "kind": "sheep",
      "x": 25,
      "z": 0
    },
    {
      "kind": "donkey",
      "x": 4,
      "z": -6
    },
    {
      "kind": "horse",
      "x": -16,
      "z": -6
    },
    {
      "kind": "ox",
      "x": -20,
      "z": 20
    }
  ],
  "harvestTypes": [
    {
      "name": "Eshcol Grapes",
      "color": 7023761,
      "glow": 12877311
    },
    {
      "name": "Promised Figs",
      "color": 9323168,
      "glow": 14060287
    },
    {
      "name": "Moab Olives",
      "color": 7310392,
      "glow": 11590492
    }
  ],
  "points": [
    {
      "id": "s1",
      "file": "s1.mp3",
      "x": 18,
      "z": 16,
      "radius": 6.5,
      "title": "The Twelve Spies & Caleb’s Faith",
      "shortLabel": "Twelve Spies",
      "speaker": "Narrator · Numbers 13:27, 30 (BSB)",
      "ref": "Numbers 13:27, 30",
      "prompt": "Press E — Hear Caleb’s Report",
      "hint": "Approach the returning scouts’ camp ahead",
      "verse": "“And they gave this account to Moses: “We went into the land to which you sent us, and indeed, it is flowing with milk and honey. Here is some of its fruit! Then Caleb quieted the people before Moses and said, “We must go up and take possession of the land, for we can certainly conquer it!””"
    },
    {
      "id": "s2",
      "file": "s2.mp3",
      "x": 4,
      "z": 22,
      "radius": 6.5,
      "title": "The Aaronic Blessing",
      "shortLabel": "Priestly Blessing",
      "speaker": "Narrator · Numbers 6:24–26 (BSB)",
      "ref": "Numbers 6:24–26",
      "prompt": "Press E — Receive the LORD’s Blessing",
      "hint": "Walk west to the stone altar of blessing",
      "verse": "“‘May the LORD bless you and keep you; may the LORD cause His face to shine upon you and be gracious to you; may the LORD lift up His countenance toward you and give you peace.’”"
    },
    {
      "id": "s3",
      "file": "s3.mp3",
      "x": 16,
      "z": -12,
      "radius": 6.5,
      "title": "The Bronze Serpent Lifted Up",
      "shortLabel": "Bronze Serpent",
      "speaker": "Narrator · Numbers 21:8–9 (BSB)",
      "ref": "Numbers 21:8–9",
      "prompt": "Press E — Look Upon the Bronze Serpent",
      "hint": "Travel north to the gleaming bronze standard",
      "verse": "“Then the LORD said to Moses, “Make a fiery serpent and mount it on a pole. When anyone who is bitten looks at it, he will live.” So Moses made a bronze snake and mounted it on a pole. If anyone who was bitten looked at the bronze snake, he would live.”"
    },
    {
      "id": "s4",
      "file": "s4.mp3",
      "x": -4,
      "z": -16,
      "radius": 6.5,
      "title": "“Hear, O Israel” — The Shema",
      "shortLabel": "The Shema",
      "speaker": "Narrator · Deuteronomy 6:4–5 (BSB)",
      "ref": "Deuteronomy 6:4–5",
      "prompt": "Press E — Hear the Great Commandment",
      "hint": "Walk west to the ancient oak of teaching",
      "verse": "“Hear, O Israel: The LORD our God, the LORD is One. And you shall love the LORD your God with all your heart and with all your soul and with all your strength.”"
    },
    {
      "id": "s5",
      "file": "s5.mp3",
      "x": -18,
      "z": 10,
      "radius": 6.5,
      "title": "“Choose Life”",
      "shortLabel": "Choose Life",
      "speaker": "Narrator · Deuteronomy 30:19 (BSB)",
      "ref": "Deuteronomy 30:19",
      "prompt": "Press E — Hear Moses’ Covenant Charge",
      "hint": "Visit the assembly tents on the plains of Moab",
      "verse": "“I call heaven and earth as witnesses against you today that I have set before you life and death, blessing and cursing. Therefore choose life, so that you and your descendants may live,”"
    },
    {
      "id": "s6",
      "file": "s6.mp3",
      "x": -22,
      "z": -18,
      "radius": 7,
      "title": "Moses on Mount Nebo",
      "shortLabel": "Mount Nebo",
      "speaker": "Narrator · Deuteronomy 34:1, 4 (BSB)",
      "ref": "Deuteronomy 34:1, 4",
      "prompt": "Press E — Behold the Promised Land",
      "hint": "Climb northwest to the summit of Mount Nebo overlooking the Jordan",
      "verse": "“Then Moses went up from the plains of Moab to Mount Nebo, to the top of Pisgah, which faces Jericho. And the LORD showed him the whole land—from Gilead as far as Dan, And the LORD said to him, “This is the land that I swore to give Abraham, Isaac, and Jacob when I said, ‘I will give it to your descendants.’ I have let you see it with your own eyes, but you will not cross into it.””"
    }
  ],
  "epilogue": {
    "duration": 30,
    "mood": "golden_dawn",
    "camRadius": 46,
    "camY": 19,
    "lookY": 7,
    "beats": [
      {
        "t": 0,
        "tag": "NUMBERS 6 · FORTY YEARS IN THE WILDERNESS",
        "title": "Blessed and Kept by the LORD",
        "text": "“May the LORD bless you and keep you and give you peace.”"
      },
      {
        "t": 9,
        "tag": "DEUTERONOMY 6 & 30 · COVENANT RENEWED",
        "title": "Love the LORD & Choose Life",
        "text": "“Love the LORD your God with all your heart, soul, and strength.”"
      },
      {
        "t": 19,
        "tag": "DEUTERONOMY 34 · MOUNT NEBO",
        "title": "Beholding the Promised Land",
        "text": "Across the Jordan stretches the land sworn to Abraham, Isaac, and Jacob."
      },
      {
        "t": 24,
        "tag": "NEXT CHAPTER · LEVEL 17",
        "title": "Crossing the Jordan & Jericho",
        "text": "Joshua rises to lead Israel across the river toward the walls of Jericho."
      }
    ]
  }
};
