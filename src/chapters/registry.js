// ============================================================================
// THE BOOK — 40-Level Chronological Bible Campaign Registry
// ============================================================================

export const ERAS = [
  { id: 'origins', name: 'Era I · Creation & The Ancient World', range: 'Levels 1–4' },
  { id: 'patriarchs', name: 'Era II · Job & The Patriarchs', range: 'Levels 5–10' },
  { id: 'exodus', name: 'Era III · Exodus & The Law', range: 'Levels 11–16' },
  { id: 'conquest', name: 'Era IV · Promised Land & Judges', range: 'Levels 17–22' },
  { id: 'kingdom', name: 'Era V · The Kingdom of Israel', range: 'Levels 23–28' },
  { id: 'prophets', name: 'Era VI · Prophets & Exile', range: 'Levels 29–34' },
  { id: 'gospels', name: 'Era VII · The Gospels, Acts & Revelation', range: 'Levels 35–40' },
];

export const CHAPTERS = [
  // Era I: Creation & The Ancient World (Levels 1-4)
  { id: 1, roman: 'I', era: 'origins', title: 'The Garden of Eden', ref: 'Genesis 1–3', subtitle: 'Creation, Four Rivers & The Fall', url: 'index.html', implemented: true },
  { id: 2, roman: 'II', era: 'origins', title: 'Outside Eden', ref: 'Genesis 4–5', subtitle: 'Cain, Abel, Seth & Enoch', url: 'level2.html', implemented: true },
  { id: 3, roman: 'III', era: 'origins', title: "Noah's Ark & The Flood", ref: 'Genesis 6–9', subtitle: 'The Great Flood & Rainbow Covenant', url: 'level3.html', implemented: true },
  { id: 4, roman: 'IV', era: 'origins', title: 'The Tower of Babel', ref: 'Genesis 10–11', subtitle: 'Plain of Shinar & Scattering of Nations', url: 'level4.html', implemented: true },

  // Era II: Job & The Patriarchs (Levels 5-10)
  { id: 5, roman: 'V', era: 'patriarchs', title: 'The Land of Uz — Trial of Job', ref: 'Book of Job', subtitle: 'Steadfast Faith, Whirlwind & Restoration', url: 'play.html?level=5', implemented: true },
  { id: 6, roman: 'VI', era: 'patriarchs', title: 'Ur & Haran — Call of Abraham', ref: 'Genesis 11–15', subtitle: 'Oak of Moreh, Melchizedek & The Stars', url: 'play.html?level=6', implemented: true },
  { id: 7, roman: 'VII', era: 'patriarchs', title: 'Mamre & Moriah — Covenant & Isaac', ref: 'Genesis 16–24', subtitle: 'Three Visitors, Mount Moriah & Rebekah', url: 'play.html?level=7', implemented: true },
  { id: 8, roman: 'VIII', era: 'patriarchs', title: "Bethel & Peniel — Jacob's Ladder", ref: 'Genesis 25–35', subtitle: 'Stairway to Heaven, Rachel & Israel', url: 'play.html?level=8', implemented: true },
  { id: 9, roman: 'IX', era: 'patriarchs', title: "Joseph's Coat & The Pit", ref: 'Genesis 37–40', subtitle: 'Dothan Cistern, Caravan & Royal Prison', url: 'play.html?level=9', implemented: true },
  { id: 10, roman: 'X', era: 'patriarchs', title: "Pharaoh's Dreams & Egypt", ref: 'Genesis 41–50', subtitle: 'Grain Silos, Reunion & Land of Goshen', url: 'play.html?level=10', implemented: true },

  // Era III: Exodus & The Law (Levels 11-16)
  { id: 11, roman: 'XI', era: 'exodus', title: 'Moses & The Burning Bush', ref: 'Exodus 1–4', subtitle: 'Basket on the Nile & Holy Ground', url: 'play.html?level=11', implemented: false },
  { id: 12, roman: 'XII', era: 'exodus', title: 'Plagues & The Passover', ref: 'Exodus 5–12', subtitle: 'Let My People Go & Night of Deliverance', url: 'play.html?level=12', implemented: false },
  { id: 13, roman: 'XIII', era: 'exodus', title: 'Parting of the Red Sea', ref: 'Exodus 13–15', subtitle: 'Pillar of Fire & Song of Triumph', url: 'play.html?level=13', implemented: false },
  { id: 14, roman: 'XIV', era: 'exodus', title: 'Manna, Water & Mount Sinai', ref: 'Exodus 16–24', subtitle: 'Bread from Heaven & Ten Commandments', url: 'play.html?level=14', implemented: false },
  { id: 15, roman: 'XV', era: 'exodus', title: 'The Tabernacle & Leviticus', ref: 'Exodus 25–Leviticus', subtitle: 'Ark of the Covenant & Cloud of Glory', url: 'play.html?level=15', implemented: false },
  { id: 16, roman: 'XVI', era: 'exodus', title: 'Wilderness & Mount Nebo', ref: 'Numbers–Deuteronomy', subtitle: 'Twelve Spies, Bronze Serpent & Farewell', url: 'play.html?level=16', implemented: false },

  // Era IV: Promised Land & Judges (Levels 17-22)
  { id: 17, roman: 'XVII', era: 'conquest', title: 'Crossing the Jordan & Jericho', ref: 'Joshua 1–6', subtitle: 'Twelve Stones & Walls Tumbling Down', url: 'play.html?level=17', implemented: false },
  { id: 18, roman: 'XVIII', era: 'conquest', title: 'The Sun Stands Still', ref: 'Joshua 7–24', subtitle: 'Gibeon Valley & Choose This Day', url: 'play.html?level=18', implemented: false },
  { id: 19, roman: 'XIX', era: 'conquest', title: 'Deborah & Gideon', ref: 'Judges 1–8', subtitle: 'Palm of Deborah & Three Hundred Torches', url: 'play.html?level=19', implemented: false },
  { id: 20, roman: 'XX', era: 'conquest', title: 'Samson of Israel', ref: 'Judges 13–16', subtitle: 'Vow of Strength & Pillars of Gaza', url: 'play.html?level=20', implemented: false },
  { id: 21, roman: 'XXI', era: 'conquest', title: 'Ruth & Boaz in Bethlehem', ref: 'Book of Ruth', subtitle: 'Fields of Barley & Kinsman-Redeemer', url: 'play.html?level=21', implemented: false },
  { id: 22, roman: 'XXII', era: 'conquest', title: 'The Call of Samuel', ref: '1 Samuel 1–7', subtitle: 'Shiloh Lamp, Ark Returned & Ebenezer', url: 'play.html?level=22', implemented: false },

  // Era V: The Kingdom of Israel (Levels 23-28)
  { id: 23, roman: 'XXIII', era: 'kingdom', title: 'King Saul & Young David', ref: '1 Samuel 8–16', subtitle: 'Anointing at Bethlehem & Harp of Peace', url: 'play.html?level=23', implemented: false },
  { id: 24, roman: 'XXIV', era: 'kingdom', title: 'David & Goliath', ref: '1 Samuel 17–24', subtitle: 'Valley of Elah, Five Stones & Cave of Adullam', url: 'play.html?level=24', implemented: false },
  { id: 25, roman: 'XXV', era: 'kingdom', title: 'King David & The Psalms', ref: '2 Samuel & Psalms', subtitle: 'City of David, Ark of Joy & Shepherd Psalm', url: 'play.html?level=25', implemented: false },
  { id: 26, roman: 'XXVI', era: 'kingdom', title: 'Solomon & The Great Temple', ref: '1 Kings 1–10', subtitle: 'Gift of Wisdom, Golden Temple & Queen of Sheba', url: 'play.html?level=26', implemented: false },
  { id: 27, roman: 'XXVII', era: 'kingdom', title: 'Proverbs & Ecclesiastes', ref: 'Proverbs–Song of Songs', subtitle: 'Paths of Wisdom & A Time for Everything', url: 'play.html?level=27', implemented: false },
  { id: 28, roman: 'XXVIII', era: 'kingdom', title: 'The Divided Kingdom', ref: '1 Kings 11–16', subtitle: 'Judah & Israel, Rehoboam & Jeroboam', url: 'play.html?level=28', implemented: false },

  // Era VI: Prophets & Exile (Levels 29-34)
  { id: 29, roman: 'XXIX', era: 'prophets', title: 'Elijah on Mount Carmel', ref: '1 Kings 17–2 Kings 2', subtitle: 'Fire from Heaven, Still Small Voice & Chariot', url: 'play.html?level=29', implemented: false },
  { id: 30, roman: 'XXX', era: 'prophets', title: 'Elisha, Jonah & Nineveh', ref: '2 Kings 4–Jonah', subtitle: 'Naaman Healed & Three Days in the Deep', url: 'play.html?level=30', implemented: false },
  { id: 31, roman: 'XXXI', era: 'prophets', title: 'Isaiah & King Hezekiah', ref: 'Isaiah & 2 Kings 18–20', subtitle: 'Throne Vision, Immanuel & Jerusalem Saved', url: 'play.html?level=31', implemented: false },
  { id: 32, roman: 'XXXII', era: 'prophets', title: 'Jeremiah & Fall of Jerusalem', ref: 'Jeremiah–Lamentations', subtitle: 'Potter’s House, New Covenant & Exile', url: 'play.html?level=32', implemented: false },
  { id: 33, roman: 'XXXIII', era: 'prophets', title: 'Daniel in Babylon', ref: 'Daniel & Ezekiel', subtitle: 'Fiery Furnace, Lions’ Den & Ancient of Days', url: 'play.html?level=33', implemented: false },
  { id: 34, roman: 'XXXIV', era: 'prophets', title: 'Esther, Ezra & Nehemiah', ref: 'Esther–Malachi', subtitle: 'For Such a Time, Rebuilt Temple & City Walls', url: 'play.html?level=34', implemented: false },

  // Era VII: The Gospels, Acts & Revelation (Levels 35-40)
  { id: 35, roman: 'XXXV', era: 'gospels', title: 'Bethlehem & Galilee', ref: 'Matthew–Luke', subtitle: 'Star of Nativity, Baptism & Sermon on the Mount', url: 'play.html?level=35', implemented: false },
  { id: 36, roman: 'XXXVI', era: 'gospels', title: 'Miracles & Parables', ref: 'The Four Gospels', subtitle: 'Calming the Storm, Loaves & Transfiguration', url: 'play.html?level=36', implemented: false },
  { id: 37, roman: 'XXXVII', era: 'gospels', title: 'The Cross & Empty Tomb', ref: 'Passion & Resurrection', subtitle: 'Gethsemane, Calvary & He Is Risen!', url: 'play.html?level=37', implemented: false },
  { id: 38, roman: 'XXXVIII', era: 'gospels', title: 'Pentecost & The Early Church', ref: 'Acts 1–12', subtitle: 'Upper Room, Tongues of Fire & Road to Damascus', url: 'play.html?level=38', implemented: false },
  { id: 39, roman: 'XXXIX', era: 'gospels', title: "Paul's Journeys & Epistles", ref: 'Acts 13–Jude', subtitle: 'Athens, Corinth, Rome & Letters of Faith', url: 'play.html?level=39', implemented: false },
  { id: 40, roman: 'XL', era: 'gospels', title: 'New Heaven & New Earth', ref: 'Book of Revelation', subtitle: 'Throne of Glass, New Jerusalem & River of Life', url: 'play.html?level=40', implemented: false },
];

export function getChapterMeta(id) {
  return CHAPTERS.find((c) => c.id === Number(id)) || CHAPTERS[4];
}

export function getNextChapterMeta(id) {
  return CHAPTERS.find((c) => c.id === Number(id) + 1) || null;
}
