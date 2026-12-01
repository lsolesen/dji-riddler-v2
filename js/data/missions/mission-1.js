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
      "Trin 1: Løfting og Siegumfeldt skal koble tørre kogler med en sammenhængende, patruljefri rute fra Fitting til Kolding på 110 km: Sæk 19 (62 km) og Sæk 27 (56 km) er begge tørre og giver 118 km samlet rækkevidde (56 + 44 = 100 km er for lidt). De to sammenhængende, frie spor fra Fitting til Kolding er Hjulsporet ved Stenhøj (58 km) + Gammel Tørvevej (52 km) = 110 km. Trin 2: Siegumfeldt finder toppe på 48° (Post A, næse mod vest) og 102° (Post B, næse mod sydøst) på 42,5 MHz; Løfting fratrækker misvisningen (+8° og -12° -> 40° og 114°) på kortet og aflæser kvadrat G4.",
      "Trin 1 løsning: Løfting trækker Sæk 19 og Sæk 27 i generatorovnen; Siegumfeldt vælger Hjulsporet ved Stenhøj + Gammel Tørvevej på kortet. Trin 2 løsning: Frekvens 42,5 MHz; Post A = 48° -> 40°, Post B = 102° -> 114° -> Kvadrat G4."
    ],
    en: [
      "Stage 1: Løfting and Siegumfeldt pair dry cones with a connected, patrol-free route from Fitting to Kolding totaling 110 km: Sack 19 (62 km) and Sack 27 (56 km) are both dry and reach 118 km combined (56 + 44 = 100 km falls short). The two connected clear tracks from Fitting to Kolding are Stenhøj Wheel Track (58 km) + Old Peat Road (52 km) = 110 km. Stage 2: Siegumfeldt finds peaks at 48° (Post A, nose West) and 102° (Post B, nose Southeast) on 42.5 MHz; Løfting subtracts deviation (+8° and -12° -> 40° and 114°) on the map and reads grid G4.",
      "Stage 1 solution: Løfting drags Sack 19 and Sack 27 into the gasifier; Siegumfeldt selects Stenhøj Wheel Track + Old Peat Road on the map. Stage 2 solution: Frequency 42.5 MHz; Post A = 48° -> 40°, Post B = 102° -> 114° -> Grid G4."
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
