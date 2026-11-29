export const mission4Data = {
  id: 4,
  banner: "./images/mission-4.jpg",
  period: { da: "AUGUST 1944 • HATTING, KORNING KIRKEGÅRD & TIRSBAEK SKOV", en: "AUGUST 1944 • HATTING, KORNING CHURCHYARD & TIRSBAEK WOODS" },
  title: { da: `Mission 4: "Pølsepind", Kirkegården & Flugten i Mørket`, en: `Mission 4: "Pølsepind", The Churchyard & Escape in the Dark` },
  desc: {
    da: `Ved Hatting blinkes lyssignalet fra vejkanten, men tyske øvelser tvinger holdet mod Korning Kirkegård. Efter tændingen ved Tirsbæk må Siegumfeldt og unge Otto finde op ad skrænten i bælgmørke.`,
    en: `At Hatting, a light signal flashes from the roadside, but German exercises force the team toward Korning Churchyard. After lighting the fuse at Tirsbæk, Siegumfeldt and young Otto must climb the slope in pitch darkness.`
  },
  hints: {
    da: [
      "Aflæs blink-rytmen mod stikordsbogen samt lysforholdene ved kirkegården, og følg derefter skræntkortets kompasstræk op gennem mørket uden brug af lys.",
      "Trin 1: PØLSEPIND (.--.) og Nordmuren; cykelrute: Hatting -> Korning -> Bredal. Trin 2: Kompasstræk N -> E -> N -> NE fører op til ASSENDRUPVEJEN."
    ],
    en: [
      "Match the flash rhythm to the codebook and check lighting at the churchyard, then follow the slope map's compass legs in the dark without using a lamp.",
      "Stage 1: PØLSEPIND (.--.) and North Wall; bike route: Hatting -> Korning -> Bredal. Stage 2: Compass legs N -> E -> N -> NE lead up to ASSENDRUPVEJ."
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
