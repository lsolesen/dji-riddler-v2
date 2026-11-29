export const mission1Data = {
  id: 1,
  banner: "./images/mission-1-fitting.jpg",
  period: { da: "1943–44 • VORBASSEN / FITTING & KOLDING", en: "1943–44 • FITTING NEAR VORBASSE & KOLDING" },
  title: { da: "Mission 1: Generatorbil, Kogler & Radarpejling", en: "Mission 1: Producer-Gas Truck, Pinecones & Radar Bearing" },
  desc: {
    da: "Under rekognosceringen nær Fitting er generatorbilen ved at løbe tør for brænde, mens tyske hundepatruljer spærrer flere af skovvejene. Senere i Kolding skal pejlingerne omsættes på generalstabskortet.",
    en: "During reconnaissance near Fitting, the producer-gas truck runs low on fuel while German dog patrols block several forest tracks. Later in Kolding, the bearings must be plotted on the staff map."
  },
  hints: {
    da: [
      "Sammenhold skovbundens tilstand med patruljemeldingerne, så både de tørre kogle-afdelinger og den samlede kørelængde ad de frie spor går op.",
      "Würzburg-radaren sender på 42,5 MHz. Korriger de aflæste vinkler for vognens misvisning (48° minus +8° = 40° og 102° minus -12° = 114°), og aflæs skæringskvadratet G4."
    ],
    en: [
      "Cross-check forest floor moisture with patrol reports so both the dry cone lots and the combined route length along clear tracks match.",
      "The Würzburg radar transmits on 42.5 MHz. Correct raw bearings for truck deviation (48° minus +8° = 40° and 102° minus -12° = 114°), reading intersection grid G4."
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
