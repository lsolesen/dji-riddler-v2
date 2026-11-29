export const mission4Data = {
  id: 4,
  banner: "./images/mission-4.jpg",
  period: { da: "AUGUST 1944 • HATTING, KORNING KIRKEGÅRD & TIRSBAEK SKOV", en: "AUGUST 1944 • HATTING, KORNING CHURCHYARD & TIRSBAEK WOODS" },
  title: { da: `Mission 4: "Pølsepind", Kirkegården & Flugten i Mørket`, en: `Mission 4: "Pølsepind", The Churchyard & Escape in the Dark` },
  desc: {
    da: `Ved Hatting skal "Bøgh" give stikordet "pølsepind", men tyske øvelser og visitering truer. Samtidig må Siegumfeldt og unge Otto efter tændingen ved Tirsbæk finde op i mørket uden at tænde lygten eller løbe ned i lavningen mod den osende lunte.`,
    en: `At Hatting, "Bøgh" should give the password "pølsepind", but German exercises and searches threaten the group. Meanwhile, after lighting the fuse at Tirsbæk, Siegumfeldt and young Otto must climb in the dark without switching on a flashlight or running downhill into the hollow with the smoking fuse.`
  },
  hints: {
    da: [
      "Aflys Hatting og gem de 50 kg bag en gravsten ved Korning Kirkegård før Tirsbæk-braget kl. 00.30.",
      "Undgå lavningen med den osende lunte, tænd ikke lygten, og stig op ad skrænten mod Assendrupvejen."
    ],
    en: [
      "Abort Hatting and hide the 50 kg behind a gravestone at Korning Churchyard before the 00:30 Tirsbæk blast.",
      "Avoid the hollow with the smoking fuse, do not switch on the lamp, and climb the slope toward Assendrupvej."
    ]
  },
  hattingDecisions: [
    { id: "H_ABORT", label: { da: "Aflys sprængning ved Hatting pga. tysk øvelse", en: "Abort Hatting blast due to German drill" }, valid: true },
    { id: "H_HIDE_KORNING", label: { da: "Skjul 50 kg bag gravsten ved Korning Kirkegård", en: "Hide 50 kg behind gravestone at Korning Churchyard" }, valid: true },
    { id: "H_STAY_ROAD", label: { da: "Bliv stående på landevejen tæt på dæmningen", en: "Stay on the highway close to the embankment" }, valid: false }
  ],
  darkNodes: [
    { id: "START", x: 110, y: 310, label: { da: "Nordmunding", en: "North Mouth" }, terrain: { da: "Græs ved røret", en: "Grass by pipe" }, safe: true },
    { id: "HOLLOW", x: 245, y: 395, label: { da: "Lavning (nedad)", en: "Hollow (downhill)" }, terrain: { da: "Brombær & osende lunte!", en: "Brambles & smoking fuse!" }, safe: false },
    { id: "SLOPE", x: 255, y: 205, label: { da: "Skrænten (opad)", en: "Slope (uphill)" }, terrain: { da: "Skovbund opad", en: "Woodland climbing" }, safe: true },
    { id: "WOODPATH", x: 430, y: 155, label: { da: "Høj skovsti", en: "Upper forest path" }, terrain: { da: "Skærver falder ned", en: "Stone debris falling" }, safe: true },
    { id: "GOAL", x: 590, y: 95, label: { da: "Assendrupvejen", en: "Assendrupvej" }, terrain: { da: "Sikker flugtvej", en: "Safe escape road" }, safe: true, goal: true }
  ]
};
