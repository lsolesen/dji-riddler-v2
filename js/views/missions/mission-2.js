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
        <strong>${lang === "da" ? "TRIN 1 • SANDFILTERETS KAMRE & BANEFORSENDELSEN" : "STAGE 1 • SAND FILTER CHAMBERS & RAIL CONSIGNMENT"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "BANEFRAGTBREV • FORSENDELSE 'SVOVLKRIDT'" : "RAIL WAYBILL • CONSIGNMENT 'SULPHUR CHALK'"}</span>
          <ul class="intel-list">
            <li><strong>Kolli #104:</strong> 150 kg pulverformet trotyl</li>
            <li><strong>Kolli #108:</strong> 100 kg almindelig landbrugskalk</li>
            <li><strong>Kolli #112:</strong> 125 kg pulverformet trotyl</li>
            <li><strong>Kolli #115:</strong> 50 kg pulverformet trotyl (reserveret Hatting-gruppen)</li>
            <li><strong>Kolli #119:</strong> 75 kg pulverformet trotyl</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Opstil prioriteringsrækkefølgen for Idrætsskolens fire filterkamre fra det tørreste leje (1) til det mest fugtige (4)."
          : "Order the four filter chambers at Idrætsskolen from the driest basin (1) to the dampest (4)."}</p>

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
          <button type="button" id="btn-m2-loft-s1" class="btn btn-primary">${lang === "da" ? "FASTLÆG KAMMERORDEN" : "LOCK CHAMBER ORDER"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "HYGROMETERMÅLING • IDRÆTSSKOLENS RENSNINGSANLÆG" : "HYGROMETER LOG • IDRÆTSSKOLEN TREATMENT PLANT"}</span>
          <ul class="intel-list">
            <li><strong>Filterkammer I:</strong> 28 % relativ fugt</li>
            <li><strong>Filterkammer II:</strong> 6 % relativ fugt</li>
            <li><strong>Filterkammer III:</strong> 64 % relativ fugt</li>
            <li><strong>Filterkammer IV:</strong> 14 % relativ fugt</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Udvælg de kolli til afhentning, der tilsammen udgør de 350 kg ren trotyl til Tirsbæk-slæden."
          : "Select the crates for pickup that together provide the 350 kg pure TNT for the Tirsbæk sled."}</p>

        <div class="choice-stack">
          ${missionData.crates.map((cr) => `<button type="button" class="toggle-option-btn ${state.pickedCrates.includes(cr.id) ? "active" : ""}" data-crate-id="${cr.id}">
            <strong>${cr.tag}</strong>
          </button>`).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m2-sieg-s1" class="btn btn-primary">${lang === "da" ? "KLARGØR 350 KG TIL SALATFADET" : "STAGE 350 KG FOR POLICE VAN"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Sækkene ligger tørt og skjult i sandfilteret klar til aftenens afhentning."
        : "The sacks rest dry and concealed in the sand filter ready for evening pickup."}</p>`}
    </div>

    ${renderStageLockCard(2, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • OMSTILLINGEN & POLITIETS SALATFAD" : "STAGE 2 • SWITCHBOARD & THE POLICE VAN"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "VAGTPROTOKOL • VEJLE POLITISTATION" : "DUTY ROSTER • VEJLE POLICE STATION"}</span>
          <ul class="intel-list">
            <li><strong>Kl. 18:00 • Vogn 1 (Distrikt 1):</strong> Overbetjent Jensen &amp; betjent Holm</li>
            <li><strong>Kl. 20:00 • Vogn 3 (Distrikt 2):</strong> Betjentene Kaj Mortensen &amp; Rødkjær-Jensen</li>
            <li><strong>Kl. 22:00 • Vogn 2 (Distrikt 2):</strong> Vagthavende ved kaserne-omstillingen</li>
            <li>${lang === "da" ? "Fortroligt notat: Kun Kaj Mortensen og Rødkjær-Jensen er indviet i transporten." : "Confidential note: Only Kaj Mortensen and Rødkjær-Jensen are privy to the transport."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Frank Leo Larsen indtelefonerer en falsk anmeldelse om berusede skovgæster ved Nørreskoven. Indstil klokkeslæt, distrikt og meldingskode for udkaldet."
          : "Frank Leo Larsen phones in a false report of rowdy drunkards in Nørreskoven. Set the call time, district and incident code."}</p>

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
          <button type="button" id="btn-m2-s2-loft" class="btn btn-primary">${lang === "da" ? "INDRING ANMELDELSEN" : "PLACE FALSE CALL"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "DISTRIKTSOVERSIGT & MELDINGSKODER • VEJLE" : "DISTRICT GUIDE & INCIDENT CODES • VEJLE"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Distrikt 1: Havnen, Søndermarken & midtbyen • Distrikt 2: Nørreskoven, Den Jyske Idrætsskole & Østbyen." : "District 1: Harbor, Søndermarken & town center • District 2: Nørreskoven, Idrætsskolen & East Vejle."}</li>
            <li><strong>Kode 04:</strong> Havneuroligheder • <strong>Kode 08:</strong> Berusede personer / uorden i skov • <strong>Kode 14:</strong> Færdselsuheld</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Stå klar ved skovkanten til at laste sækkenes 350 kg over i det rette salatfad på det aftalte klokkeslæt."
          : "Stand ready at the forest edge to load the 350 kg into the right police van at the scheduled hour."}</p>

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
        ? "Kl. 20:00 svinger Vogn 3 med Mortensen og Rødkjær-Jensen ind ved Idrætsskolen og laster de 350 kg mod Tirsbæk."
        : "At 20:00 Van 3 with Mortensen and Rødkjær-Jensen pulls up at Idrætsskolen and loads the 350 kg for Tirsbæk."}</p>`}
    </div>` : ""}
  </div>`;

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
          ? "Kammerrækkefølgen svarer ikke til de faktiske fugtforhold i anlægget."
          : "Chamber priority does not match actual moisture levels in the plant.");
      }
    });
  }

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
          ? "De valgte kolli rammer ikke 350 kg ren trotyl til Tirsbæk."
          : "Selected crates do not yield 350 kg pure TNT for Tirsbæk.");
      }
    });
  }

  bindStageLockCard(container, 2, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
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
          ? "Udkaldet rammer en uindviet vagt eller en forkert meldingskode."
          : "Dispatch call hits an uninitiated crew or wrong incident code.");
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
          ? "Forkert tidspunkt eller salatfad – risiko for at møde en uindviet patrulje."
          : "Wrong hour or police van — risk of encountering an uninitiated patrol.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
