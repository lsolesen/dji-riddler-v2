export const mission3Data = {
  id: 3,
  banner: "./images/mission-3-tirsbaek.jpg",
  period: { da: "AUGUST 1944 • TIRSBAEKDÆMNINGEN (KL. 20.00–22.00)", en: "AUGUST 1944 • TIRSBAEK EMBANKMENT (20:00–22:00)" },
  title: { da: "Mission 3: Stenkisten, Slæden & Den Skårne Lunte", en: "Mission 3: The Culvert, The Sled & The Slit Fuse" },
  desc: {
    da: "Gennemløbet under den ca. 7 meter høje dæmning er 40 meter langt. Sammen med bl.a. Willy Steffensen trækkes sækkene ind på slæden med 20 meters reb i hver ende, og lunten skæres og antændes, så holdet kan trække sig ud mod skoven.",
    en: "The passage beneath the ~7-meter embankment is 40 meters long. Working alongside constructor Willy Steffensen and comrades, sacks are hauled in on the sled with 20-meter ropes at each end, and the fuse is slit and lit so the team can withdraw toward the woods."
  },
  hints: {
    da: [
      "Træk slæden ind til midten (20 m) af det 40 meter lange gennemløb.",
      "Skær luntens skal op på midten til krudtet, vælg 90 cm og antænd ved nordmundingen mod skoven."
    ],
    en: [
      "Haul the sled to the center (20 m) of the 40-meter culvert.",
      "Slit the fuse casing to the powder at midpoint, pick 90 cm and ignite at the north woods side."
    ]
  },
  sledSteps: [
    { id: "A", label: { da: "Skub 10 m fra Sydmundingen (Otto & Siegumfeldt)", en: "Push 10 m from South Mouth (Otto & Siegumfeldt)" } },
    { id: "B", label: { da: "Træk næste 10 m til Midten (20 m inde i røret)", en: "Haul next 10 m to Center (20 m inside pipe)" } },
    { id: "C", label: { da: "Kør slæden helt ud i Nordmundingen", en: "Pull sled all the way out North Mouth" } }
  ],
  correctSledSequence: ["A", "B"],
  correctFuse: { cutMode: "mid-slit", fuseLengthCm: 90, exitSide: "north-woods" }
};
