export const mission5Data = {
  id: 5,
  banner: "./images/mission-5.jpg",
  period: { da: "SLUTNINGEN AF AUGUST 1944 • SKINNELÆG VED TIRSBAEK", en: "LATE AUGUST 1944 • RAIL LINE NEAR TIRSBAEK" },
  title: { da: "Mission 5: Posttoget i Mørket & Trykladningen", en: "Mission 5: The Mail Train in the Dark & Pressure Charge" },
  desc: {
    da: "Ved skinnerne venter holdet i nattens mørke med en trykladning. Tre tog meldes på linjen – kun ved at koble skiftelister, aksel-frekvens fra skinnerne og tændkassens modstand rammer I den tunge militærtransport og skåner posttoget.",
    en: "Beside the rails in the dark, the team waits with a pressure charge. Three trains move along the line — only by combining yard notes, rail axle frequency and firing-box resistance will you hit the troop transport and spare the mail train."
  },
  hints: {
    da: [
      "Trin 1: Siegumfeldt afspiller de 3 unavngivne togspor (Spor X er hurtig/lys let post, Spor Y er ranger-lokomotiv, Spor Z er dyb langsom rytme med ~130 slag/min og tung rumlen). Løfting kobler skiftelisten og udpeger Spor Z som militærtransporten og Spor X som posttoget.",
      "Trin 2: For at posttoget ikke udløser trykladningen, skal fjedertrykket sættes over posttogets akseltryk (14 ton) men under militærtogets (22 ton) -> vælg 18 ton og Ohm-trin 3 på tændkassen."
    ],
    en: [
      "Stage 1: Siegumfeldt plays the 3 unnamed audio tracks (Track X is fast light mail, Track Y is shunter engine, Track Z is deep slow cadence with heavy rumble). Løfting matches yard logs, marking Track Z as troop train and Track X as mail train.",
      "Stage 2: Set pressure threshold above mail train axle load (14 t) and below troop locomotive (22 t) -> 18 tons and Ohm step 3."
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
