export const mission6Data = {
  id: 6,
  banner: "./images/mission-6.jpg",
  period: { da: "SEPTEMBER / OKTOBER 1944 • SKOVRIDERGAARDEN & ØRUM", en: "SEPTEMBER / OCTOBER 1944 • FORESTER'S HOUSE & ØRUM" },
  title: { da: `Mission 6: To Timer Før Gestapo & "Sabotørbriller"`, en: `Mission 6: Two Hours Before Gestapo & "Saboteur Glasses"` },
  desc: {
    da: `Gestapo nærmer sig Skovridergården to timer efter advarslen. Dokumenterne må sorteres lynhurtigt, flugten går ud ad det frie vindue mod Roms Hule, og i Horsens udstedes et nyt legitimationskort til Siegumfeldt mod Ørum Præstegård.`,
    en: `Gestapo closes in on the forester's house two hours after the warning. Papers must be sorted fast, escape goes through the clear window toward Roms Hule, and in Horsens a false ID card is forged for Siegumfeldt bound for Ørum Parsonage.`
  },
  hints: {
    da: [
      "Trin 1: Siegumfeldt holder udkig ved huset og ser, at kun Nordvinduet mod Roms Hule er uden vagter, samt hvilke mapper Bollerup venter på. Løfting tildeler Mappe A -> Bollerup, Mappe B -> Kakkelovn, Mappe C -> Skrivebord. Siegumfeldt sorterer flugttrinnene: 1. Nordvinduet, 2. Bøgehækken, 3. Kløften i Roms Hule.",
      "Trin 2: Krydstjek legitimationskortet: Dæknavn CHRISTOFFERSEN, Stempelkode H-47, Kendetegn Vinduesglas-briller & blød hat, Mål ØRUM."
    ],
    en: [
      "Stage 1: Siegumfeldt watches outside, seeing only the North Window toward Roms Hule is clear and which folder Bollerup expects. Løfting assigns Folder A -> Bollerup, Folder B -> Stove, Folder C -> Desk. Siegumfeldt orders escape: 1. North Window, 2. Beech Hedge, 3. Roms Hule Ravine.",
      "Stage 2: Cross-check false ID: Alias CHRISTOFFERSEN, Stamp H-47, Disguise Window-glass spectacles & soft hat, Destination ØRUM."
    ]
  },
  folders: [
    { id: "FA", name: { da: "Mappe A (Grønt omslag – Kassekolonne IV)", en: "Folder A (Green cover — Ledger IV)" }, correct: "BOLLERUP" },
    { id: "FB", name: { da: "Mappe B (Rødt indlæg – Munkebjerg 500 kg)", en: "Folder B (Red insert — Munkebjerg 500 kg)" }, correct: "BURN" },
    { id: "FC", name: { da: "Mappe C (Gråt hæfte – Brændesalg 1943)", en: "Folder C (Grey booklet — Firewood sales 1943)" }, correct: "DESK" }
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
