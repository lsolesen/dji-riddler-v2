export const mission4Data = {
  id: 4,
  banner: "./images/mission-4.jpg",
  period: {
    da: "AUGUST 1944 • KOORDINERET NAT: HATTING, KORNING & TIRSBAEK (KL. 23.00–00.30)",
    en: "AUGUST 1944 • COORDINATED NIGHT: HATTING, KORNING & TIRSBAEK (23:00–00:30)"
  },
  title: {
    da: "Mission 4: Dobbeltaktionen ved Hatting & Tirsbæk",
    en: "Mission 4: The Coordinated Strike at Hatting & Tirsbæk"
  },
  desc: {
    da: "Planen for natten er en koordineret dobbeltsprængning på slaget 00.30. De 350 kg trotyl ligger klar under Tirsbækdæmningen, mens Søncksens folk er sendt til Hatting på cykel med 50 kg trotyl for at møde en kontaktperson på toget. Men da det pludselig vrimler med tyske soldater på natteøvelse, må aktionen aflyses.",
    en: "The plan for the night is a coordinated double strike at 00:30 sharp: while 350 kg waits inside the Tirsbæk culvert, Søncksen's cyclist team rides toward Hatting with the remaining 50 kg to meet a contact off the train. Suddenly, German troops on night maneuvers swarm the road."
  },
  hints: {
    da: [
      "Trin 1: Afspil de 4 morsebostaver fra grøftekanten ét for ét eller samlet, og slå bogstaverne op i morse-nøglen for at finde kontaktmandens dæknavn, stikordet og nødordren.",
      "Trin 1 løsning: Lygten morser B-Ø-G-H (-... / ---. / --. / ....). Løfting taster BØGH og vælger Gravstenen ved Nordmuren. Siegumfeldt taster tog-stikordet PØLSEPIND og rækkefølgen: 1. Afblæs ved Hatting -> 2. Skjul ved Korning Kirkegård -> 3. Forbi Bredal før kl. 00.30. Trin 2: N -> E -> N -> NE fører op til ASSENDRUPVEJEN."
    ],
    en: [
      "Stage 1: Play the 4 Morse letters from the roadside ditch together or letter-by-letter, decoding the contact's alias in the Morse table to find the spoken train password and emergency route.",
      "Stage 1 solution: Lamp flashes B-Ø-G-H (-... / ---. / --. / ....). Løfting enters BØGH and picks Gravestone by North Wall. Siegumfeldt enters train password PØLSEPIND and sorts: 1. Abort at Hatting -> 2. Hide at Korning Churchyard -> 3. Past Bredal before 00:30. Stage 2: N -> E -> N -> NE leads to ASSENDRUPVEJ."
    ]
  },
  // Ægte morsekode for B - Ø - G - H
  morseWordLetters: [
    { letter: "B", symbols: ["-", ".", ".", "."] },
    { letter: "Ø", symbols: ["-", "-", "-", "."] },
    { letter: "G", symbols: ["-", "-", "."] },
    { letter: "H", symbols: [".", ".", ".", "."] }
  ],
  morseAlphabetRef: [
    { ch: "A", code: ".-" },
    { ch: "B", code: "-..." },
    { ch: "D", code: "-.." },
    { ch: "E", code: "." },
    { ch: "G", code: "--." },
    { ch: "H", code: "...." },
    { ch: "K", code: "-.-" },
    { ch: "L", code: ".-.." },
    { ch: "N", code: "-." },
    { ch: "O", code: "---" },
    { ch: "R", code: ".-." },
    { ch: "Ø", code: "---." }
  ],
  contactLedger: [
    {
      alias: "BØGH",
      trainPass: "PØLSEPIND",
      protocol: {
        da: "Ved tysk øvelse: 1) Afblæs ved Hatting-viadukten, 2) Skjul de 50 kg ved Korning Kirkegård, 3) Cykl forbi Bredal inden Tirsbæk-braget kl. 00.30.",
        en: "On German drill: 1) Abort at Hatting viaduct, 2) Hide 50 kg at Korning Churchyard, 3) Cycle past Bredal before the 00:30 Tirsbæk blast."
      }
    },
    {
      alias: "HALD",
      trainPass: "SVELLEJERN",
      protocol: {
        da: "Ved tysk øvelse: 1) Skjul ved Løsning, 2) Afvent ny ordre ved daggry, 3) Vend tilbage gennem Eriknauer.",
        en: "On German drill: 1) Hide at Løsning, 2) Await dawn orders, 3) Return via Eriknauer."
      }
    },
    {
      alias: "KROG",
      trainPass: "TJÆREBLIK",
      protocol: {
        da: "Ved tysk øvelse: 1) Kør mod Horsens Fjord, 2) Sænk pakkerne ved broen, 3) Spred gruppen enkeltvis.",
        en: "On German drill: 1) Ride toward Horsens Fjord, 2) Drop packs by bridge, 3) Disperse individually."
      }
    }
  ],
  expectedAlias: "BØGH",
  expectedTrainKeyword: "PØLSEPIND",
  correctCacheWall: "NORTH_WALL",
  routeStops: [
    { id: "R_BREDAL", label: { da: "Cykl forbi Bredal før braget kl. 00.30", en: "Cycle past Bredal before the 00:30 blast" } },
    { id: "R_HATTING", label: { da: "Afblæs sprængningen ved Hatting-viadukten", en: "Abort demolition at Hatting viaduct" } },
    { id: "R_KORNING", label: { da: "Skjul de 50 kg ved Korning Kirkegård", en: "Hide the 50 kg at Korning Churchyard" } }
  ],
  correctRouteOrder: ["R_HATTING", "R_KORNING", "R_BREDAL"],
  blindPathDirections: ["N", "E", "N", "NE"],
  arrivalPasscode: "ASSENDRUP"
};
