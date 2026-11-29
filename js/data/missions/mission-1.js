export const mission1Data = {
  id: 1,
  banner: "./images/mission-1-fitting.jpg",
  period: { da: "1943–44 • VORBASSEN / FITTING & KOLDING", en: "1943–44 • FITTING NEAR VORBASSE & KOLDING" },
  title: { da: "Mission 1: Generatorbil, Kogler & Radarpejling", en: "Mission 1: Producer-Gas Truck, Pinecones & Radar Bearing" },
  desc: {
    da: "På rekognoscering nær Fitting driller både brændslet i generatorbilen og pejlingen mod en tysk radarstation. Løfting og Siegumfeldt må lægge deres viden sammen for at nå frem og pejle rigtigt.",
    en: "On reconnaissance near Fitting, both producer-gas fuel and bearings toward a German radar station run into trouble. Løfting and Siegumfeldt must combine what they know to get through and triangulate the target."
  },
  hints: {
    da: [
      "Spørg Løfting om parcellernes fugtighed og udbytte, så generatorbilen når mindst 112 km tør rækkevidde ad en sikker rute.",
      "Bed Siegumfeldt om de rå kompasgrader og truckens afvigelse for Post A og Post B, før du sætter markøren på kortet."
    ],
    en: [
      "Ask Løfting for parcel moisture and yield so the truck reaches at least 112 km dry range along a safe route.",
      "Ask Siegumfeldt for raw compass degrees and truck deviation for Post A and Post B before placing the pin on the map."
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
