import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission6(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(6, "OERUM_COVER");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m6_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    folderActions: {},
    escapeOrder: ["E_RAVINE", "E_WIN", "E_HEDGE"],
    myS1Solved: false,
    stage2Unlocked: false,
    aliasInput: "",
    stampInput: "",
    glassesPick: "DARK_SUN",
    destInput: "",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission6(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • DOKUMENT-TRIAGE & FLUGTRÆKKEFØLGE FRA SKOVRIDERGAARDEN" : "STAGE 1 • DOCUMENT TRIAGE & ESCAPE SEQUENCE"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVRIDERGAARDENS SKJULTE STI (LÆS OP FOR SIEGUMFELDT)" : "FORESTER HOUSE ESCAPE ROUTE (READ TO SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Hoveddøren mod Nørremarksvej overvåges allerede. Flugten SKAL gå i denne rækkefølge:" : "Front gate is watched. Escape MUST follow this exact order:"}</li>
            <li><strong>1.</strong> Ud ad Nordvinduet fra stuen &rarr; <strong>2.</strong> Langs bøgehækken i skyggen &rarr; <strong>3.</strong> Ned i kløften i Roms Hule.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): På mapperne står kun farvekoder. Spørg Siegumfeldt hvilket omslag stadsingeniør Bollerup bad om bud med, hvilket der indeholder sprængskitsen, og hvilket der skal blive liggende som dække!"
          : "Your task (Løfting): Ask Siegumfeldt which folder Bollerup requested by courier, which holds the blast sketch to burn, and which stays on the desk as cover!"}</p>

        <div class="choice-stack">
          ${missionData.folders.map((f) => {
            const cur = state.folderActions[f.id] || "";
            return `<div class="doc-row-card">
              <strong>${pick(f.name)}</strong>
              <div class="doc-btn-group">
                <button type="button" class="btn btn-sm ${cur === "BOLLERUP" ? "btn-primary" : "btn-muted"}" data-fld="${f.id}" data-act="BOLLERUP">${lang === "da" ? "Send til Bollerup" : "To Bollerup"}</button>
                <button type="button" class="btn btn-sm ${cur === "BURN" ? "btn-primary" : "btn-muted"}" data-fld="${f.id}" data-act="BURN">${lang === "da" ? "Brænd i kakkelovn" : "Burn in stove"}</button>
                <button type="button" class="btn btn-sm ${cur === "DESK" ? "btn-primary" : "btn-muted"}" data-fld="${f.id}" data-act="DESK">${lang === "da" ? "Lad ligge fremme" : "Leave on desk"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m6-loft-s1" class="btn btn-primary">${lang === "da" ? "SIKR KONTORET" : "SECURE OFFICE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "KURÉR-BESKED FRA BOLLERUP & ARKIVNØGLE (DEL MED LØFTING)" : "COURIER NOTE FROM BOLLERUP (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li><strong>Grønt omslag (Mappe A):</strong> Skovdistriktets regnskaber – sendes straks til stadsingeniør Bollerup!</li>
            <li><strong>Rødt indlæg (Mappe B):</strong> Munkebjerg-skitsen (500 kg) – brændes i kakkelovnen!</li>
            <li><strong>Gråt hæfte (Mappe C):</strong> Uskyldigt brændesalg – skal ligge fremme på skrivebordet, så kontoret ser normalt ud.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): Mariannes advarsel giver jer kun minutter! Spørg Løfting om den præcise rækkefølge gennem haven mod Roms Hule, og sortér flugttrinnene 1–3."
          : "Your task (Siegumfeldt): Marianne's warning leaves minutes! Ask Løfting for the exact sequence through the garden toward Roms Hule and sort steps 1–3."}</p>

        <div class="sortable-list">
          ${state.escapeOrder.map((eid, idx) => {
            const stp = missionData.escapeSteps.find((x) => x.id === eid);
            return `<div class="sortable-row">
              <span class="sortable-rank">${idx + 1}</span>
              <span class="sortable-label"><strong>${pick(stp.label)}</strong></span>
              <div class="sortable-arrows">
                <button type="button" class="arrow-btn" data-move-esc="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>&#9650;</button>
                <button type="button" class="arrow-btn" data-move-esc="${idx}" data-dir="1" ${idx === state.escapeOrder.length - 1 ? "disabled" : ""}>&#9660;</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m6-sieg-s1" class="btn btn-primary">${lang === "da" ? "SPRING UD AD VINDUET" : "SLIP OUT WINDOW"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "To timer før Gestapo sparker døren op, er regnskaberne hos Bollerup og sporet slettet i Roms Hule! Udveksl feltkode-cifre."
        : "Two hours before Gestapo arrives, ledgers are safe with Bollerup and you vanish into Roms Hule! Exchange digits."}</p>`}
    </div>

    ${renderStageLockCard(6, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • FALSKE PAPIRER I HORSENS & 'SABOTØRBRILLER'" : "STAGE 2 • FORGED PAPERS IN HORSENS & 'SABOTEUR GLASSES'"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "KONTAKTBREV TIL PASTOR SCHOUSBO (DEL MED SIEGUMFELDT)" : "LETTER TO PASTOR SCHOUSBO (SHARE WITH SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Modtager-kvarter: Ørum Præstegård (bynavn: ØRUM)." : "Safe house: Ørum Parsonage (town: ØRUM)."}</li>
            <li>${lang === "da" ? "Aftalt dæknavn på legitimationskortet: CHRISTOFFERSEN." : "Agreed alias on ID card: CHRISTOFFERSEN."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Giv dæknavn og målby til Siegumfeldt, og spørg ham om optikerens forklædning i Horsens samt den stempelkode, trykkeren satte på kortet!"
          : "Give alias and destination town to Siegumfeldt, and ask him for the Horsens optician disguise and the printer's stamp code!"}</p>

        <div class="dispatch-controls">
          <input type="text" id="m6-loft-stamp" class="code-input" value="${state.stampInput}" placeholder="${lang === "da" ? "Stempelkode (f.eks. A-12)" : "Stamp code (e.g. A-12)"}">
          <select id="m6-loft-glass" class="room-select">
            <option value="DARK_SUN" ${state.glassesPick === "DARK_SUN" ? "selected" : ""}>${lang === "da" ? "Mørke solbriller & kasket" : "Dark sunglasses & cap"}</option>
            <option value="PLAIN_HAT" ${state.glassesPick === "PLAIN_HAT" ? "selected" : ""}>${lang === "da" ? "Briller m. vinduesglas & blød hat" : "Window-glass spectacles & soft hat"}</option>
            <option value="MONOCLE" ${state.glassesPick === "MONOCLE" ? "selected" : ""}>${lang === "da" ? "Stålstel uden hat" : "Steel frames, no hat"}</option>
          </select>
          <button type="button" id="btn-m6-s2-loft" class="btn btn-primary">${lang === "da" ? "NOTÉR DÆKPROFIL" : "LOG COVER PROFILE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "HORSENS OPTIKER & TRYKKER-KVITTERING (DEL MED LØFTING)" : "HORSENS OPTICIAN & PRINTER SLIP (SHARE WITH LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Forklædning udleveret: 'Sabotørbriller' med almindeligt vinduesglas samt blød hat." : "Disguise issued: 'Saboteur glasses' with plain window glass plus a soft hat."}</li>
            <li>${lang === "da" ? "Falsk kommune-stempelkode på kortet: H-47." : "Forged municipal stamp code on card: H-47."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Fortæl Løfting om stempelkoden og brillerne, og spørg ham hvilket dæknavn og hvilken præstegårds-by du skal skrive på legitimationskortet!"
          : "Tell Løfting the stamp code and disguise, and ask him what alias and parsonage town go on your ID card!"}</p>

        <div class="dispatch-controls">
          <input type="text" id="m6-sieg-alias" class="code-input" value="${state.aliasInput}" placeholder="${lang === "da" ? "Dæknavn..." : "Alias..."}">
          <input type="text" id="m6-sieg-dest" class="code-input" value="${state.destInput}" placeholder="${lang === "da" ? "Målby..." : "Destination town..."}">
          <button type="button" id="btn-m6-s2-sieg" class="btn btn-primary">${lang === "da" ? "UNDERSKRIV DÆKKORT" : "SIGN COVER CARD"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Med stempel H-47, vinduesglas-briller og blød hat stiger 'Christoffersen' på toget mod Ørum Præstegård!"
        : "With stamp H-47, window-glass spectacles and soft hat, 'Christoffersen' boards the train for Ørum Parsonage!"}</p>`}
    </div>` : ""}
  </div>`;

  container.querySelectorAll("[data-fld]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.folderActions[btn.getAttribute("data-fld")] = btn.getAttribute("data-act");
      save();
    });
  });

  const loftS1 = container.querySelector("#btn-m6-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const ok = missionData.folders.every((f) => state.folderActions[f.id] === f.correct);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert fordeling af mapperne – spørg Siegumfeldt hvad farvekoderne dækker over!"
          : "Wrong folder triage — ask Siegumfeldt what the color covers mean!");
      }
    });
  }

  container.querySelectorAll("[data-move-esc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-move-esc"));
      const dir = Number(btn.getAttribute("data-dir"));
      const target = idx + dir;
      if (target >= 0 && target < state.escapeOrder.length) {
        const copy = [...state.escapeOrder];
        const tmp = copy[idx];
        copy[idx] = copy[target];
        copy[target] = tmp;
        state.escapeOrder = copy;
        save();
      }
    });
  });

  const siegS1 = container.querySelector("#btn-m6-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const ok = missionData.correctEscapeOrder.every((id, i) => state.escapeOrder[i] === id);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert flugtrækkefølge ud af Skovridergården – spørg Løfting!"
          : "Wrong escape sequence from the forester's house — ask Løfting!");
      }
    });
  }

  bindStageLockCard(container, 6, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode." : "Wrong 4-digit field code.");
  });

  const loftS2 = container.querySelector("#btn-m6-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      const stmp = (container.querySelector("#m6-loft-stamp").value || "").trim();
      const gl = container.querySelector("#m6-loft-glass").value;
      state.stampInput = stmp;
      state.glassesPick = gl;
      if (matchesCode(stmp, ["H-47", "H47"]) && gl === missionData.coverId.glasses) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Tjek stempelkode og brille-type hos Siegumfeldt!"
          : "Verify stamp code and spectacles type with Siegumfeldt!");
      }
    });
  }

  const siegS2 = container.querySelector("#btn-m6-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      const al = (container.querySelector("#m6-sieg-alias").value || "").trim();
      const ds = (container.querySelector("#m6-sieg-dest").value || "").trim();
      state.aliasInput = al;
      state.destInput = ds;
      if (
        matchesCode(al, ["CHRISTOFFERSEN"]) &&
        matchesCode(ds, ["ØRUM", "OERUM", "ØRUM PRÆSTEGÅRD", "ØRUM PRÆSTEGAARD"])
      ) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert dæknavn eller målby – få oplysningerne fra Løftings kontaktbrev!"
          : "Wrong alias or destination — get them from Løfting's contact letter!");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
