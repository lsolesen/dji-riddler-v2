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
      "Trin 1: Løfting ser fotografi-opstillingen fra venstre mod højre og guider Siegumfeldt til at sortere: 1. Svend Aage Thomsen, 2. Ingrid Thomsen, 3. Willy Steffensen, 4. Willy Eisfeldt. Siegumfeldt ser BBC-bølgelængden (31.5 m) på modtageren og giver den til Løfting.",
      "Trin 2: Indstil både Løftings og Siegumfeldts flagline-træk på præcis 100 % og vælg frihedsløftet KRONBORG-MAJ for at hejse Dannebrog helt til tops."
    ],
    en: [
      "Stage 1: Løfting sees the photo lineup from left to right and guides Siegumfeldt to sort: 1. Svend Aage Thomsen, 2. Ingrid Thomsen, 3. Willy Steffensen, 4. Willy Eisfeldt. Siegumfeldt reads the BBC wavelength (31.5 m) on the receiver for Løfting.",
      "Stage 2: Set flag hoist to 100% and select the shared liberation seal KRONBORG-MAJ on both phones."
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
