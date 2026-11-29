export const mission4Data = {
  id: 4,
  banner: "./images/mission-4.jpg",
  period: { da: "AUGUST 1944 • HATTING, KORNING KIRKEGÅRD & TIRSBAEK SKOV", en: "AUGUST 1944 • HATTING, KORNING CHURCHYARD & TIRSBAEK WOODS" },
  title: { da: `Mission 4: "Pølsepind", Kirkegården & Flugten i Mørket`, en: `Mission 4: "Pølsepind", The Churchyard & Escape in the Dark` },
  desc: {
    da: `Ved Hatting blinkes lyssignalet for stikordet "pølsepind", men tyske øvelser tvinger holdet mod Korning Kirkegård. Efter tændingen ved Tirsbæk må Siegumfeldt og unge Otto finde op ad skrænten i bælgmørke uden lommelygte.`,
    en: `At Hatting, a light signal flashes the password, but German exercises force the team toward Korning Churchyard. After lighting the fuse at Tirsbæk, Siegumfeldt and young Otto must climb the slope in pitch darkness without a flashlight.`
  },
  hints: {
    da: [
      "Trin 1: Siegumfeldt ser blink-rytmen Kort-Lang-Lang-Kort (= P i morse, kodeord PØLSEPIND) og gemmestedet ved Korning. Løfting slår rytmen op, indtaster PØLSEPIND og vælger gravstenen ved Nordmuren. Siegumfeldt sorterer cykelruten: Hatting -> Korning Kirkegård -> Bredal Landevej.",
      "Trin 2: I bælgmørket bruger Siegumfeldt kompas-knapperne uden at se kortet. Løfting guider ham uden om lavningen med den osende lunte: NORD -> ØST -> NORD -> NORDØST."
    ],
    en: [
      "Stage 1: Siegumfeldt sees flash rhythm Short-Long-Long-Short (= P in Morse, keyword PØLSEPIND) and the Korning cache. Løfting decodes the flash, enters PØLSEPIND and selects the North Wall gravestone. Siegumfeldt sorts the bike route: Hatting -> Korning Churchyard -> Bredal Road.",
      "Stage 2: In pitch darkness Siegumfeldt taps compass steps blind. Løfting guides him clear of the smoking-fuse hollow: N -> E -> N -> NE."
    ]
  },
  morsePattern: [".", "-", "-", "."],
  expectedKeyword: "PØLSEPIND",
  correctCacheWall: "NORTH_WALL",
  routeStops: [
    { id: "R_BREDAL", label: { da: "Forbi Bredal før kl. 00.30", en: "Past Bredal before 00:30" } },
    { id: "R_HATTING", label: { da: "Afblæs ved Hatting-viadukten", en: "Abort at Hatting viaduct" } },
    { id: "R_KORNING", label: { da: "Skjul 50 kg ved Korning Kirkegård", en: "Hide 50 kg at Korning Churchyard" } }
  ],
  correctRouteOrder: ["R_HATTING", "R_KORNING", "R_BREDAL"],
  blindPathDirections: ["N", "E", "N", "NE"],
  arrivalPasscode: "ASSENDRUP"
};
