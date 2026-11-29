export function deriveStageCode(missionNum, salt = "SVOVL") {
  const raw = `${missionNum}:${salt}:VEJLE1944`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return String((Math.abs(h) % 9000) + 1000);
}

export function splitStageCode(fullCode, roleId) {
  const s = String(fullCode).padStart(4, "0");
  if (roleId === "lofting") {
    return `${s.slice(0, 2)}--`;
  }
  return `--${s.slice(2, 4)}`;
}

// Trin 2 er 100% skjult i DOM'en, indtil spillerens egen Trin 1-del er løst OG hele den 4-cifrede feltkode (2 cifre fra Løfting + 2 cifre fra Siegumfeldt) er tastet ind.
export function renderStageLockCard(missionNum, myStage1Solved, stage2Unlocked, fullCode, roleId, lang) {
  if (!myStage1Solved || stage2Unlocked) return "";
  const partial = splitStageCode(fullCode, roleId);
  const isLofting = roleId === "lofting";

  return `<div class="stage-seal-box ready-for-code">
    <div class="seal-header"><span class="seal-tag">${lang === "da" ? "TRIN 2 • SAMLET 4-CIFRET FELTKODE" : "STAGE 2 • COMBINED 4-DIGIT FIELD CODE"}</span></div>
    <div class="half-code-banner">
      <span>${lang === "da"
        ? (isLofting ? "Dine første 2 cifre (sig dem til Siegumfeldt):" : "Dine sidste 2 cifre (sig dem til Løfting):")
        : (isLofting ? "Your first 2 digits (tell Siegumfeldt):" : "Your last 2 digits (tell Løfting):")}</span>
      <span class="half-code-pill">${partial}</span>
    </div>
    <p class="seal-copy">${lang === "da"
      ? "Saml dine 2 cifre med makkerens 2 cifre, og tast alle 4 cifre herunder for at åbne Trin 2 på din telefon."
      : "Combine your 2 digits with your partner's 2 digits, and enter all 4 digits below to unlock Stage 2 on your phone."}</p>
    <div class="seal-input-row">
      <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" class="seal-code-input" id="stage2-code-input-${missionNum}" placeholder="0000" autocomplete="off">
      <button type="button" class="btn btn-primary btn-sm" id="btn-unlock-stage2-${missionNum}">${lang === "da" ? "ÅBN TRIN 2" : "OPEN STAGE 2"}</button>
    </div>
  </div>`;
}

export function bindStageLockCard(container, missionNum, myStage1Solved, stage2Unlocked, expectedCode, onUnlock, onInvalid) {
  if (!myStage1Solved || stage2Unlocked) return;
  const code = expectedCode || deriveStageCode(missionNum);
  const btn = container.querySelector(`#btn-unlock-stage2-${missionNum}`);
  const inp = container.querySelector(`#stage2-code-input-${missionNum}`);
  if (!btn || !inp) return;

  const submit = () => {
    if ((inp.value || "").trim() === code) {
      onUnlock();
    } else {
      inp.value = "";
      if (onInvalid) onInvalid();
    }
  };

  btn.addEventListener("click", submit);
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  });
}
