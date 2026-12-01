export const mission3Data = {
  id: 3,
  banner: "./images/mission-3-tirsbaek.jpg",
  period: {
    da: "AUGUST 1944 • TIRSBAEKDÆMNINGEN (KL. 20.00–22.00)",
    en: "AUGUST 1944 • TIRSBAEK EMBANKMENT (20:00–22:00)"
  },
  title: {
    da: "Mission 3: Mørket under Tirsbæk-banen",
    en: "Mission 3: In the Dark Beneath the Tirsbæk Trail"
  },
  desc: {
    da: "Under den omkring syv meter høje jernbanedæmning ved Tirsbæk fører et næsten 40 meter langt rør under jernbanen, som er stort nok til at krybe igennem på alle fire. I mørke og mudder, med vagtposter i nærheden og konstruktøren Willy Steffensen ved Siegumfeldts side, skal de 350 kg på en slæde trækkes gennem røret med reb i begge ender og gøres klar med dobbelt sortkrudtslunte.",
    en: "The stone culvert beneath the ~7-meter Tirsbæk embankment is 40 meters long. Alongside constructor Willy Steffensen, the sled is rigged bottom-to-top, hauled through the pitch-black passage with 20-meter ropes at each end, and armed with a doubled black-powder fuse."
  },
  hints: {
    da: [
      "Trin 1: Kobl værksteds-komponenterne (S-14, S-22, S-31, S-47) med Willy Steffensens skitse nedefra og op. Følg samtidig opmålingsprofilen gennem det 40 m lange rør fra Sydmundingen i den nøjagtige rækkefølge af forhindringer.",
      "Trin 1 løsning: Lag 1 (Nederst) = S-22, Lag 2 = S-14, Lag 3 = S-47, Lag 4 (Øverst) = S-31. Rebtræk i røret: 8,0 m -> Løft over bundrist, 12,5 m -> Hold fuld stilstand, 20,0 m -> Kil ladning mod hvælving. Trin 2: Rulle B (1,5 s/cm) i 60 cm længde (= 90 sek.) ved Nordmundingen."
    ],
    en: [
      "Stage 1: Match the workshop components (S-14, S-22, S-31, S-47) to Willy Steffensen's sketch from bottom to top. Follow the culvert survey profile from the South Mouth in the exact sequence of obstacles.",
      "Stage 1 solution: Layer 1 (Bottom) = S-22, Layer 2 = S-14, Layer 3 = S-47, Layer 4 (Top) = S-31. Rope haul: 8.0 m -> Lift over floor grate, 12.5 m -> Hold dead quiet, 20.0 m -> Wedge charge against arch. Stage 2: Spool B (1.5 s/cm) cut to 60 cm (= 90 sec) at North Mouth."
    ]
  },
  sledParts: [
    {
      id: "S-14",
      code: "Enhed S-14",
      appearance: {
        da: "Tjæret lærredspakke m. grøn sejlgarns-snøring",
        en: "Tarred canvas bundle with green twine lacing"
      }
    },
    {
      id: "S-22",
      code: "Enhed S-22",
      appearance: {
        da: "Kraftig egetræsvange m. smurte messingbøsninger",
        en: "Heavy oak runner frame with greased brass bushings"
      }
    },
    {
      id: "S-31",
      code: "Enhed S-31",
      appearance: {
        da: "Tilskåret bøgeklods m. kobberhylster & klembøjle",
        en: "Shaped beech block with copper sleeve & clamp"
      }
    },
    {
      id: "S-47",
      code: "Enhed S-47",
      appearance: {
        da: "Flade jutesække m. hvid krydsmærkning",
        en: "Flat jute sacks with white cross markings"
      }
    }
  ],
  // Index 0 = Lag 1 (Nederst mod stenbunden), Index 1 = Lag 2, Index 2 = Lag 3, Index 3 = Lag 4 (Øverst mod hvælvingen)
  correctBottomUpOrder: ["S-22", "S-14", "S-47", "S-31"],
  culvertCheckpoints: [
    { action: "LIFT_GRATE", meter: 8.0, tolerance: 0.5 },
    { action: "HOLD_QUIET", meter: 12.5, tolerance: 0.5 },
    { action: "WEDGE_CHARGE", meter: 20.0, tolerance: 0.5 }
  ],
  correctSpool: "B",
  correctCm: 60,
  correctMouth: "NORTH"
};
