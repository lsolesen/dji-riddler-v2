export const mission7Data = {
  id: 7,
  banner: "./images/mission-7-liberation.jpg",
  period: { da: "MAJ 1945 • BEFRIELSEN VED DEN JYSKE IDRÆTSSKOLE", en: "MAY 1945 • LIBERATION AT DEN JYSKE IDRÆTSSKOLE" },
  title: { da: "Mission 7: Dannebrog Over Idrætsskolen", en: "Mission 7: The Flag High Over Idrætsskolen" },
  desc: {
    da: "Maj 1945. BBC's frihedsbudskab har lydt gennem æteren, og foran hovedbygningen på Den Jyske Idrætsskole samles kammeraterne ved flagstangen for at hejse Dannebrog i forårssolen.",
    en: "May 1945. The liberation broadcast has sounded across the airwaves, and before the main building of Den Jyske Idrætsskole the comrades gather by the flagpole to hoist the Danish flag in the spring sun."
  },
  hints: {
    da: [
      "Afstem kortbølgemodtagerens meterbånd og rækkefølgen ved flagstangen foran hovedbygningen, og saml til sidst begge led af frihedens segl.",
      "Trin 1: Kortbølge 31,5 m; opstilling fra venstre: 1. Svend Aage Thomsen, 2. Ingrid Thomsen, 3. Willy Steffensen, 4. Willy Eisfeldt. Trin 2: Flaget på 100 % og segl KRONBORG-MAJ."
    ],
    en: [
      "Match the shortwave meter band and the lineup before the main building, then join both halves of the liberation seal.",
      "Stage 1: Shortwave 31.5 m; lineup left-to-right: 1. Svend Aage Thomsen, 2. Ingrid Thomsen, 3. Willy Steffensen, 4. Willy Eisfeldt. Stage 2: Flag at 100% and seal KRONBORG-MAJ."
    ]
  },
  lineup: [
    { id: "STEFFENSEN", name: "Willy Steffensen" },
    { id: "EISFELDT", name: "Willy Eisfeldt" },
    { id: "THOMSEN", name: "Svend Aage Thomsen" },
    { id: "INGRID", name: "Ingrid Thomsen" }
  ],
  correctLineupOrder: ["THOMSEN", "INGRID", "STEFFENSEN", "EISFELDT"],
  targetBbcBand: 31.5,
  sharedSeal: "KRONBORG-MAJ"
};
