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
      "Trin 1 • Hint: Se på både rygfarve og laksegl-farve på hver mappe, og vælg kun åbne, uovervågede veje fra huset ud mod skoven.",
      "Trin 1 • Løsning: Mappe I (grøn + rød) -> Kurértaske; Mappe II (grøn + gul) -> Skrivebord; Mappe III (blå + rød) & Mappe IV (rød + blå) -> Kakkelovnen. Flugtrute: V1 -> H1 -> U1.",
      "Trin 2 • Hint: Sammenhold dæknavn og stilling fra præstegårdsaftalen med blanketserie, forklædning og kontrolstempel i matricen.",
      "Trin 2 • Løsning: Blanket-serie K, Blød filthat + Klart vinduesglas, stilling Handelsrejsende, dæknavn CHRISTOFFERSEN og kontrolstempel 472."
    ],
    en: [
      "Stage 1 • Hint: Check both spine color and wax-seal color on each folder, and pick only clear, unwatched passages from house to woods.",
      "Stage 1 • Solution: Folder I (green + red) -> Briefcase; Folder II (green + yellow) -> Desk; Folder III (blue + red) & Folder IV (red + blue) -> Stove. Escape path: V1 -> H1 -> U1.",
      "Stage 2 • Hint: Match the parsonage alias and role against form series, disguise, and control stamp in the matrix.",
      "Stage 2 • Solution: Form Series K, Soft felt hat + Plain window-glass, role Traveling Salesman, alias CHRISTOFFERSEN, and control stamp 472."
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
