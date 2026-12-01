export const mission1Data = {
  id: 1,
  banner: "./images/mission-1-fitting.jpg",
  period: {
    da: "1943–44 • VORBASSEN / FITTING & KOLDING",
    en: "1943–44 • FITTING NEAR VORBASSE & KOLDING"
  },
  title: {
    da: "Mission 1: Generatorbil, Grankogler & Radarpejling",
    en: "Mission 1: Producer-Gas Truck, Pinecones & Radar Bearing"
  },
  desc: {
    da: "Under besættelsen var benzin en mangelvare, og mange biler kørte på generatorgas – men på mørke skovveje i nærheden af tyske hundepatruljer og kontrolposter kunne fugtigt brændsel eller en forkert pejling koste dyrt. Ved Fitting og Kolding skal I få vognen frem og omsætte pejlingerne rigtigt på kortet.",
    en: "During reconnaissance near Fitting, the producer-gas truck runs low on fuel while German dog patrols block several forest tracks. Later in Kolding, the bearings must be plotted on the staff map."
  },
  hints: {
    da: [
      "Trin 1 • Hint: Sammenhold fugtigheden i skovbunden (Siegumfeldt) med sækkenes brændværdi i km (Løfting) og find to tørre sække, der tilsammen når mindst 110 km. På skovkortet skal to sammenhængende spor føre fra Fitting til Kolding uden om de blokerede strækninger.",
      "Trin 1 • Løsning: Løfting lægger Sæk 19 (62 km) og Sæk 27 (56 km) i generatorovnen (= 118 km). Siegumfeldt vælger Hjulsporet ved Stenhøj (58 km) og Gammel Tørvevej (52 km) på kortet (= 110 km).",
      "Trin 2 • Hint: Siegumfeldt finder signal-toppen ved Post A og Post B og aflæser vinkel samt vognens retning. Løfting slår vognens retning op i misvisningstabellen og fratrækker misvisningen (husk at trække et negativt tal fra som +12°), før skæringspunktet aflæses på kortet.",
      "Trin 2 • Løsning: Post A har top ved 48° (næse mod VEST -> 48° - 8° = 40°) og Post B ved 102° (næse mod SYDØST -> 102° - (-12°) = 114°). Strålerne skærer hinanden i kvadrat G4."
    ],
    en: [
      "Stage 1 • Hint: Combine forest-floor moisture (Siegumfeldt) with sack range in km (Løfting) to pick two dry sacks reaching at least 110 km. On the forest map, pick two connected tracks from Fitting to Kolding clear of patrols.",
      "Stage 1 • Solution: Løfting loads Sack 19 (62 km) and Sack 27 (56 km) into the gasifier (= 118 km). Siegumfeldt picks Stenhøj Wheel Track (58 km) and Old Peat Road (52 km) on the map (= 110 km).",
      "Stage 2 • Hint: Siegumfeldt finds peak signal at Post A and Post B and reports angle plus truck heading. Løfting looks up the heading in the deviation table and subtracts deviation (subtracting a negative number adds 12°) to find the map intersection.",
      "Stage 2 • Solution: Post A peaks at 48° (nose WEST -> 48° - 8° = 40°) and Post B at 102° (nose SOUTHEAST -> 102° - (-12°) = 114°). Rays cross in grid G4."
    ]
  },
  coneSacks: [
    {
      id: "D14",
      code: "Sæk 14",
      label: { da: "Lavning v. bøgeskov", en: "Beech hollow" },
      moisture: { da: "Våd (46% fugt)", en: "Damp (46% moist)" },
      dry: false,
      kmRange: 45
    },
    {
      id: "D19",
      code: "Sæk 19",
      label: { da: "Sandbakke m. rødgran", en: "Spruce sand ridge" },
      moisture: { da: "Tør (8% fugt)", en: "Dry (8% moist)" },
      dry: true,
      kmRange: 62
    },
    {
      id: "D22",
      code: "Sæk 22",
      label: { da: "Birkemose Øst", en: "East birch bog" },
      moisture: { da: "Våd (51% fugt)", en: "Damp (51% moist)" },
      dry: false,
      kmRange: 38
    },
    {
      id: "D27",
      code: "Sæk 27",
      label: { da: "Solåben skovkant", en: "Sun-warmed edge" },
      moisture: { da: "Tør (7% fugt)", en: "Dry (7% moist)" },
      dry: true,
      kmRange: 56
    },
    {
      id: "D31",
      code: "Sæk 31",
      label: { da: "Skygget lysning", en: "Shaded clearing" },
      moisture: { da: "Tør (11% fugt)", en: "Dry (11% moist)" },
      dry: true,
      kmRange: 44
    }
  ],
  correctSacks: ["D19", "D27"],
  requiredRouteKm: 110,
  // Connected road network: FIT(62,114) -> NORD(196,44) -> KOLD(478,114),
  // FIT(62,114) -> MIDT(206,158) -> KOLD(478,114), and MIDT(206,158) -> SYD(344,182) -> KOLD(478,114)
  tracks: [
    {
      id: "T_BOG",
      name: { da: "Spor Nord om Mosen", en: "North Bog Track" },
      km: 49,
      safe: false,
      x1: 62, y1: 114, x2: 196, y2: 44, lx: 124, ly: 64
    },
    {
      id: "T_WEST",
      name: { da: "Brandlinje Vest", en: "West Firebreak" },
      km: 44,
      safe: false,
      x1: 196, y1: 44, x2: 478, y2: 114, lx: 344, ly: 58
    },
    {
      id: "T_STENHOJ",
      name: { da: "Hjulsporet ved Stenhøj", en: "Stenhøj Wheel Track" },
      km: 58,
      safe: true,
      x1: 62, y1: 114, x2: 206, y2: 158, lx: 130, ly: 152
    },
    {
      id: "T_PEAT",
      name: { da: "Gammel Tørvevej", en: "Old Peat Road" },
      km: 52,
      safe: true,
      x1: 206, y1: 158, x2: 478, y2: 114, lx: 356, ly: 118
    },
    {
      id: "T_CREEK",
      name: { da: "Korsvejen v. Bækken", en: "Creek Crossroads" },
      km: 41,
      safe: false,
      x1: 206, y1: 158, x2: 344, y2: 182, lx: 256, ly: 196
    },
    {
      id: "T_SOUTH",
      name: { da: "Skovkants-sporet", en: "Forest Edge Track" },
      km: 46,
      safe: true,
      x1: 344, y1: 182, x2: 478, y2: 114, lx: 418, ly: 168
    }
  ],
  correctTracks: ["T_STENHOJ", "T_PEAT"],
  dfPosts: {
    A: {
      noseDa: "Vogn-næse mod VEST",
      noseEn: "Truck nose WEST"
    },
    B: {
      noseDa: "Vogn-næse mod SYDØST",
      noseEn: "Truck nose SOUTHEAST"
    }
  },
  deviationTable: [
    { heading: { da: "Vogn-næse mod NORD", en: "Truck nose NORTH" }, dev: "+14°" },
    { heading: { da: "Vogn-næse mod VEST", en: "Truck nose WEST" }, dev: "+8°" },
    { heading: { da: "Vogn-næse mod SYDØST", en: "Truck nose SOUTHEAST" }, dev: "-12°" },
    { heading: { da: "Vogn-næse mod ØST", en: "Truck nose EAST" }, dev: "-4°" }
  ],
  targetBearings: { a: 40, b: 114 },
  targetGridSector: "G4"
};
