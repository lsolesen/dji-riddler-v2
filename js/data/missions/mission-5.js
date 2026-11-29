export const mission5Data = {
  id: 5,
  banner: "./images/mission-5.jpg",
  period: { da: "SLUTNINGEN AF AUGUST 1944 • SKINNELÆG VED TIRSBAEK", en: "LATE AUGUST 1944 • RAIL LINE NEAR TIRSBAEK" },
  title: { da: "Mission 5: Posttoget i Mørket & Trykladningen", en: "Mission 5: The Mail Train in the Dark & Pressure Charge" },
  desc: {
    da: "Ved skinnerne venter holdet i nattens mørke med en trykladning. Tre tog meldes på linjen – kun ved at koble skiftelister, aksel-frekvens fra skinnerne og tændkassens modstand rammes militærtransporten, mens nat-posttoget går fri.",
    en: "Beside the rails in the dark, the team waits with a pressure charge. Three trains move along the line — only by combining yard notes, rail axle frequency and firing-box resistance is the troop transport hit while the night mail train passes safely."
  },
  hints: {
    da: [
      "Sammenhold klangen og hastigheden på de tre lydspor med banegårdens skifteliste, og afpas derefter trykkontakten mellem de to togs akseltryk.",
      "Trin 1: Posttog = Lydspor X (afsikres), Militærtog = Lydspor Z. Trin 2: Fjedertærskel 18 ton (midt mellem 14 t og 22 t) samt Ohm-trin 3 (45 m fugtig nat-tråd)."
    ],
    en: [
      "Compare pitch and cadence across the three audio tracks against the yard log, then set the pressure switch between the two trains' axle loads.",
      "Stage 1: Mail train = Track X (disarm), Troop train = Track Z. Stage 2: Spring threshold 18 tons (between 14 t and 22 t) and Ohm step 3 (45 m damp wire)."
    ]
  },
  audioTracks: [
    { id: "X", label: { da: "Lydspor X (Kl. 22.18)", en: "Audio Track X (22:18)" }, baseFreq: 210, cadenceMs: 190, heavy: false },
    { id: "Y", label: { da: "Lydspor Y (Kl. 22.41)", en: "Audio Track Y (22:41)" }, baseFreq: 135, cadenceMs: 310, heavy: false },
    { id: "Z", label: { da: "Lydspor Z (Kl. 23.05)", en: "Audio Track Z (23:05)" }, baseFreq: 72, cadenceMs: 470, heavy: true }
  ],
  correctMailTrack: "X",
  correctTroopTrack: "Z",
  correctSpringTons: 18,
  correctOhmStep: "3"
};
