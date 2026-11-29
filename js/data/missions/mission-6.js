export const mission6Data = {
  id: 6,
  banner: "./images/mission-6.jpg",
  period: { da: "SEPTEMBER / OKTOBER 1944 • SKOVRIDERGAARDEN & ØRUM", en: "SEPTEMBER / OCTOBER 1944 • FORESTER'S HOUSE & ØRUM" },
  title: { da: `Mission 6: To Timer Før Gestapo & "Sabotørbriller"`, en: `Mission 6: Two Hours Before Gestapo & "Saboteur Glasses"` },
  desc: {
    da: `Gestapo nærmer sig Skovridergården to timer efter advarslen. Dokumenterne må fordeles i en fart, flugten går ud mod Roms Hule, og i Horsens udstedes nyt legitimationskort mod Ørum Præstegård.`,
    en: `Gestapo closes in on the forester's house two hours after the warning. Papers must be sorted fast, escape leads toward Roms Hule, and in Horsens a false ID card is issued bound for Ørum Parsonage.`
  },
  hints: {
    da: [
      "Kobl omslagenes farver med arkivnøglen og grundplanen mod Roms Hule. Krydstjek derefter detaljerne fra Horsens med introduktionsbrevet til præstegården.",
      "Trin 1: Mappe A -> Bollerup, Mappe B -> Kakkelovn, Mappe C -> Skrivebord; flugt: Nordvindue -> Bøgehæk -> Roms Hule. Trin 2: Stempel H-47, vinduesglas-briller & blød hat, dæknavn CHRISTOFFERSEN, målby ØRUM."
    ],
    en: [
      "Match folder cover colors with the archive key and the grounds map toward Roms Hule. Then cross-check the Horsens slip with the parsonage letter.",
      "Stage 1: Folder A -> Bollerup, Folder B -> Burn, Folder C -> Desk; escape: North Window -> Beech Hedge -> Roms Hule. Stage 2: Stamp H-47, window-glass spectacles & soft hat, alias CHRISTOFFERSEN, town ØRUM."
    ]
  },
  folders: [
    { id: "FA", name: { da: "Mappe A (Grønt omslag)", en: "Folder A (Green cover)" }, correct: "BOLLERUP" },
    { id: "FB", name: { da: "Mappe B (Rødt indlæg)", en: "Folder B (Red insert)" }, correct: "BURN" },
    { id: "FC", name: { da: "Mappe C (Gråt hæfte)", en: "Folder C (Grey booklet)" }, correct: "DESK" }
  ],
  escapeSteps: [
    { id: "E_RAVINE", label: { da: "Kløften i Roms Hule", en: "Roms Hule Ravine" } },
    { id: "E_WIN", label: { da: "Nordvinduet fra stuen", en: "Living-room North Window" } },
    { id: "E_HEDGE", label: { da: "Langs bøgehækken i skyggen", en: "Along the beech hedge shadow" } }
  ],
  correctEscapeOrder: ["E_WIN", "E_HEDGE", "E_RAVINE"],
  coverId: {
    alias: "CHRISTOFFERSEN",
    stamp: "H-47",
    glasses: "PLAIN_HAT",
    dest: "ØRUM"
  }
};
