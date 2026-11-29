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
        <strong>${lang === "da" ? "TRIN 1 • KONTORETS MAPPER & FLUGTVEJEN MOD ROMS HULE" : "STAGE 1 • OFFICE FOLDERS & ESCAPE TOWARD ROMS HULE"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "GRUNDPLAN • SKOVRIDERGAARDENS HAVE & SKOVBRYN" : "GROUNDS PLAN • FORESTER'S GARDEN & WOODS"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Indkørslen mod Nørremarksvej og gårdspladsen ligger uden dækning." : "Front drive toward Nørremarksvej and courtyard lack cover."}</li>
            <li>${lang === "da" ? "Dækket linje ud af huset: Fra stuens nordvindue, langs skyggesiden af bøgehækken og ned i kløften i Roms Hule." : "Covered route from the house: Out the living-room north window, along the shaded beech hedge, and down into Roms Hule ravine."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Ryd kontoret før razziaen: afgør hvilken af de farvekodede mapper der sendes til Bollerup, hvilken der brændes, og hvilken der bliver liggende på skrivebordet."
          : "Clear the office before the raid: assign each color-coded folder to Bollerup's courier, the stove, or the desk."}</p>

        <div class="choice-stack">
          ${missionData.folders.map((f) => {
            const cur = state.folderActions[f.id] || "";
            return `<div class="doc-row-card">
              <strong>${pick(f.name)}</strong>
              <div class="doc-btn-group">
                <button type="button" class="btn btn-sm ${cur === "BOLLERUP" ? "btn-primary" : "btn-muted"}" data-fld="${f.id}" data-act="BOLLERUP">${lang === "da" ? "Til Bollerup" : "To Bollerup"}</button>
                <button type="button" class="btn btn-sm ${cur === "BURN" ? "btn-primary" : "btn-muted"}" data-fld="${f.id}" data-act="BURN">${lang === "da" ? "I kakkelovnen" : "Burn in stove"}</button>
                <button type="button" class="btn btn-sm ${cur === "DESK" ? "btn-primary" : "btn-muted"}" data-fld="${f.id}" data-act="DESK">${lang === "da" ? "På skrivebordet" : "Leave on desk"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m6-loft-s1" class="btn btn-primary">${lang === "da" ? "SIKR KONTORET" : "SECURE OFFICE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "ARKIVNØGLE & AFTALE MED STADSINGENIØR BOLLERUP" : "ARCHIVE KEY & AGREEMENT WITH ENGINEER BOLLERUP"}</span>
          <ul class="intel-list">
            <li><strong>Grønt omslag:</strong> Skovdistriktets regnskaber (bringes i sikkerhed hos stadsingeniør Bollerup).</li>
            <li><strong>Rødt indlæg:</strong> Sprængningsskitse for Munkebjerg, 500 kg (brændes før evt. husundersøgelse).</li>
            <li><strong>Gråt hæfte:</strong> Ordinært brændesalg 1943 (efterlades synligt på skrivebordet).</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Mariannes varsel ved vinduet efterlader kun få minutter. Læg flugttrinnene ud fra Skovridergården i den rette rækkefølge."
          : "Marianne's warning at the window leaves mere minutes. Order the escape steps out of the forester's house."}</p>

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
          <button type="button" id="btn-m6-sieg-s1" class="btn btn-primary">${lang === "da" ? "FORLAD SKOVRIDERGAARDEN" : "VACATE FORESTER'S HOUSE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "To timer før Gestapo når frem, er regnskaberne hos Bollerup og sporet tabt i Roms Hule."
        : "Two hours before Gestapo arrives, the ledgers are with Bollerup and the trail vanishes into Roms Hule."}</p>`}
    </div>

    ${renderStageLockCard(6, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • FALSKE PAPIRER I HORSENS & 'SABOTØRBRILLER'" : "STAGE 2 • FORGED PAPERS IN HORSENS & 'SABOTEUR GLASSES'"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "INTRODUKTIONSBREV • PASTOR VAGN SCHOUSBO" : "LETTER OF INTRODUCTION • PASTOR VAGN SCHOUSBO"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Kvarter under jorden: Ørum Præstegård (by: ØRUM)." : "Underground billet: Ørum Parsonage (town: ØRUM)."}</li>
            <li>${lang === "da" ? "Aftalt dæknavn i rejsepapirer: CHRISTOFFERSEN." : "Agreed alias in travel papers: CHRISTOFFERSEN."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Før legitimationskortets stempelkode og valgte signalement ind i sikkerhedsoversigten."
          : "Record the forged ID card's stamp code and visual disguise in the security log."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m6-loft-stamp" class="code-input" value="${state.stampInput}" placeholder="${lang === "da" ? "Stempelkode (f.eks. A-12)" : "Stamp code (e.g. A-12)"}">
          <select id="m6-loft-glass" class="room-select">
            <option value="DARK_SUN" ${state.glassesPick === "DARK_SUN" ? "selected" : ""}>${lang === "da" ? "Mørke solbriller & kasket" : "Dark sunglasses & cap"}</option>
            <option value="PLAIN_HAT" ${state.glassesPick === "PLAIN_HAT" ? "selected" : ""}>${lang === "da" ? "Briller m. vinduesglas & blød hat" : "Window-glass spectacles & soft hat"}</option>
            <option value="MONOCLE" ${state.glassesPick === "MONOCLE" ? "selected" : ""}>${lang === "da" ? "Stålstel uden hovedbeklædning" : "Steel frames, bareheaded"}</option>
          </select>
          <button type="button" id="btn-m6-s2-loft" class="btn btn-primary">${lang === "da" ? "REGISTRÉR DÆKPROFIL" : "LOG COVER PROFILE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "UDLEVERING FRA OPTIKER & TRYKKER I HORSENS" : "ISSUED BY OPTICIAN & PRINTER IN HORSENS"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Signalement: 'Sabotørbriller' med almindeligt vinduesglas samt blød hat." : "Disguise: 'Saboteur glasses' with plain window glass plus a soft hat."}</li>
            <li>${lang === "da" ? "Påtrykt kommune-stempelkode på kortet: H-47." : "Stamped municipal code on card: H-47."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Udfyld dæknavn og bestemmelsesby på det falske legitimationskort inden togafgang."
          : "Fill in alias and destination town on the forged ID card prior to departure."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m6-sieg-alias" class="code-input" value="${state.aliasInput}" placeholder="${lang === "da" ? "Dæknavn..." : "Alias..."}">
          <input type="text" id="m6-sieg-dest" class="code-input" value="${state.destInput}" placeholder="${lang === "da" ? "Bestemmelsesby..." : "Destination town..."}">
          <button type="button" id="btn-m6-s2-sieg" class="btn btn-primary">${lang === "da" ? "UNDERSKRIV DÆKKORT" : "SIGN COVER CARD"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Med stempel H-47, vinduesglas-briller og blød hat rejser 'Christoffersen' videre mod Ørum Præstegård."
        : "With stamp H-47, window-glass spectacles and soft hat, 'Christoffersen' travels onward to Ørum Parsonage."}</p>`}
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
          ? "Mappefordelingen efterlader følsomt materiale eller vækker mistanke på bordet."
          : "Folder assignment leaves sensitive papers exposed or raises suspicion.");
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
          ? "Flugtrækkefølgen fører ud i åbent skudfelt ved gårdspladsen."
          : "Escape sequence leads into exposed ground.");
      }
    });
  }

  bindStageLockCard(container, 6, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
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
          ? "Stempelkode eller signalement afviger fra de udleverede papirer i Horsens."
          : "Stamp code or disguise differs from the Horsens papers.");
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
          ? "Dæknavn eller bestemmelsessted svarer ikke til aftalen med præstegården."
          : "Alias or destination does not match the parsonage arrangement.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
