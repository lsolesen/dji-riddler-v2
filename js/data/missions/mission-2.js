export const mission2Data = {
  id: 2,
  banner: "./images/mission-2-depot.jpg",
  period: { da: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLITISTATIONEN", en: "AUGUST 1944 • NØRRESKOVEN, DEN JYSKE IDRÆTSSKOLE & POLICE STATION" },
  title: { da: `Mission 2: "Svovlkridt" ved Idrætsskolen & Salatfadet`, en: `Mission 2: "Sulphur Chalk" at Idrætsskolen & The Police Van` },
  desc: {
    da: `400 kg pulverformet trotyl ankommer under dæknavnet "svovlkridt" og gemmes i sandfilteret ved Den Jyske Idrætsskole. Kl. 20 skal 350 kg hentes i politiets "salatfad" på en falsk anmeldelse, mens 50 kg går en anden vej.`,
    en: `400 kg powdered TNT arrives under the cover name "sulphur chalk" and is hidden in the sand filter at Den Jyske Idrætsskole. At 20:00, 350 kg is moved in a police van on a false call, while 50 kg goes elsewhere.`
  },
  hints: {
    da: [
      "Vælg det tørre sandfilter-kammer uden tysk patrulje, og fordel 350 kg til Tirsbæk og 50 kg til Hatting.",
      "Afstem tidspunkt, distrikt og kode (20:00, Distrikt 2, kode 08) med de indviede betjente Mortensen og Rødkjær-Jensen."
    ],
    en: [
      "Pick the dry sand filter chamber clear of German patrols, allocating 350 kg for Tirsbæk and 50 kg for Hatting.",
      "Match time, district and code (20:00, District 2, code 08) to trusted officers Mortensen and Rødkjær-Jensen."
    ]
  },
  filterChambers: [
    { id: "N1", name: { da: "Nordkar (Vandtæt & mørkt)", en: "North Basin (Watertight & dark)" }, status: { da: "Tysk eftersyn kl. 18:15", en: "German check at 18:15" }, dry: true },
    { id: "S1", name: { da: "Sandfilter Syd (Tørt under skovsti)", en: "South Sand Filter (Dry below path)" }, status: { da: "Ingen tysk patrulje efter 17:30", en: "No German patrol after 17:30" }, dry: true },
    { id: "K1", name: { da: "Kælderbrønd Øst (Stigende grundvand)", en: "East Sump (Rising groundwater)" }, status: { da: "Fugtigt / delvist vandfyldt", en: "Damp / partly flooded" }, dry: false }
  ],
  correctChamberId: "S1",
  tirsbaekKg: 350,
  hattingKg: 50,
  policeShifts: [
    { id: "SH1", time: "18:00", district: "1", code: "14", officers: "Jensen & Holm (Ikke indviet)" },
    { id: "SH2", time: "20:00", district: "2", code: "08", officers: "Kaj Mortensen & Rødkjær-Jensen (Indviet)" },
    { id: "SH3", time: "22:00", district: "2", code: "19", officers: "Vagthavende ved kaserne-omstilling" }
  ],
  correctDispatch: { time: "20:00", district: "2", code: "08" }
};
