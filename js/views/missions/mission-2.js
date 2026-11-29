import { showNotice } from "../../app.js";
import { getLang, pick } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission2(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(2, "SANDFILTER");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m2_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    chamberOrder: ["C1", "C2", "C3", "C4"],
    pickedCrates: [],
    myS1Solved: false,
    stage2Unlocked: false,
    callTime: "18:00",
    callDistrict: "1",
    callCode: "",
    vanChoice: "V1",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission2(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • KAMMER-SORTERING & FRAGTBREV VED IDRÆTSSKOLEN" : "STAGE 1 • CHAMBER SORTING & WAYBILL AT IDRÆTSSKOLEN"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "BANE-FRAGTBREV FOR 'SVOVLKRIDT' (LÆS OP FOR SIEGUMFELDT)" : "RAIL WAYBILL FOR 'SULPHUR CHALK' (READ TO SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li><strong>Kolli #104:</strong> 150 kg ren trotyl</li>
            <li><strong>Kolli #108:</strong> 100 kg almindelig landbrugskalk (blindgods!)</li>
            <li><strong>Kolli #112:</strong> 125 kg ren trotyl</li>
            <li><strong>Kolli #115:</strong> 50 kg trotyl (forbeholdt Hatting-holdet)</li>
            <li><strong>Kolli #119:</strong> 75 kg ren trotyl</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): Spørg Siegumfeldt om fugtprocenten i de 4 filterkamre på Idrætsskolen, og sortér dem fra TØRREST (1) til MEST FUGTIGT (4) med pilene."
          : "Your task (Løfting): Ask Siegumfeldt for the moisture % in the 4 filter chambers at Idrætsskolen, and sort them from DRIEST (1) to WETTEST (4)."}</p>

        <div class="sortable-list">
          ${state.chamberOrder.map((cid, idx) => {
            const chObj = missionData.chambers.find((c) => c.id === cid);
            return `<div class="sortable-row">
              <span class="sortable-rank">${idx + 1}</span>
              <span class="sortable-label"><strong>${pick(chObj.label)}</strong></span>
              <div class="sortable-arrows">
                <button type="button" class="arrow-btn" data-move-ch="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>&#9650;</button>
                <button type="button" class="arrow-btn" data-move-ch="${idx}" data-dir="1" ${idx === state.chamberOrder.length - 1 ? "disabled" : ""}>&#9660;</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m2-loft-s1" class="btn btn-primary">${lang === "da" ? "BEKRÆFT KAMMERRÆKKEFØLGE" : "CONFIRM CHAMBER ORDER"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FUGTMÅLING VED SANDFILTERET (LÆS OP FOR LØFTING)" : "SAND FILTER HYGROMETER (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li><strong>Filterkammer I:</strong> 28 % fugt (aftagende dræn)</li>
            <li><strong>Filterkammer II:</strong> 6 % fugt (helt tørt under skovstien)</li>
            <li><strong>Filterkammer III:</strong> 64 % fugt (indsivende grundvand)</li>
            <li><strong>Filterkammer IV:</strong> 14 % fugt (tørt reserveleje)</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): På sækkenes mærkesedler står kun kolli-numre. Spørg Løfting om fragtbrevets indhold og vægte, og udvælg præcis de kolli med ægte trotyl, der tilsammen giver 350 kg til Tirsbæk-slæden (uden Hatting-sækken og blindgods)."
          : "Your task (Siegumfeldt): Only crate numbers appear on the sacks. Ask Løfting for the waybill contents and weights, and pick the exact TNT crates totaling 350 kg for Tirsbæk."}</p>

        <div class="choice-stack">
          ${missionData.crates.map((cr) => `<button type="button" class="toggle-option-btn ${state.pickedCrates.includes(cr.id) ? "active" : ""}" data-crate-id="${cr.id}">
            <strong>${cr.tag}</strong>
            <small>${lang === "da" ? "Vægt og indhold står kun i Løftings fragtbrev" : "Weight & contents listed only on Løfting's waybill"}</small>
          </button>`).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m2-sieg-s1" class="btn btn-primary">${lang === "da" ? "KLARGØR 350 KG TIL SALATFADET" : "STAGE 350 KG FOR POLICE VAN"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Din del af depot-forberedelsen ved Idrætsskolen er på plads! Udveksl nu dine 2 feltkode-cifre."
        : "Your part of the depot preparation is complete! Exchange your 2 field-code digits below."}</p>`}
    </div>

    ${renderStageLockCard(2, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • OMSTILLINGEN & POLITIETS SALATFAD" : "STAGE 2 • SWITCHBOARD & THE POLICE VAN"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "POLITIETS VAGT- & VOGNLISTE (DEL MED SIEGUMFELDT)" : "POLICE ROSTER & VAN LOG (SHARE WITH SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li><strong>Kl. 18:00 • Vogn 1 (Distrikt 1):</strong> Jensen &amp; Holm (ikke indviede)</li>
            <li><strong>Kl. 20:00 • Vogn 3 (Distrikt 2):</strong> Kaj Mortensen &amp; Rødkjær-Jensen (indviede!)</li>
            <li><strong>Kl. 22:00 • Vogn 2 (Distrikt 2):</strong> Tysk kaserne-forbindelse på vagt</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Spørg Siegumfeldt hvilken 2-cifret hændelseskode der dækker 'berusede skovgæster i Nørreskoven', og indstil Frank Leo Larsens falske opkald til de indviede betjentes vagt."
          : "Ask Siegumfeldt which 2-digit incident code covers 'drunkards in Nørreskoven', and set Frank Leo Larsen's false call to match the trusted officers' shift."}</p>

        <div class="dispatch-controls">
          <select id="m2-time" class="room-select">
            <option value="18:00" ${state.callTime === "18:00" ? "selected" : ""}>18:00</option>
            <option value="20:00" ${state.callTime === "20:00" ? "selected" : ""}>20:00</option>
            <option value="22:00" ${state.callTime === "22:00" ? "selected" : ""}>22:00</option>
          </select>
          <select id="m2-dist" class="room-select">
            <option value="1" ${state.callDistrict === "1" ? "selected" : ""}>Distrikt 1</option>
            <option value="2" ${state.callDistrict === "2" ? "selected" : ""}>Distrikt 2</option>
          </select>
          <input type="text" id="m2-code" maxlength="2" class="code-input" value="${state.callCode}" placeholder="${lang === "da" ? "Kode (2 cifre)" : "Code (2 digits)"}">
          <button type="button" id="btn-m2-s2-loft" class="btn btn-primary">${lang === "da" ? "RING ANMELDELSEN IND" : "PLACE FALSE CALL"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "DISTRIKTSKORT & MELDINGSKODER (LÆS OP FOR LØFTING)" : "DISTRICT MAP & INCIDENT CODES (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Nørreskoven & Idrætsskolen hører under Politidistrikt 2." : "Nørreskoven & Idrætsskolen belong to Police District 2."}</li>
            <li><strong>Kode 04:</strong> Havneoptøjer • <strong>Kode 08:</strong> Berusede folk / uorden i skoven • <strong>Kode 14:</strong> Færdselsuheld</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Giv koden for berusede folk i Nørreskoven til Løfting, og spørg ham hvilket klokkeslæt og hvilket vognnummer Mortensen & Rødkjær-Jensen ankommer i ved skovkanten."
          : "Give the Nørreskoven disturbance code to Løfting, and ask him what time and van number Mortensen & Rødkjær-Jensen drive."}</p>

        <div class="dispatch-controls">
          <select id="m2-sieg-time" class="room-select">
            <option value="18:00" ${state.callTime === "18:00" ? "selected" : ""}>18:00</option>
            <option value="20:00" ${state.callTime === "20:00" ? "selected" : ""}>20:00</option>
            <option value="22:00" ${state.callTime === "22:00" ? "selected" : ""}>22:00</option>
          </select>
          <select id="m2-sieg-van" class="room-select">
            <option value="V1" ${state.vanChoice === "V1" ? "selected" : ""}>Salatfad Vogn 1</option>
            <option value="V2" ${state.vanChoice === "V2" ? "selected" : ""}>Salatfad Vogn 2</option>
            <option value="V3" ${state.vanChoice === "V3" ? "selected" : ""}>Salatfad Vogn 3</option>
          </select>
          <button type="button" id="btn-m2-s2-sieg" class="btn btn-primary">${lang === "da" ? "MODTAG VOGN VED SKOVKANTEN" : "MEET VAN AT FOREST EDGE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Kl. 20:00 ruller Vogn 3 med Mortensen og Rødkjær-Jensen ind ved Idrætsskolen og laster de 350 kg mod Tirsbæk!"
        : "At 20:00 Van 3 with Mortensen and Rødkjær-Jensen pulls up at Idrætsskolen and loads the 350 kg for Tirsbæk!"}</p>`}
    </div>` : ""}
  </div>`;

  // Bind Lofting sortable chambers
  container.querySelectorAll("[data-move-ch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-move-ch"));
      const dir = Number(btn.getAttribute("data-dir"));
      const target = idx + dir;
      if (target >= 0 && target < state.chamberOrder.length) {
        const copy = [...state.chamberOrder];
        const tmp = copy[idx];
        copy[idx] = copy[target];
        copy[target] = tmp;
        state.chamberOrder = copy;
        save();
      }
    });
  });

  const loftS1 = container.querySelector("#btn-m2-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const ok = missionData.correctChamberOrder.every((id, i) => state.chamberOrder[i] === id);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Rækkefølgen passer ikke med Siegumfeldts fugtmålinger (tørrest øverst, vådest nederst)."
          : "Order does not match Siegumfeldt's moisture readings (driest top, wettest bottom).");
      }
    });
  }

  // Bind Siegumfeldt crates
  container.querySelectorAll("[data-crate-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-crate-id");
      state.pickedCrates = state.pickedCrates.includes(id)
        ? state.pickedCrates.filter((x) => x !== id)
        : [...state.pickedCrates, id];
      save();
    });
  });

  const siegS1 = container.querySelector("#btn-m2-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const ok = state.pickedCrates.length === 3 &&
        missionData.correctTirsbaekCrates.every((id) => state.pickedCrates.includes(id));
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Tjek fragtbrevet hos Løfting: Undgå blindgods og Hatting-sækken – ram præcis 350 kg ren trotyl."
          : "Check Løfting's waybill: Exclude dummy lime and the Hatting sack — hit 350 kg pure TNT.");
      }
    });
  }

  bindStageLockCard(container, 2, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode." : "Wrong 4-digit field code.");
  });

  const loftS2 = container.querySelector("#btn-m2-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      state.callTime = container.querySelector("#m2-time").value;
      state.callDistrict = container.querySelector("#m2-dist").value;
      state.callCode = (container.querySelector("#m2-code").value || "").trim();
      if (
        state.callTime === missionData.correctCall.time &&
        state.callDistrict === missionData.correctCall.district &&
        state.callCode === missionData.correctCall.code
      ) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert tidspunkt, distrikt eller kode – spørg Siegumfeldt om meldingskoden og tjek vagtlisten!"
          : "Wrong time, district or code — check incident code with Siegumfeldt and verify the roster!");
      }
    });
  }

  const siegS2 = container.querySelector("#btn-m2-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      state.callTime = container.querySelector("#m2-sieg-time").value;
      state.vanChoice = container.querySelector("#m2-sieg-van").value;
      if (
        state.callTime === missionData.correctCall.time &&
        state.vanChoice === missionData.correctCall.van
      ) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert vogn eller klokkeslæt – spørg Løfting hvilken vogn Mortensen & Rødkjær-Jensen kører!"
          : "Wrong van or time — ask Løfting which van Mortensen & Rødkjær-Jensen drive!");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
