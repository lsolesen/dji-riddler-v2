export const uiStrings = {
  da: {
    appTitle: "OPERATION SVOVLKRIDT",
    appSubtitle: "Tirsbæksprængningen, Den Jyske Idrætsskole & Vejle 1943–1945",
    posterTagline: "Samarbejdsspil for to spillere på hver sin mobil • Begges bidrag er nødvendige",
    posterScanText: "Scan QR-koden på to mobiler. Spillet kræver to telefoner og tæt samspil – I må koble det, I ser og ved, for ingen af jer kan gennemføre opgaverne alene.",
    posterStartBtn: "START SPILLET",
    showPosterLink: "QR-forside",
    coopRuleTitle: "Sådan spiller I:",
    coopRuleText: "I spiller to sammen på hver sin telefon som Ebbe Løfting og Erik Hoff Siegumfeldt. Begges bidrag er nødvendige: del jeres oplysninger, tal sammen undervejs, og åbn næste del af missionen med feltkoden, når første del er klaret.",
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
    hintStep1Btn: "Bryd 1. segl (retning)",
    hintStep2Btn: "Bryd 2. segl (konkret metode)",
    closeBtn: "Luk",
    victoryToast: "Maj 1945: Dannebrog vajer over Den Jyske Idrætsskole, og kammeraterne er samlet i håb og frihed."
  },
  en: {
    appTitle: "OPERATION SULPHUR CHALK",
    appSubtitle: "The Tirsbæk Viaduct Sabotage, Den Jyske Idrætsskole & Vejle 1943–1945",
    posterTagline: "Two-player co-op game on separate phones • Both players' input is essential",
    posterScanText: "Scan the QR code on two phones. The game requires two devices and close coordination — combine what each of you sees and knows, as neither player can solve it alone.",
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
    hintStep1Btn: "Break 1st seal (direction)",
    hintStep2Btn: "Break 2nd seal (concrete method)",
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
