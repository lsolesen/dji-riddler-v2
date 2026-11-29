export const mission1Data = {
  id: 1,
  banner: "./images/mission-1-fitting.jpg",
  period: { da: "1943–44 • VORBASSEN / FITTING & KOLDING", en: "1943–44 • FITTING NEAR VORBASSE & KOLDING" },
  title: { da: "Mission 1: Generatorbil, Kogler & Radarpejling", en: "Mission 1: Producer-Gas Truck, Pinecones & Radar Bearing" },
  desc: {
    da: "Løfting og Siegumfeldt kører ud i generatorbilen for at pejle tysk radar nær Fitting. Kun gennem ægte samarbejde mellem skov-regnskabet og vej-observationerne når de Kolding.",
    en: "Løfting and Siegumfeldt drive out in the producer-gas truck to locate German radar near Fitting. Only by combining forestry logs and road observations do they reach Kolding."
  },
  hints: {
    da: [
      "Tjek fugtighed og udbytte i parcellerne, og afstem rutevalget med det andet spor.",
      "Korriger Siegumfeldts rå kompasgrader for truckens afvigelse før krydspejlingen på kortet."
    ],
    en: [
      "Check moisture and yield across parcels, and coordinate route choice across both screens.",
      "Correct Siegumfeldt's raw compass degrees for truck deviation before cross-bearing on the map."
    ]
  },
  parcels: [
    { id: "A", name: { da: "Parcel A: Fugtig bøg (skovbund)", en: "Plot A: Damp beech (forest floor)" }, kgPerSack: 40, moisturePct: 35, kmPerNetKg: 2.2 },
    { id: "B", name: { da: "Parcel B: Tør rødgran-kogler", en: "Plot B: Dry spruce cones" }, kgPerSack: 35, moisturePct: 12, kmPerNetKg: 2.5 },
    { id: "C", name: { da: "Parcel C: Rå birkekvas", en: "Plot C: Fresh birch brush" }, kgPerSack: 30, moisturePct: 40, kmPerNetKg: 1.8 },
    { id: "D", name: { da: "Parcel D: Soltørret kogle-dyne", en: "Plot D: Sun-dried cone heap" }, kgPerSack: 28, moisturePct: 8, kmPerNetKg: 2.6 }
  ],
  requiredKm: 112,
  waypoints: [
    { id: "W1", label: "Korsvej ved Fitting", safe: true },
    { id: "W2", label: "Tysk vagtpost (Hovedvej)", safe: false },
    { id: "W3", label: "Skovbrynet mod sydøst", safe: true },
    { id: "W4", label: "Radarhegnets lysning", safe: false }
  ],
  correctWaypoints: ["W1", "W3"],
  obsPointA: { rawDeg: 48, truckDeviation: 8 },
  obsPointB: { rawDeg: 102, truckDeviation: -12 },
  targetGrid: { xPct: 68, yPct: 34, tolerancePct: 7 }
};
