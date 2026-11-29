export const mission2Data = {
  id: 2,
  banner: "./images/mission-2-depot.jpg",
  period: { da: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLITISTATIONEN", en: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLICE STATION" },
  title: { da: `Mission 2: "Svovlkridt" ved Idrætsskolen & Salatfadet`, en: `Mission 2: "Sulphur Chalk" at Idrætsskolen & The Police Van` },
  desc: {
    da: `400 kg pulverformet trotyl ankommer pr. bane som "svovlkridt" og skjules i sandfilteret ved Den Jyske Idrætsskole. Kl. 20 hentes de 350 kg i politiets "salatfad" på en falsk anmeldelse, mens 50 kg går mod Hatting.`,
    en: `400 kg powdered TNT arrives by rail as "sulphur chalk" and is hidden in the sand filter at Den Jyske Idrætsskole. At 20:00, 350 kg is picked up in the police van on a false call, while 50 kg goes toward Hatting.`
  },
  hints: {
    da: [
      "Trin 1: Siegumfeldt læser sandfilterets fugtighed op, så Løfting kan sortere rækkefølgen: 1. Kammer II, 2. Kammer IV, 3. Kammer I, 4. Kammer III. Løfting læser fragtbrevets sæk-vægte op, så Siegumfeldt vælger Kolli #104, #112 og #119 (150+125+75 = 350 kg).",
      "Trin 2: Frank Leo Larsens opkald om berusede skovgæster hører til Distrikt 2 med hændelseskode 08, hvor de indviede betjente Mortensen & Rødkjær-Jensen har vagt kl. 20:00 (Vogn 3)."
    ],
    en: [
      "Stage 1: Siegumfeldt reads chamber moisture so Løfting sorts priority: 1. Chamber II, 2. Chamber IV, 3. Chamber I, 4. Chamber III. Løfting reads waybill weights so Siegumfeldt selects Crates #104, #112 and #119 (150+125+75 = 350 kg).",
      "Stage 2: Frank Leo Larsen's call about rowdy woodsmen belongs to District 2 with code 08, when trusted officers Mortensen & Rødkjær-Jensen are on duty at 20:00 (Van 3)."
    ]
  },
  chambers: [
    { id: "C1", label: { da: "Filterkammer I", en: "Filter Chamber I" } },
    { id: "C2", label: { da: "Filterkammer II", en: "Filter Chamber II" } },
    { id: "C3", label: { da: "Filterkammer III", en: "Filter Chamber III" } },
    { id: "C4", label: { da: "Filterkammer IV", en: "Filter Chamber IV" } }
  ],
  correctChamberOrder: ["C2", "C4", "C1", "C3"],
  crates: [
    { id: "K104", tag: "Kolli #104 (Mærket: Svovlkridt A)", kg: 150, damp: false },
    { id: "K108", tag: "Kolli #108 (Mærket: Gødningskalk)", kg: 100, damp: true },
    { id: "K112", tag: "Kolli #112 (Mærket: Svovlkridt B)", kg: 125, damp: false },
    { id: "K115", tag: "Kolli #115 (Mærket: Svovlkridt C - revnet sæk)", kg: 50, damp: false },
    { id: "K119", tag: "Kolli #119 (Mærket: Svovlkridt D)", kg: 75, damp: false }
  ],
  correctTirsbaekCrates: ["K104", "K112", "K119"],
  correctCall: { time: "20:00", district: "2", code: "08", van: "V3" }
};
