export const mission7Data = {
  id: 7,
  banner: "./images/mission-7-liberation.jpg",
  period: {
    da: "4.–5. MAJ 1945 • ØRUM PRÆSTEGÅRD & DEN JYSKE IDRÆTSSKOLE",
    en: "4–5 MAY 1945 • ØRUM PARSONAGE & DEN JYSKE IDRÆTSSKOLE"
  },
  title: {
    da: "Mission 7: Frihedsbudskabet & Dannebrog ved Idrætsskolen",
    en: "Mission 7: The Liberation Broadcast & Dannebrog at Idrætsskolen"
  },
  desc: {
    da: "Om aftenen den 4. maj 1945 kommer befrielsesbudskabet fra London. I dagene omkring tyskernes kapitulation markeres friheden ved Den Jyske Idrætsskole, hvor Dannebrog hejses i flagstangen foran hovedbygningen.",
    en: "On the evening of 4 May 1945 London breaks through the jamming stations with the historic liberation broadcast, and next morning Dannebrog rises before the main building and the discus-thrower statue at Den Jyske Idrætsskole as five key comrades gather by the flagpole."
  },
  hints: {
    da: [
      "Trin 1 • Hint: Find den støjfrie bølgelængde på radioens bagplade og læg det angivne MHz-tillæg til for at høre særmeldingen.",
      "Trin 1 • Løsning: Bølgebånd 31 m (9,30 MHz) + fin-indstilling +0,35 MHz = 9,65 MHz -> Prøv frekvens. Mødested: IDRÆTSSKOLEN (eller NØRRESKOVEN) kl. 08:30.",
      "Trin 2 • Hint: Sammenhold kendetegn og påklædning med opstillingen fra venstre mod højre ved flagstangen.",
      "Trin 2 • Løsning: Navneskilte under portrætterne og rækkefølge (1–5): 1. Willy Eisfeldt -> 2. Willy Steffensen -> 3. Ingrid Thomsen -> 4. Svend Aage Thomsen -> 5. Thormod Petersen."
    ],
    en: [
      "Stage 1 • Hint: Look up the clear meter band on the backplate and add the stated MHz offset to hear the special message.",
      "Stage 1 • Solution: Waveband 31 m (9.30 MHz) + fine-tune +0.35 MHz = 9.65 MHz -> Test Frequency. Assembly: IDRÆTSSKOLEN (or NØRRESKOVEN) at 08:30.",
      "Stage 2 • Hint: Match appearance details with the left-to-right lineup by the flagpole.",
      "Stage 2 • Solution: Nameplates under portraits and order (1–5): 1. Willy Eisfeldt -> 2. Willy Steffensen -> 3. Ingrid Thomsen -> 4. Svend Aage Thomsen -> 5. Thormod Petersen."
    ]
  },
  audioCandidates: ["./frihedsbudskabet.mp3", "./audio/frihedsbudskabet.mp3"],
  waveBands: [
    { id: "B49", mhz: 6.00, meters: 49 },
    { id: "B41", mhz: 7.20, meters: 41 },
    { id: "B31", mhz: 9.30, meters: 31 },
    { id: "B25", mhz: 11.70, meters: 25 }
  ],
  targetBandId: "B31",
  targetFineOffset: 0.35,
  targetTotalMhz: 9.65,
  acceptedKeywords: [
    "IDRÆTSSKOLEN",
    "IDRAETSSKOLEN",
    "DEN JYSKE IDRÆTSSKOLE",
    "DEN JYSKE IDRAETSSKOLE",
    "NØRRESKOVEN",
    "NOERRESKOVEN"
  ],
  specialRallyTime: "08:30",
  comrades: [
    {
      id: "STEFFENSEN",
      token: "Portræt K",
      img: "./images/m7-steffensen.jpg",
      name: "Willy Steffensen",
      bio: {
        da: "Willy Steffensen: Konstruktøren bag Tirsbæk-slæden – højt lyst krøllet hår, lys jakke med slips og kikkert om halsen.",
        en: "Willy Steffensen: Constructor of the Tirsbæk sled — tall curly blond hair, light jacket, tie, and binoculars on a neck strap."
      }
    },
    {
      id: "THORMOD",
      token: "Portræt M",
      img: "./images/m7-thormod.jpg",
      name: "Thormod Petersen",
      bio: {
        da: "Thormod Petersen: Modstandsmand i Vejle-gruppen – yngre mand uden briller med kort bølget lysebrunt hår, mørkt jakkesæt og frihedskæmper-armbind.",
        en: "Thormod Petersen: Vejle resistance comrade — young man without glasses, short wavy light-brown hair, dark suit, and resistance armband."
      }
    },
    {
      id: "EISFELDT",
      token: "Portræt P",
      img: "./images/m7-eisfeldt.jpg",
      name: "Willy Eisfeldt",
      bio: {
        da: "Overbetjent Willy Eisfeldt: Politiets modstandskontakt – mørk politiuniform med blanke knapper, skrårem og kasket med hvidt bånd.",
        en: "Senior Officer Willy Eisfeldt: Police resistance liaison — dark police uniform with silver buttons, cross-strap, and white-banded cap."
      }
    },
    {
      id: "SVENDAAGE",
      token: "Portræt R",
      img: "./images/m7-svendaage.jpg",
      name: "Svend Aage Thomsen",
      bio: {
        da: "Forstander Svend Aage Thomsen: Lagde højskole og sandfilter til – mørkebrunt bølget hår, markeret pande og nistret tweedjakke.",
        en: "Principal Svend Aage Thomsen: Opened the school and filter plant — dark-brown wavy hair, strong brow, and speckled tweed jacket."
      }
    },
    {
      id: "INGRID",
      token: "Portræt V",
      img: "./images/m7-ingrid.jpg",
      name: "Ingrid Thomsen",
      bio: {
        da: "Ingrid Thomsen: Højskolens samlingspunkt gennem krigsårene – mørkt bølget pagehår, varmt smil og mørk jakke over mønstret kjole.",
        en: "Ingrid Thomsen: Heart of the school throughout the occupation — dark wavy bobbed hair, warm smile, and dark jacket over patterned dress."
      }
    }
  ],
  correctLineupOrder: ["EISFELDT", "STEFFENSEN", "INGRID", "SVENDAAGE", "THORMOD"]
};
