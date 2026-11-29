export const mission6Data = {
  id: 6,
  banner: "./images/mission-6.jpg",
  period: { da: "SEPTEMBER / OKTOBER 1944 • SKOVRIDERGAARDEN & ØRUM", en: "SEPTEMBER / OCTOBER 1944 • FORESTER\'S HOUSE & ØRUM" },
  title: { da: "Mission 6: To Timer Før Gestapo & \"Sabotørbriller\"", en: "Mission 6: Two Hours Before Gestapo & \"Saboteur Glasses\"" },
  desc: {
    da: "Faith Jørgensen og Willy Schwartz er taget. Regnskaberne bringes til stadsingeniør Bollerup, Marianne varsler ved vinduet, og Siegumfeldt rejser mod Ørum som \"Christoffersen\".",
    en: "Faith Jørgensen and Willy Schwartz have been seized. Ledgers go to city engineer Bollerup, Marianne warns at the window, and Siegumfeldt travels toward Ørum as \"Christoffersen\"."
  },
  hints: {
    da: [
      "Send regnskaberne til stadsingeniør Bollerup, skjul sprængningsskitsen, og gå ud ad vinduet mod Roms Hule.",
      "Dæknavnet er CHRISTOFFERSEN, forklædningen er briller og hat, og målet er Ørum Præstegård."
    ],
    en: [
      "Send ledgers to city engineer Bollerup, hide the blast sketch, and exit the window toward Roms Hule.",
      "The alias is CHRISTOFFERSEN, disguise is glasses and hat, and destination is Ørum Parsonage."
    ]
  },
  officeItems: [
    { id: "I1", label: { da: "Skovdistriktets regnskaber", en: "Forestry district ledgers" }, action: "BOLLERUP" },
    { id: "I2", label: { da: "Munkebjerg-sprængningsskitse (500 kg)", en: "Munkebjerg blast sketch (500 kg)" }, action: "BURN_HIDE" },
    { id: "I3", label: { da: "Almindelig skovfoged-kvittering", en: "Routine forester receipt" }, action: "LEAVE" }
  ],
  escapeWindow: "NORTH_ROMS_HULE"
};
