export const mission2Data = {
  id: 2,
  banner: "./images/mission-2-depot.jpg",
  period: {
    da: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLITISTATIONEN",
    en: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLICE STATION"
  },
  title: {
    da: `Mission 2: "Svovlkridt" ved Idrætsskolen & Salatfadet`,
    en: `Mission 2: "Sulphur Chalk" at Idrætsskolen & The Police Van`
  },
  desc: {
    da: `400 kg trotyl ankommer pr. bane som "svovlkridt" og sænkes ned i rensningsanlægget ved Den Jyske Idrætsskole, når stierne ligger øde. Kl. 20.00 kobles et falsk opkald gennem politistationens omstillingsbord, så de indviede betjente henter de 350 kg i salatfadet.`,
    en: `400 kg TNT arrives by rail as "sulphur chalk" and is lowered into the treatment basins at Den Jyske Idrætsskole when the paths fall quiet. At 20:00 a bogus call is patched through the police switchboard so trusted officers can collect the 350 kg in the police van.`
  },
  hints: {
    da: [
      "Trin 1: Undersøg tidsrytmen på kortet over Idrætsskolen samt rørdiagrammet for sluserne A, B og C, mens kasserne ved dækslet fordeles mellem Syd-filteret, Øst-brønden og skurets dæk-kvittering.",
      "Trin 1 løsning: Kl. 19:30 og kridtkasse VN-19; Sluse A = ÅBEN, Sluse B = SPÆRRET, Sluse C = DRÆN; VN-41 + VN-58 i Syd-filter (350 kg), VN-63 i Øst-brønd (50 kg). Trin 2 løsning: Rød snor B2 -> Lokal 18, Grøn snor P4 -> Lokal 11, Sort prop -> Kreds T9; Journal 308 og blink: Kort grøn -> Mørklagt pause -> Dobbelt hvid."
    ],
    en: [
      "Stage 1: Check the campus timetable map and the pipe diagram for valves A, B and C while sorting the railway crates between South Filter, East Well and the shed cover receipt.",
      "Stage 1 solution: 19:30 and chalk crate VN-19; Valve A = OPEN, Valve B = SHUT, Valve C = DRAIN; VN-41 + VN-58 in South Filter (350 kg), VN-63 in East Well (50 kg). Stage 2 solution: Red cord B2 -> Ext 18, Green cord P4 -> Ext 11, Black plug -> Circuit T9; Journal 308 and flash: Short green -> Dark pause -> Double white."
    ]
  },
  campusSchedule: [
    {
      time: "17:00",
      clear: false,
      markerX: 255,
      markerY: 135,
      tag: { da: "Svømmebassin & skur", en: "Pool & shed" },
      note: {
        da: "Idrætselever træner ved svømmebassinet, og havemanden henter redskaber ved skuret.",
        en: "Students train by the pool and the caretaker fetches tools by the shed."
      }
    },
    {
      time: "17:30",
      clear: false,
      markerX: 430,
      markerY: 215,
      tag: { da: "Tysk fodpatrulje", en: "German foot patrol" },
      note: {
        da: "Tysk vagtpatrulje fra kasernen går runde langs Nørreskovstien lige forbi sandfilteret.",
        en: "German patrol from the barracks marches along Nørreskovstien right past the filter."
      }
    },
    {
      time: "18:00",
      clear: false,
      markerX: 345,
      markerY: 195,
      tag: { da: "Varevogn ved skur", en: "Delivery by shed" },
      note: {
        da: "Køkkenets leverancevogn holder parkeret ved indkørslen til materialeskuret.",
        en: "Kitchen delivery wagon is parked by the tool-shed lane."
      }
    },
    {
      time: "18:30",
      clear: false,
      markerX: 455,
      markerY: 165,
      tag: { da: "Tysk cykelpatrulje", en: "German bike patrol" },
      note: {
        da: "To tyske ordonnanser gør holdt ved skovbrynet med frit udsyn til dækslerne.",
        en: "Two German dispatch riders halt at the forest edge overlooking the hatches."
      }
    },
    {
      time: "19:00",
      clear: false,
      markerX: 390,
      markerY: 235,
      tag: { da: "Aftentur på stien", en: "Evening walkers" },
      note: {
        da: "En gruppe højskoleelever går aftentur langs skovstien mod fjorden.",
        en: "A group of students takes an evening walk along the forest path."
      }
    },
    {
      time: "19:30",
      clear: true,
      markerX: 120,
      markerY: 82,
      tag: { da: "Alle i foredragssalen", en: "All in lecture hall" },
      note: {
        da: "Aftensamling i Hovedbygningen – både skovstien, skuret og sandfilteret ligger fuldstændig øde.",
        en: "Evening assembly inside the Main Building — forest path, shed and sand filter lie completely deserted."
      }
    },
    {
      time: "20:00",
      clear: false,
      markerX: 485,
      markerY: 250,
      tag: { da: "Udrykningstidspunkt", en: "Van pickup hour" },
      note: {
        da: "Kl. 20.00 ruller politivognen frem – sækkenes fordeling i kamrene skal være afsluttet inden da.",
        en: "At 20:00 the police van arrives — crate stowing inside the basins must be finished beforehand."
      }
    }
  ],
  correctWindowTime: "19:30",
  correctCoverCrate: "VN-19",
  correctValves: { A: "OPEN", B: "SHUT", C: "DRAIN" },
  crates: [
    {
      id: "VN-41",
      kg: 200,
      inspect: {
        da: "200 kg • Gulligt, krystallinsk trotylpulver i tætte lærredssække",
        en: "200 kg • Yellowish crystalline TNT powder in heavy canvas sacks"
      },
      target: "SOUTH"
    },
    {
      id: "VN-19",
      kg: 100,
      inspect: {
        da: "100 kg • Revne i brættet viser hvidt, ufarligt gødnings- og tavlekridt",
        en: "100 kg • Split slat reveals harmless white agricultural chalk"
      },
      target: "SHED"
    },
    {
      id: "VN-58",
      kg: 150,
      inspect: {
        da: "150 kg • Gulligt, krystallinsk trotylpulver med engelsk pakkeseddel",
        en: "150 kg • Yellowish crystalline TNT powder with SOE packing slip"
      },
      target: "SOUTH"
    },
    {
      id: "VN-63",
      kg: 50,
      inspect: {
        da: "50 kg • Gulligt trotylpulver pakket i to håndterbare cykelsække",
        en: "50 kg • Yellowish TNT powder packed in two compact pannier sacks"
      },
      target: "EAST"
    }
  ],
  switchboardSpec: {
    redFrom: "B2",
    redTo: "L18",
    greenFrom: "P4",
    greenTo: "L11",
    blackBlock: "T9",
    journalNo: "308"
  },
  expectedSignalSeq: ["GREEN", "DARK", "WHITE2"]
};
