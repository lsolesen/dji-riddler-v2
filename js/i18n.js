export const uiStrings = {
  da: {
    appTitle: "OPERATION SVOVLKRIDT",
    appSubtitle: "Tirsbæksprængningen, Den Jyske Idrætsskole & Vejle 1943–1945",
    posterTagline: "Asymmetrisk 2-spiller co-op på egne mobiler • 50/50 rollebalance",
    posterScanText: "Åbn eller scan på to mobiler. Kig aldrig på makkerens skærm – Løfting og Siegumfeldt har hver sin halvdel af dataene, og Trin 2 åbnes først, når Trin 1 er løst.",
    posterStartBtn: "START SPILLET",
    showPosterLink: "QR-forside",
    coopRuleTitle: "Feltregel:",
    coopRuleText: "To spillere på hver sin telefon. Løfting og Siegumfeldt ser forskellige oplysninger og styrer forskellige dele af hver gåde – tal sammen og byg løsningen i fællesskab. Trin 2 er 100 % skjult, indtil Trin 1 er løst og feltkoden er tastet ind.",
    startBtn: "VÆLG ROLLER & START",
    continueBtn: "FORTSÆT OPERATIONEN",
    choosePerspective: "VÆLG DIN ROLLE",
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
    hintStep1Btn: "Bryd 1. segl (retning)",
    hintStep2Btn: "Bryd 2. segl (konkret metode)",
    closeBtn: "Luk",
    victoryToast: "Maj 1945: Dannebrog vajer over Den Jyske Idrætsskole, og kammeraterne er samlet i lyset."
  },
  en: {
    appTitle: "OPERATION SULPHUR CHALK",
    appSubtitle: "The Tirsbæk Viaduct Sabotage, Den Jyske Idrætsskole & Vejle 1943–1945",
    posterTagline: "Asymmetric 2-player co-op on separate phones • 50/50 role balance",
    posterScanText: "Open or scan on two phones. Never peek at your partner's screen — Løfting and Siegumfeldt each hold half the facts, and Stage 2 unlocks only after Stage 1 is solved.",
    posterStartBtn: "START OPERATION",
    showPosterLink: "QR Poster",
    coopRuleTitle: "Field Rule:",
    coopRuleText: "Two players on separate phones. Løfting and Siegumfeldt see different information and control distinct parts of each puzzle — talk through every step together. Stage 2 stays 100 % hidden until Stage 1 is solved and the field code is entered.",
    startBtn: "CHOOSE ROLES & START",
    continueBtn: "CONTINUE OPERATION",
    choosePerspective: "CHOOSE YOUR ROLE",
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
    hintStep1Btn: "Break 1st seal (direction)",
    hintStep2Btn: "Break 2nd seal (concrete method)",
    closeBtn: "Close",
    victoryToast: "May 1945: The Danish flag flies high at Den Jyske Idrætsskole as the comrades stand together."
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
