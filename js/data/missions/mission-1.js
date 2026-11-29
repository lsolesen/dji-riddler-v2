export const mission1Data = {
  id: 1,
  banner: "./images/mission-1-fitting.jpg",
  period: { da: "1943–44 • VORBASSEN / FITTING & KOLDING", en: "1943–44 • FITTING NEAR VORBASSE & KOLDING" },
  title: { da: "Mission 1: Generatorbil, Kogler & Radarpejling", en: "Mission 1: Producer-Gas Truck, Pinecones & Radar Bearing" },
  desc: {
    da: "På rekognoscering nær Fitting driller både brændslet i generatorbilen og pejlingen mod den tyske radarstation. Løfting og Siegumfeldt må krydse skovkort, patruljemeldinger, radiofrekvens og misvisning for at nå Kolding.",
    en: "On reconnaissance near Fitting, both producer-gas fuel and bearings toward the German radar station run into trouble. Løfting and Siegumfeldt must cross-reference forest logs, patrol reports, radio frequency and magnetic deviation to reach Kolding."
  },
  hints: {
    da: [
      "Trin 1: Siegumfeldt fortæller Løfting hvilke to afdelinger der er tørre (19 og 27) og rutens samlede længde (58 + 52 = 110 km). Løfting fortæller Siegumfeldt hvilke to skovspor der er fri for tyske vagthunde (Stenhøj og Gammel Tørvevej).",
      "Trin 2: Indstil pejlerammen på 42.5 MHz (Støjsender B). Korriger derefter Post A (48° minus +8° = 40°) og Post B (102° minus -12° = 114°), aflæs skæringskvadratet G4, og tast G4 ind på begge telefoner."
    ],
    en: [
      "Stage 1: Siegumfeldt tells Løfting which two lots are dry (19 and 27) and the route distance (58 + 52 = 110 km). Løfting tells Siegumfeldt which two forest tracks are clear of German guard dogs (Stenhøj and Old Peat Road).",
      "Stage 2: Tune the loop antenna to 42.5 MHz (Signal B). Then correct Post A (48° minus +8° = 40°) and Post B (102° minus -12° = 114°), read intersection grid G4, and enter G4 on both phones."
    ]
  },
  departments: [
    { id: "D14", name: { da: "Afdeling 14 (Bøgeskov ved lavning)", en: "Lot 14 (Beech hollow)" }, dryKmPerSack: 45, dry: false },
    { id: "D19", name: { da: "Afdeling 19 (Rødgran på sandbakke)", en: "Lot 19 (Spruce on sand ridge)" }, dryKmPerSack: 62, dry: true },
    { id: "D22", name: { da: "Afdeling 22 (Birkemose Øst)", en: "Lot 22 (East birch bog)" }, dryKmPerSack: 38, dry: false },
    { id: "D27", name: { da: "Afdeling 27 (Solåben skovkant)", en: "Lot 27 (Sun-exposed edge)" }, dryKmPerSack: 56, dry: true }
  ],
  correctDepartments: ["D19", "D27"],
  tracks: [
    { id: "T_WEST", name: { da: "Brandlinje Vest", en: "West Firebreak" }, km: 44, safe: false },
    { id: "T_STENHOJ", name: { da: "Hjulsporet ved Stenhøj", en: "Stenhøj Wheel Track" }, km: 58, safe: true },
    { id: "T_BOG", name: { da: "Spor Nord om Mosen", en: "North Bog Track" }, km: 49, safe: false },
    { id: "T_PEAT", name: { da: "Gammel Tørvevej mod Kolding", en: "Old Peat Road toward Kolding" }, km: 52, safe: true },
    { id: "T_CREEK", name: { da: "Korsvejen ved Bækken", en: "Creek Crossroads" }, km: 41, safe: false }
  ],
  correctTracks: ["T_STENHOJ", "T_PEAT"],
  requiredRouteKm: 110,
  targetFreqMhz: 42.5,
  deviationTable: [
    { heading: { da: "Vogn-næse mod NORD", en: "Truck nose NORTH" }, dev: "+14°" },
    { heading: { da: "Vogn-næse mod VEST", en: "Truck nose WEST" }, dev: "+8°" },
    { heading: { da: "Vogn-næse mod SYDØST", en: "Truck nose SOUTHEAST" }, dev: "-12°" },
    { heading: { da: "Vogn-næse mod ØST", en: "Truck nose EAST" }, dev: "-4°" }
  ],
  targetBearings: { a: 40, b: 114 },
  targetGridSector: "G4"
};
