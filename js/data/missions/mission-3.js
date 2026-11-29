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
      "Afstem Steffensens opbygning af slæden fra bund til top, og tjek dæmningens længdesnit for både brovagtens lyttepunkt og hovedsporets placering.",
      "Slædelag: Bundramme -> Hovedsække (200 kg) -> Tværsække (150 kg) -> Slagkapsel-kile. Stands ved 12 m og kil fast ved 20 m. Lunte: Rulle B (1,5 s/cm) i 60 cm længde (= 90 sek.) ved Nordmundingen."
    ],
    en: [
      "Match Steffensen's sled layers bottom-to-top, and check the embankment profile for both the sentry listening post and the main track.",
      "Layers: Base frame -> Main sacks (200 kg) -> Cross sacks (150 kg) -> Detonator wedge. Pause at 12 m, wedge at 20 m. Fuse: Spool B (1.5 s/cm) cut to 60 cm (= 90 sec) at North Mouth."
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
