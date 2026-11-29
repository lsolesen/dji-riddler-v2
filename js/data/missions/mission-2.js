export const mission2Data = {
  id: 2,
  banner: "./images/mission-2-depot.jpg",
  period: { da: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLITISTATIONEN", en: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLICE STATION" },
  title: { da: `Mission 2: "Svovlkridt" ved Idrætsskolen & Salatfadet`, en: `Mission 2: "Sulphur Chalk" at Idrætsskolen & The Police Van` },
  desc: {
    da: `400 kg pulverformet trotyl ankommer pr. bane som "svovlkridt" og skjules i sandfilteret ved Den Jyske Idrætsskole. Kl. 20 hentes de 350 kg i politiets "salatfad" under dække af en falsk anmeldelse, mens 50 kg går mod Hatting.`,
    en: `400 kg powdered TNT arrives by rail as "sulphur chalk" and is hidden in the sand filter at Den Jyske Idrætsskole. At 20:00, 350 kg is picked up in the police van under cover of a false call, while 50 kg goes toward Hatting.`
  },
  hints: {
    da: [
      "Sammenlign sandfilterets fugtighed med kamrenes navne, og krydstjek sækkenes kolli-numre mod banefragtbrevet, så kalk og Hatting-partiet frasorteres.",
      "Kammer-rækkefølge: II, IV, I, III. Tirsbæk-kolli: #104, #112 og #119 (350 kg). Opkald: Kl. 20:00, Distrikt 2, kode 08, Vogn 3."
    ],
    en: [
      "Compare sand-filter moisture readings against chamber numbers, and cross-check crate tags with the rail waybill to exclude lime and the Hatting sack.",
      "Chamber order: II, IV, I, III. Tirsbæk crates: #104, #112 and #119 (350 kg). Call: 20:00, District 2, code 08, Van 3."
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
    { id: "K104", tag: "Kolli #104 — Mærkeseddel: Svovlkridt, parti A", kg: 150, damp: false },
    { id: "K108", tag: "Kolli #108 — Mærkeseddel: Svovlkridt, parti B", kg: 100, damp: true },
    { id: "K112", tag: "Kolli #112 — Mærkeseddel: Svovlkridt, parti C", kg: 125, damp: false },
    { id: "K115", tag: "Kolli #115 — Mærkeseddel: Svovlkridt, parti D", kg: 50, damp: false },
    { id: "K119", tag: "Kolli #119 — Mærkeseddel: Svovlkridt, parti E", kg: 75, damp: false }
  ],
  correctTirsbaekCrates: ["K104", "K112", "K119"],
  correctCall: { time: "20:00", district: "2", code: "08", van: "V3" }
};
