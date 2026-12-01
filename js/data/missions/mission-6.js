export const mission6Data = {
  id: 6,
  banner: "./images/mission-6.jpg",
  period: {
    da: "EFTERÅRET 1944 • SKOVRIDERGAARDEN, HORSENS & ØRUM PRÆSTEGÅRD",
    en: "AUTUMN 1944 • FORESTER'S HOUSE, HORSENS & ØRUM PARSONAGE"
  },
  title: {
    da: "Mission 6: Razziaen mod Skovridergården & Vejen Under Jorden",
    en: "Mission 6: The Raid on the Forester's House & Going Underground"
  },
  desc: {
    da: "Efter jernbaneaktionerne bliver det for farligt at blive på Skovridergården for enden af Roms Hule, da Gestapo er meget interesserede i at få stoppet jenbanesabotagen. Kompromitterende papirer må sikres eller brændes, flugten gå i skjul, og vejen lægges over Horsens med nyt legitimationskort mod pastor Vagn Schousbos præstegård i Ørum.",
    en: "The net closes in Vejle after the railway strikes. With just two hours' warning before Gestapo raids the forester's house, office folders must be triaged by their color marks and an escape plotted toward Roms Hule — before forging a new ID card in Horsens bound for Ørum Parsonage."
  },
  hints: {
    da: [
      "Trin 1: Se på både rygfarve og laksegl-prik på de fire mapper (to mapper har grøn ryg, men forskelligt laksegl!). Kobl samtidig havens spærringer med Gestapos placering udenfor. Trin 2: Krydstjek præstegårdsaftalen (dæknavn og erhverv) med trykkerens blanket-serie og optikerens forklædning i stempelmatricen.",
      "Trin 1 løsning: Mappe I (grøn ryg + rød prik) -> Kurértaske til Bollerup; Mappe II (grøn ryg + gul prik) -> Skrivebordet; Mappe III (blå ryg + rød prik) og Mappe IV (rød ryg + blå prik) -> Kakkelovnen. Flugtrute på kortet: V1 (Nordvindue) -> H1 (Bøgehæk) -> U1 (Roms Hule). Trin 2 løsning: Løfting vælger Blanket-serie K + Blød filthat & klart vinduesglas; Siegumfeldt sætter Blød filthat + Hornstel m. vinduesglas + Handelsrejsende + Dæknavn CHRISTOFFERSEN + Stempel 472."
    ],
    en: [
      "Stage 1: Check both spine color and wax-dot color on all four folders (two share a green spine with different dots!), and combine garden obstacles with Gestapo sentry positions. Stage 2: Cross-reference the parsonage cover role with the Horsens form series and disguise in the stamp matrix.",
      "Stage 1 solution: Folder I (green spine + red dot) -> Bollerup's Briefcase; Folder II (green spine + yellow dot) -> Desk; Folder III (blue spine + red dot) & Folder IV (red spine + blue dot) -> Stove. Escape map: V1 -> H1 -> U1. Stage 2 solution: Løfting selects Series K + Soft felt hat & plain window-glass; Siegumfeldt sets Soft hat + Plain window-glass + Traveling Salesman + CHRISTOFFERSEN + Stamp 472."
    ]
  },
  folders: [
    {
      id: "F1",
      code: "Mappe I",
      spineHex: "#2d6a4f",
      sealHex: "#c1121f",
      sub: { da: "Stift kartonomslag m. laksegl", en: "Rigid card folder w/ wax seal" },
      target: "BRIEFCASE"
    },
    {
      id: "F2",
      code: "Mappe II",
      spineHex: "#2d6a4f",
      sealHex: "#e9c46a",
      sub: { da: "Stift kartonomslag m. laksegl", en: "Rigid card folder w/ wax seal" },
      target: "DESK"
    },
    {
      id: "F3",
      code: "Mappe III",
      spineHex: "#264653",
      sealHex: "#c1121f",
      sub: { da: "Indbundet omslag m. laksegl", en: "Bound dossier w/ wax seal" },
      target: "STOVE"
    },
    {
      id: "F4",
      code: "Mappe IV",
      spineHex: "#9b2226",
      sealHex: "#1d3557",
      sub: { da: "Snøreomslag m. laksegl", en: "Laced folder w/ wax seal" },
      target: "STOVE"
    }
  ],
  mapNodes: [
    { id: "V1", x: 118, y: 74, label: { da: "V1: Nordvindue", en: "V1: North Window" } },
    { id: "V2", x: 118, y: 174, label: { da: "V2: Verandadør", en: "V2: Veranda Door" } },
    { id: "H1", x: 282, y: 68, label: { da: "H1: Bøgehæk", en: "H1: Beech Hedge" } },
    { id: "H2", x: 282, y: 170, label: { da: "H2: Væksthus", en: "H2: Greenhouse" } },
    { id: "U1", x: 448, y: 72, label: { da: "U1: Roms Hule", en: "U1: Roms Hule" } },
    { id: "U2", x: 448, y: 172, label: { da: "U2: Skovvejen", en: "U2: Forest Road" } }
  ],
  correctEscapeRoute: ["V1", "H1", "U1"],
  // Stamp matrix: Series (H, K, M) x Profession (FORESTER, SALESMAN, SURVEYOR)
  stampMatrix: [
    { series: "Serie H", forester: "319", salesman: "384", surveyor: "351" },
    { series: "Serie K", forester: "415", salesman: "472", surveyor: "438" },
    { series: "Serie M", forester: "506", salesman: "563", surveyor: "529" }
  ],
  correctCover: {
    series: "K",
    hat: "FELT_HAT",
    glasses: "PLAIN_GLASS",
    role: "SALESMAN",
    alias: "CHRISTOFFERSEN",
    stamp: "472"
  }
};
