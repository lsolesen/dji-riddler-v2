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
    da: `400 kg pulverformet trotyl ankommer med toget fra København som 'svovlkridt'. Efter aftale med forstander Svend Aage Thomsen skal sagerne gemmes sikkert omkring sandfilteret ved Nørreskoven, inden modstandsorienterede betjente henter lasten med politiets salatfad.`,
    en: `400 kg powdered TNT arrives by rail as "sulphur chalk". By arrangement with Principal Svend Aage Thomsen, the sand filter by Nørreskoven is drained so the crates can be lowered directly into the basins during a single unwatched window before the police van arrives at 20:00.`
  },
  hints: {
    da: [
      "Trin 1 • Hint: Kobl rørtyperne i brønden med forstanderens rørtegning for at tørlægge kamrene med hovedhåndtaget, og krydstjek derefter banefragtbrevets vægte med kassernes indhold.",
      "Trin 1 • Løsning: Venstre hjul = Lodret (120°), Midterste hjul = Skråt (60°), Højre hjul = Vandret (0°) -> Træk i håndtaget. Træk VN-41 + VN-58 i Syd-filteret, VN-63 i Øst-brønden, og kridtkassen VN-19 ind i Skuret. Tid: Kl. 19:30 + VN-19 på kvitteringen.",
      "Trin 2 • Hint: Afgør hvem der ringer ind, hvor vognen venter, hvordan vagtchefen holdes optaget og tysk medhør afbrydes, samt hvilket tre-trins lygtesignal der passer.",
      "Trin 2 • Løsning: Rød snor B2 -> L18, Grøn snor P4 -> L11, Sort prop i Kreds T9; Journalnummer 308 og lygtesignal: Kort grøn -> Mørklagt pause -> Dobbelt hvid."
    ],
    en: [
      "Stage 1 • Hint: Match the pipe types in the pit with the blueprint to drain the basins using the main lever, then cross-check waybill weights against crate contents.",
      "Stage 1 • Solution: Left wheel = Vertical (120°), Middle wheel = Angled (60°), Right wheel = Horizontal (0°) -> Pull lever. Drag VN-41 + VN-58 into South Filter, VN-63 into East Well, and chalk crate VN-19 into the Shed. Time: 19:30 + VN-19 on receipt.",
      "Stage 2 • Hint: Determine who calls in, where the van waits, how to keep the duty chief busy and block German tapping, and match the 3-step flash signal.",
      "Stage 2 • Solution: Red cord B2 -> L18, Green cord P4 -> L11, Black plug in Relay T9; Journal number 308 and flash sequence: Short green -> Dark pause -> Double white."
    ]
  },
  schoolSchedule: [
    {
      time: "17:00",
      schoolIndoor: false,
      markerX: 254,
      markerY: 128,
      tag: { da: "Svømmehold ved bassinet", en: "Swimmers at pool" },
      note: {
        da: "Skolens dagsprogram: Svømmeundervisning ved friluftsbassinet, og pedellen arbejder ved materialeskuret.",
        en: "School schedule: Swimming lessons at the outdoor pool and caretaker working by the shed."
      }
    },
    {
      time: "17:30",
      schoolIndoor: true,
      markerX: 111,
      markerY: 68,
      tag: { da: "Aftensmad i spisesalen", en: "Supper in dining hall" },
      note: {
        da: "Skolens dagsprogram: Alle elever og lærere spiser til aften inde i Hovedbygningen.",
        en: "School schedule: All students and staff are at supper inside the Main Building."
      }
    },
    {
      time: "18:00",
      schoolIndoor: false,
      markerX: 325,
      markerY: 190,
      tag: { da: "Køkkenvogn ved skuret", en: "Kitchen wagon at shed" },
      note: {
        da: "Skolens dagsprogram: Leverancevogn læsser varer af ved indkørslen forbi materialeskuret.",
        en: "School schedule: Delivery wagon unloads supplies along the lane past the tool shed."
      }
    },
    {
      time: "18:30",
      schoolIndoor: true,
      markerX: 111,
      markerY: 68,
      tag: { da: "Sangtime i salen", en: "Singing hour indoors" },
      note: {
        da: "Skolens dagsprogram: Fællessang i Hovedbygningen – pladsen omkring bassin og skur er tom fra skolens side.",
        en: "School schedule: Choir hour inside the Main Building — pool and shed grounds are empty of school staff."
      }
    },
    {
      time: "19:00",
      schoolIndoor: false,
      markerX: 295,
      markerY: 162,
      tag: { da: "Boldspil på plænen", en: "Ballgames on lawn" },
      note: {
        da: "Skolens dagsprogram: Aftenboldspil på plænen mellem svømmebassinet og skovbrynet.",
        en: "School schedule: Evening ballgames on the lawn between the pool and the woods."
      }
    },
    {
      time: "19:30",
      schoolIndoor: true,
      markerX: 111,
      markerY: 68,
      tag: { da: "Foredrag i Hovedbygningen", en: "Lecture in Main Building" },
      note: {
        da: "Skolens dagsprogram: Forstander Thomsen holder aftenforedrag i salen – alle døre mod parken er lukkede.",
        en: "School schedule: Principal Thomsen holds evening lecture in the hall — all doors facing the grounds are shut."
      }
    },
    {
      time: "20:00",
      schoolIndoor: false,
      markerX: 325,
      markerY: 190,
      tag: { da: "Aftenrunde ved skuret", en: "Caretaker lockup" },
      note: {
        da: "Skolens dagsprogram: Pedellen låser materialeskuret af for natten, mens udrykningen fra byen ventes.",
        en: "School schedule: Caretaker locks up the shed for the night as the town pickup approaches."
      }
    }
  ],
  forestPatrolNotes: [
    {
      da: "Kl. 17:25–17:45: Tysk fodpatrulje fra kasernen går fast runde ad Nørreskovstien klos op ad sandfilterets dæksler.",
      en: "17:25–17:45: German foot patrol from the barracks marches along Nørreskovstien right past the filter hatches."
    },
    {
      da: "Kl. 18:25–18:45: Tysk ordonnans- og hundepatrulje standser ved skovbrynet med frit udsyn over brøndene.",
      en: "18:25–18:45: German dog patrol halts at the forest edge with a direct view of the filter basins."
    },
    {
      da: "Kl. 19:15–19:50: Vagtposten trækker ned mod fjorden – skovstien langs hegnet ligger uden tyske poster.",
      en: "19:15–19:50: Patrol shifts down toward the fjord — the forest path along the fence is clear of German sentries."
    }
  ],
  waybillEntries: [
    { id: "VN-19", kg: 150, declared: { da: "150 kg netto • Deklareret: Kemisk svovlkridt", en: "150 kg net • Declared: Chemical sulphur chalk" } },
    { id: "VN-41", kg: 200, declared: { da: "200 kg netto • Deklareret: Kemisk svovlkridt", en: "200 kg net • Declared: Chemical sulphur chalk" } },
    { id: "VN-58", kg: 150, declared: { da: "150 kg netto • Deklareret: Kemisk svovlkridt", en: "150 kg net • Declared: Chemical sulphur chalk" } },
    { id: "VN-63", kg: 50, declared: { da: "50 kg netto • Deklareret: Kemisk svovlkridt", en: "50 kg net • Declared: Chemical sulphur chalk" } }
  ],
  valvesInfo: [
    {
      key: "LEFT",
      clue: {
        da: "Svært støbejernsrør langs loftet mod Hovedbygningen",
        en: "Heavy cast-iron pipe along ceiling toward Main Building"
      }
    },
    {
      key: "MID",
      clue: {
        da: "Kort kobberstuds ind gennem Syd-filterets mur",
        en: "Short copper feed through South Filter wall"
      }
    },
    {
      key: "RIGHT",
      clue: {
        da: "Lavt glaseret lerrør i gulvet med fald mod bækken",
        en: "Low glazed clay pipe in floor sloping toward creek"
      }
    }
  ],
  correctWindowTime: "19:30",
  correctCoverCrate: "VN-19",
  // Angles: "DEG120" = Lodret (Fuldt omløb), "DEG60" = Skråt (Tværspærret), "DEG0" = Vandret (Bunddræn)
  correctValves: { LEFT: "DEG120", MID: "DEG60", RIGHT: "DEG0" },
  crates: [
    {
      id: "VN-41",
      inspect: {
        da: "Træramme uden vægtmærke • Gulligt, krystallinsk pulver i lærredssæk",
        en: "Unweighed crate • Yellowish crystalline powder in canvas sack"
      },
      shortTag: { da: "Gulligt pulver", en: "Yellow powder" },
      target: "SOUTH"
    },
    {
      id: "VN-19",
      inspect: {
        da: "Træramme uden vægtmærke • Revne ved sømmet viser hvidt, lugtfrit tavlekridt",
        en: "Unweighed crate • Split seam reveals harmless white chalk"
      },
      shortTag: { da: "Hvidt kridt", en: "White chalk" },
      target: "SHED"
    },
    {
      id: "VN-58",
      inspect: {
        da: "Træramme uden vægtmærke • Gulligt, krystallinsk pulver i lærredssæk",
        en: "Unweighed crate • Yellowish crystalline powder in canvas sack"
      },
      shortTag: { da: "Gulligt pulver", en: "Yellow powder" },
      target: "SOUTH"
    },
    {
      id: "VN-63",
      inspect: {
        da: "Træramme uden vægtmærke • Gulligt, krystallinsk pulver i lærredssæk",
        en: "Unweighed crate • Yellowish crystalline powder in canvas sack"
      },
      shortTag: { da: "Gulligt pulver", en: "Yellow powder" },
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
