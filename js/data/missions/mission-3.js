export const mission3Data = {
  id: 3,
  banner: "./images/mission-3-tirsbaek.jpg",
  period: { da: "AUGUST 1944 • TIRSBAEKDÆMNINGEN (KL. 20.00–22.00)", en: "AUGUST 1944 • TIRSBAEK EMBANKMENT (20:00–22:00)" },
  title: { da: "Mission 3: Stenkisten, Slæden & Den Skårne Lunte", en: "Mission 3: The Culvert, The Sled & The Slit Fuse" },
  desc: {
    da: "Gennemløbet under den ca. 7 meter høje dæmning er 40 meter langt. Sammen med konstruktøren Willy Steffensen trækkes sækkene på slæden med 20 meters reb i hver ende ind under sporet, og den dobbelte sortkrudtslunte gøres klar.",
    en: "The culvert beneath the ~7-meter embankment is 40 meters long. Alongside constructor Willy Steffensen, sacks are hauled on the sled with 20-meter ropes at each end beneath the rails, and the doubled black-powder fuse is prepared."
  },
  hints: {
    da: [
      "Trin 1: Siegumfeldt styrer rebet gennem røret og må stoppe ved 12 m (tysk skridtpatrulje på broen!) og derefter trække til præcis 20 m (hovedsporet). Samtidig sorterer Løfting Steffensens 4 ladningskasser fra bund til top: 1. Svær bundramme, 2. Hovedsække (200 kg), 3. Tværsække (150 kg), 4. Slagkapsel-kile.",
      "Trin 2: Løfting har brændetabellen (Rulle B brænder 1,5 sek/cm -> 60 cm giver 90 sek). Siegumfeldt skærer lunten på midten, indstiller 60 cm og vælger Nordmundingen, hvor skovløber-lågen står ulåst."
    ],
    en: [
      "Stage 1: Siegumfeldt hauls the rope, pausing at 12 m (German bridge patrol!) and stopping at 20 m (main track). Meanwhile Løfting sorts Steffensen's 4 charge layers bottom-to-top: 1. Base frame, 2. Main sacks (200 kg), 3. Cross sacks (150 kg), 4. Detonator wedge.",
      "Stage 2: Løfting holds the burn table (Spool B burns 1.5 sec/cm -> 60 cm gives 90 sec). Siegumfeldt slits the fuse at midpoint, sets 60 cm and picks the North Mouth where the forester gate is unlocked."
    ]
  },
  stackItems: [
    { id: "S_TOP", label: { da: "Slagkapsel-kile & tændsnor-bøjle", en: "Detonator wedge & fuse clip" } },
    { id: "S_MAIN", label: { da: "Hovedsække (200 kg tæt pakket)", en: "Main sacks (200 kg tightly packed)" } },
    { id: "S_BASE", label: { da: "Steffensens smurte hjul- & bundramme", en: "Steffensen's greased wheel & base frame" } },
    { id: "S_CROSS", label: { da: "Tværsække (150 kg mod hvælvingen)", en: "Cross sacks (150 kg against arch)" } }
  ],
  correctStackOrder: ["S_BASE", "S_MAIN", "S_CROSS", "S_TOP"],
  pauseMeter: 12,
  targetMeter: 20,
  correctSpool: "B",
  correctCm: 60,
  correctMouth: "NORTH"
};
