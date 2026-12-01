export const mission5Data = {
  id: 5,
  banner: "./images/mission-5.jpg",
  period: {
    da: "SLUTNINGEN AF AUGUST 1944 • NØDSPORET VED TIRSBAEK",
    en: "LATE AUGUST 1944 • EMERGENCY TRACK NEAR TIRSBAEK"
  },
  title: {
    da: "Mission 5: Nødsporet, Posttoget & Trykladningen",
    en: "Mission 5: The Emergency Track, Mail Train & Pressure Charge"
  },
  desc: {
    da: "Få døgn efter sprængningen af Tirsbækdæmningen har tyske tropper lagt et nødspor over de sprængte skinner. Sabotagen ved jernbanen ramte en strækning, som tyskerne brugte til troppe- og materieltransporter, men hvor almindelig togdrift også kørte. I mørket ved nødsporet skal I vurdere, hvad der kommer ad skinnerne, så aktionen ikke rammer de forkerte transporter.",
    en: "Days after the Tirsbæk embankment blast, German pioneers have laid an emergency track across the breach, and the team returns in the dark with a rail pressure charge. RAF night flyers have delayed the schedule — only by matching rail-yard notes with track acoustics and calibrating the pressure shoe will you spare the civilian mail train."
  },
  hints: {
    da: [
      "Trin 1: Lyt til de tre togpassager og sammenhold både akselrytmen og lokomotivets frontlanterne med blokpost-notatet. Trin 2: Trykskoen har 6 ton grundtryk og skal op på nøjagtigt 18 ton ved hjælp af stålsplitterne med indhuggede kærve, mens tændkredsløbets samlede Ohm og polklemmer sættes efter tråd og kapsel.",
      "Trin 1 løsning: Løfting vælger Passage I (posttog), Passage III (militærtog) og Blændet dobbelt krigslys; Siegumfeldt spærrer Passage I og taster blokkode M-44. Trin 2 løsning: Løfting stiller rheostaten på 6,5 Ohm (4,5 + 2,0) og Messingkapsel (rød lak); Siegumfeldt isætter splitterne med 2 kærve (+4 t) og 4 kærve (+8 t) (= 18 ton) samt Klemme A = Sort tråd og Klemme B = Rød tråd."
    ],
    en: [
      "Stage 1: Listen to the three train passages and match both axle cadence and locomotive headlamp signal against the signal-box log. Stage 2: The pressure shoe has a 6-ton base load and must reach exactly 18 tons using the notched steel pins, while total circuit Ohms and terminal polarity match wire and detonator.",
      "Stage 1 solution: Løfting picks Passage I (mail), Passage III (troop) and Slit double war-light; Siegumfeldt locks safety on Passage I and enters block code M-44. Stage 2 solution: Løfting sets rheostat to 6.5 Ohms (4.5 + 2.0) and Brass cap (red lacquer); Siegumfeldt inserts the 2-notch (+4 t) and 4-notch (+8 t) pins (= 18 tons) and wires Terminal A = Black, Terminal B = Red."
    ]
  },
  passages: [
    {
      id: "P1",
      label: { da: "Passage I (Kl. 22.18)", en: "Passage I (22:18)" },
      lantern: {
        da: "Frontlanterne: Enkelt hvidt kørelys under skærm",
        en: "Headlamp: Single hooded white running light"
      },
      lanternCode: "WHITE1",
      baseFreq: 210,
      cadenceMs: 190,
      heavy: false
    },
    {
      id: "P2",
      label: { da: "Passage II (Kl. 22.41)", en: "Passage II (22:41)" },
      lantern: {
        da: "Frontlanterne: Gul ranger-lanterne mod syd",
        en: "Headlamp: Yellow shunting lantern southbound"
      },
      lanternCode: "YELLOW1",
      baseFreq: 135,
      cadenceMs: 310,
      heavy: false
    },
    {
      id: "P3",
      label: { da: "Passage III (Kl. 23.05)", en: "Passage III (23:05)" },
      lantern: {
        da: "Frontlanterne: Blændet dobbelt blåhvidt krigslys",
        en: "Headlamp: Slit double blue-white war-light"
      },
      lanternCode: "WAR2",
      baseFreq: 72,
      cadenceMs: 470,
      heavy: true
    }
  ],
  correctMailPassage: "P1",
  correctTroopPassage: "P3",
  correctTroopLantern: "WAR2",
  troopBlockCode: "M-44",
  // Base shoe load = 6 tons. Target = 18 tons (midpoint between 14t mail train and 22t troop locomotive).
  // Pin values: N1 (|) = +3t, N2 (||) = +4t, N3 (|||) = +6t, N4 (||||) = +8t.
  // Unique subset summing to +12t: N2 (+4t) + N4 (+8t) = 12t -> 6 + 12 = 18 tons!
  steelPins: [
    { id: "N1", notches: "|", label: { da: "Stift m. 1 kærv", en: "1-notch pin" }, tons: 3 },
    { id: "N2", notches: "||", label: { da: "Stift m. 2 kærve", en: "2-notch pin" }, tons: 4 },
    { id: "N3", notches: "|||", label: { da: "Stift m. 3 kærve", en: "3-notch pin" }, tons: 6 },
    { id: "N4", notches: "||||", label: { da: "Stift m. 4 kærve", en: "4-notch pin" }, tons: 8 }
  ],
  correctPins: ["N2", "N4"],
  correctTerminals: { A: "BLACK", B: "RED" },
  targetTotalOhms: 6.5,
  correctCapType: "BRASS_RED"
};
