export function deriveStageCode(missionNum, salt = "SVOVL") {
  const raw = `${missionNum}:${salt}:VEJLE1944`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return String((Math.abs(h) % 9000) + 1000);
}

// Trin 2 er 100% skjult i DOM'en, indtil Trin 1 er løst og makkerens feltkode er tastet ind.
export function renderStageLockCard(missionNum, stage1Solved, stage2Unlocked, lang) {
  if (!stage1Solved || stage2Unlocked) return "";

  return `<div class="stage-seal-box ready-for-code">
    <div class="seal-header"><span class="seal-tag">TRIN 2 • FELTKODE FRA MAKKER</span></div>
    <p class="seal-copy">${lang === "da"
      ? "Trin 1 er løst. Makkeren har modtaget den 4-cifrede feltkode på sin telefon – indtast den her for at åbne Trin 2."
      : "Stage 1 solved. Your partner received the 4-digit field code on their phone — enter it here to unlock Stage 2."}</p>
    <div class="seal-input-row">
      <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" class="seal-code-input" id="stage2-code-input-${missionNum}" placeholder="0000" autocomplete="off">
      <button type="button" class="btn btn-primary btn-sm" id="btn-unlock-stage2-${missionNum}">${lang === "da" ? "ÅBN TRIN 2" : "OPEN STAGE 2"}</button>
    </div>
  </div>`;
}

export function bindStageLockCard(container, missionNum, stage1Solved, stage2Unlocked, expectedCode, onUnlock, onInvalid) {
  if (!stage1Solved || stage2Unlocked) return;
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
