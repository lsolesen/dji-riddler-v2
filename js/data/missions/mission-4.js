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
      "Trin 1 • Hint: Afkod de fire morsebostaver fra lygten for at finde kontaktmanden, stikordet og et mørklagt skjulested, og ordn etaperne i tidsfølge.",
      "Trin 1 • Løsning: Lygten blinker B-Ø-G-H. Dæknavn: BØGH, skjulested: Gravstenen ved Nordmuren, stikord: PØLSEPIND. Rækkefølge: 1. Afblæs ved Hatting -> 2. Skjul 50 kg ved Korning Kirkegård -> 3. Forbi Bredal før braget kl. 00.30.",
      "Trin 2 • Hint: Bevæg jer gennem terrænet uden lys mod højere og mere åbent terræn op til skovdiget, og find vejnavnet ovenfor.",
      "Trin 2 • Løsning: Retninger: N -> E -> N -> NE; vejnavnet oven for diget er ASSENDRUPVEJ."
    ],
    en: [
      "Stage 1 • Hint: Decode the four Morse letters from the lamp to identify the contact, cue word, and shadowed cache spot, and sort the stages chronologically.",
      "Stage 1 • Solution: Lamp flashes B-Ø-G-H. Alias: BØGH, cache: Gravestone by North Wall, cue: PØLSEPIND. Order: 1. Abort at Hatting -> 2. Hide 50 kg at Korning Churchyard -> 3. Past Bredal before the 00:30 blast.",
      "Stage 2 • Hint: Move unlit toward higher ground up to the forest dike, and identify the road above it.",
      "Stage 2 • Solution: Directions: N -> E -> N -> NE; road above the dike is ASSENDRUPVEJ."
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
