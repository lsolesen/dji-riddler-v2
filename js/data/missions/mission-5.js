export const mission5Data = {
  id: 5,
  banner: "./images/mission-5.jpg",
  period: { da: "SLUTNINGEN AF AUGUST 1944 • SKINNELÆG VED TIRSBAEK", en: "LATE AUGUST 1944 • RAIL LINE NEAR TIRSBAEK" },
  title: { da: "Mission 5: Posttoget i Mørket & Trykladningen", en: "Mission 5: The Mail Train in the Dark & Pressure Charge" },
  desc: {
    da: "I nattens mørke ved skinnerne venter holdet med en trykladning. Et tog nærmer sig – lyden afslører, om det er et lettere posttog, der skal passere uskadt, eller et tungt militærtog.",
    en: "In the dark beside the rails, the team waits with a pressure charge. A train approaches — the sound reveals whether it is a lighter mail train that must pass unharmed or a heavy troop transport."
  },
  hints: {
    da: [
      "Natposttoget er let og kort, mens det tunge tyske tog har langsommere akselrytme og dybere rumlen.",
      "Slå fra på det lette posttog, og armér først når det tunge militærtog nærmer sig."
    ],
    en: [
      "The night mail train is light and short, while the heavy German train has a slower axle cadence and deeper rumble.",
      "Disarm for the light mail train, and arm only when the heavy troop train approaches."
    ]
  },
  railLogClues: [
    { id: "L1", text: { da: "Underordnet bane-notat: Første tog efter 22 er kun let post/pakke – få aksler, ingen tunge vogne.", en: "Junior rail note: First train past 22:00 is light mail/parcels — few axles, no heavy cars." } },
    { id: "L2", text: { da: "Blokpost-melding: Engelske flyvere har forsinket aften-aftalen; hovedtransporten har tungt lokomotiv og mange aksler.", en: "Signal box note: RAF planes delayed evening schedule; main transport has heavy locomotive and many axles." } }
  ],
  trains: [
    { id: "T1", name: { da: "Tog 1: Let nat-posttog", en: "Train 1: Light night mail train" }, heavy: false, baseFreq: 195, cadenceMs: 210, axles: 8 },
    { id: "T2", name: { da: "Tog 2: Tungt tysk militærtog", en: "Train 2: Heavy German troop train" }, heavy: true, baseFreq: 78, cadenceMs: 460, axles: 28 }
  ]
};
