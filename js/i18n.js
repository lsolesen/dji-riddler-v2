export const uiStrings = {
  da: {
    appTitle: "OPERATION SVOVLKRIDT",
    appSubtitle: "Tirsbæksprængningen, Den Jyske Idrætsskole & Vejle 1943–1945",
    heroEyebrow: "VEJLE • TIRSBÆK • DEN JYSKE IDRÆTSSKOLE • 1943–1945",
    posterTopStartBtn: "Start",
    posterTagline: "Historisk samarbejdsspil for to personer på hver sin telefon",
    posterAboutText: "Et historisk samarbejdsspil for to på hver sin telefon, bygget over modstandsarbejdet i Vejle, ved Tirsbæk og omkring Den Jyske Idrætsskole under besættelsen.",
    posterScanText: "Scan QR-koden på begge telefoner for at gå i gang – I sidder med forskellige oplysninger undervejs, så begges bidrag er nødvendige.",
    posterStartBtn: "START SPILLET",
    showPosterLink: "QR-forside",
    coopRuleTitle: "Sådan spiller I:",
    coopRuleText: "I træder ind i historien på hver jeres telefon som Ebbe Løfting og Erik Hoff Siegumfeldt. Det, den ene ser og ved, er ikke det samme som det, den anden har – kun når I samler trådene i fællesskab, kan I låse næste del op med feltkoden.",
    startBtn: "VÆLG ROLLER & START",
    continueBtn: "FORTSÆT OPERATIONEN",
    choosePerspective: "VÆLG HVEM DU SPILLER SOM",
    playAsLofting: "SPIL SOM EBBE LØFTING",
    playAsSiegumfeldt: "SPIL SOM ERIK SIEGUMFELDT",
    backToStart: "Tilbage til forsiden",
    nextMissionBtn: "GÅ TIL NÆSTE MISSION",
    finishGameBtn: "AFSLUT & VEND TILBAGE",
    playerMenuTitle: "FELTMENU",
    switchRoleHeading: "Skift rolle",
    activeNow: "Aktiv",
    selectRoleBtn: "Skift",
    resetGameBtn: "Nulstil hele operationen",
    hintBtnLabel: "Forseglet London-telegram (nød-hjælp)",
    hintStep1Btn: "Trin 1 • Hint (+2:00)",
    hintStep1SolLockedBtn: "🔒 Trin 1 • Løsning (åbn hint først)",
    hintStep1SolBtn: "Trin 1 • Vis løsning (+3:00 ekstra)",
    hintStep2Btn: "Trin 2 • Hint (+2:00)",
    hintStep2SolLockedBtn: "🔒 Trin 2 • Løsning (åbn hint først)",
    hintStep2SolBtn: "Trin 2 • Vis løsning (+3:00 ekstra)",
    closeBtn: "Luk",
    victoryToast: "Maj 1945: Dannebrog vajer over Den Jyske Idrætsskole, og kammeraterne er samlet i håb og frihed."
  },
  en: {
    appTitle: "OPERATION SULPHUR CHALK",
    appSubtitle: "The Tirsbæk Viaduct Sabotage, Den Jyske Idrætsskole & Vejle 1943–1945",
    heroEyebrow: "VEJLE • TIRSBÆK • DEN JYSKE IDRÆTSSKOLE • 1943–1945",
    posterTopStartBtn: "Start",
    posterTagline: "Historical two-player co-op game on separate phones",
    posterAboutText: "Based on the wartime resistance history of Den Jyske Idrætsskole and Vejle. Playing on your own devices, you talk together throughout the game to connect clues, crack codes, and carry out the Tirsbæk sabotage.",
    posterScanText: "Scan the QR code on both phones to begin — each device holds different clues, so both players' contributions are needed.",
    posterStartBtn: "START OPERATION",
    showPosterLink: "QR Poster",
    coopRuleTitle: "How You Play:",
    coopRuleText: "Two players on separate phones take the roles of Ebbe Løfting and Erik Hoff Siegumfeldt. Both of your contributions are essential: share what you find, talk through each move, and enter the field code to open the next stage.",
    startBtn: "CHOOSE ROLES & START",
    continueBtn: "CONTINUE OPERATION",
    choosePerspective: "CHOOSE WHO YOU PLAY AS",
    playAsLofting: "PLAY AS EBBE LØFTING",
    playAsSiegumfeldt: "PLAY AS ERIK SIEGUMFELDT",
    backToStart: "Back to start",
    nextMissionBtn: "PROCEED TO NEXT MISSION",
    finishGameBtn: "COMPLETE & RETURN",
    playerMenuTitle: "FIELD MENU",
    switchRoleHeading: "Switch role",
    activeNow: "Active",
    selectRoleBtn: "Switch",
    resetGameBtn: "Reset entire operation",
    hintBtnLabel: "Sealed London Telegram (emergency aid)",
    hintStep1Btn: "Stage 1 • Hint (+2:00)",
    hintStep1SolLockedBtn: "🔒 Stage 1 • Solution (open hint first)",
    hintStep1SolBtn: "Stage 1 • Reveal solution (+3:00 extra)",
    hintStep2Btn: "Stage 2 • Hint (+2:00)",
    hintStep2SolLockedBtn: "🔒 Stage 2 • Solution (open hint first)",
    hintStep2SolBtn: "Stage 2 • Reveal solution (+3:00 extra)",
    closeBtn: "Close",
    victoryToast: "May 1945: The Danish flag flies high at Den Jyske Idrætsskole as the comrades stand together in hope."
  }
};

export function getLang() {
  try {
    const st = JSON.parse(localStorage.getItem("svovlkridt_game_state") || "{}");
    return st.lang === "en" ? "en" : "da";
  } catch {
    return "da";
  }
}

export function t(key) {
  const lang = getLang();
  return (uiStrings[lang] && uiStrings[lang][key]) || uiStrings.da[key] || key;
}

export function pick(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  const lang = getLang();
  return obj[lang] !== undefined ? obj[lang] : obj.da;
}

export function matchesCode(input, validAnswers) {
  const clean = (input || "").trim().toUpperCase().replace(/\s+/g, " ");
  return validAnswers.some((ans) => ans.trim().toUpperCase().replace(/\s+/g, " ") === clean);
}
