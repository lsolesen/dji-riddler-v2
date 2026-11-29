import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission1(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(1, "FITTING");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m1_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    pickedDepts: [],
    routeKmInput: "",
    pickedTracks: [],
    myS1Solved: false,
    stage2Unlocked: false,
    freqMhz: 39.0,
    bearingA: 55,
    bearingB: 90,
    gridInput: "",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission1(container, char, missionData, onComplete);
  };

  const cols = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
  const rows = ["1", "2", "3", "4", "5", "6"];

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • KOGLER, PATRULJER & KØRELÆNGDE" : "STAGE 1 • PINECONES, PATROLS & ROUTE DISTANCE"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "TELEFONNOTAT FRA SKOVFOGEDEN VED FITTING" : "TELEPHONE NOTE FROM THE FORESTER AT FITTING"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Tyske hundepatruljer afspærrer i eftermiddag Brandlinje Vest, Spor Nord om Mosen og Korsvejen ved Bækken." : "German dog patrols block West Firebreak, North Bog Track and Creek Crossroads this afternoon."}</li>
            <li>${lang === "da" ? "Hjulsporet ved Stenhøj og Gammel Tørvevej mod Kolding ligger fortsat uden vagtposter." : "Stenhøj Wheel Track and Old Peat Road toward Kolding remain clear of sentries."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Generatorbilen soder til i tjære, hvis koglerne er våde. Udpeg to tørre skovafdelinger til optankning, og anfør rutens samlede kørelængde i brændselsregnskabet."
          : "The gasifier tars up if the cones are damp. Select two dry forest lots for refueling and enter the total route distance in the fuel ledger."}</p>

        <div class="choice-stack">
          ${missionData.departments.map((d) => `<button type="button" class="toggle-option-btn ${state.pickedDepts.includes(d.id) ? "active" : ""}" data-dept-id="${d.id}">
            <strong>${pick(d.name)}</strong>
            <small>${lang === "da" ? `Tør brændværdi: ${d.dryKmPerSack} km pr. sæk` : `Dry yield: ${d.dryKmPerSack} km per sack`}</small>
          </button>`).join("")}
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="number" id="m1-km-inp" class="code-input" value="${state.routeKmInput}" placeholder="${lang === "da" ? "Samlet kørelængde (km)" : "Total route distance (km)"}">
          <button type="button" id="btn-m1-loft-s1" class="btn btn-primary">${lang === "da" ? "GODKEND BRÆNDSELSREGNSKAB" : "APPROVE FUEL LEDGER"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "TERRÆNNOTAT • SKOVBUNDEN VED FITTING" : "FIELD NOTE • FOREST FLOOR AT FITTING"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Lavningerne i Afdeling 14 og Afdeling 22 sejler i regnvand (over 40 % fugt i koglerne)." : "Hollows in Lot 14 and Lot 22 are waterlogged (over 40% cone moisture)."}</li>
            <li>${lang === "da" ? "På sandbakken i Afdeling 19 og langs skovkanten i Afdeling 27 ligger koglerne knastørre." : "On the sand ridge in Lot 19 and along the edge in Lot 27 the cones lie bone-dry."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Fastlæg de to farbare skovspor gennem distriktet mod Kolding uden om tyskernes patruljer."
          : "Select the two clear forest tracks through the district toward Kolding, avoiding German patrols."}</p>

        <div class="choice-stack">
          ${missionData.tracks.map((tr) => `<button type="button" class="toggle-option-btn ${state.pickedTracks.includes(tr.id) ? "active" : ""}" data-track-id="${tr.id}">
            <strong>${pick(tr.name)}</strong>
            <small>${lang === "da" ? `Etapelængde inkl. omvej: ${tr.km} km` : `Leg distance incl. detour: ${tr.km} km`}</small>
          </button>`).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m1-sieg-s1" class="btn btn-primary">${lang === "da" ? "LÅS SKOVRUTE" : "LOCK FOREST ROUTE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Sækkene med tørre kogler er læsset, og vognen ruller ad skovsporene mod Kolding."
        : "Sacks of dry cones are loaded and the truck rolls along the forest tracks toward Kolding."}</p>`}
    </div>

    ${renderStageLockCard(1, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • PEJLERAMME & KRYDSPEJLING I KOLDING" : "STAGE 2 • LOOP ANTENNA & CROSS-BEARING IN KOLDING"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "EFTERRETNINGSARK • FREKVENSER & VOGNMISVISNING" : "INTELLIGENCE SHEET • FREQUENCIES & TRUCK DEVIATION"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "39,5 MHz: Esbjerg Kystradio • 42,5 MHz: Würzburg-radar (Fitting) • 45,0 MHz: Flyvepladsens ledefyr." : "39.5 MHz: Esbjerg Coastal Radio • 42.5 MHz: Würzburg Radar (Fitting) • 45.0 MHz: Airfield Beacon."}</li>
            <li>${lang === "da" ? "Generatorbilens magnetiske misvisning (fratrækkes aflæst kompasvinkel):" : "Producer-gas truck magnetic deviation (subtract from raw compass angle):"}</li>
            ${missionData.deviationTable.map((r) => `<li>${pick(r.heading)}: <strong>${r.dev}</strong></li>`).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Indstil de korrigerede pejlevinkler fra Post A og Post B på generalstabskortet, og anfør kortkvadratet, hvor pejlestrålerne skærer hinanden."
          : "Set the corrected bearings from Post A and Post B on the staff map and enter the grid square where the lines intersect."}</p>

        <div class="slider-pair">
          <label>Post A: <strong>${state.bearingA}°</strong>
            <input type="range" id="m1-ba" min="15" max="155" value="${state.bearingA}">
          </label>
          <label>Post B: <strong>${state.bearingB}°</strong>
            <input type="range" id="m1-bb" min="15" max="155" value="${state.bearingB}">
          </label>
        </div>

        <div class="tactical-map-frame" style="margin-top:10px;">
          <svg viewBox="0 0 540 360" class="tactical-map-svg">
            <rect x="0" y="0" width="540" height="360" fill="#efe9d6"/>
            ${cols.map((c, idx) => `<g>
              <line x1="${idx * 60}" y1="0" x2="${idx * 60}" y2="360" stroke="rgba(59,58,54,0.18)" stroke-width="1"/>
              <text x="${idx * 60 + 26}" y="14" font-size="11" fill="#5a5548" font-family="monospace">${c}</text>
            </g>`).join("")}
            ${rows.map((r, idx) => `<g>
              <line x1="0" y1="${idx * 60}" x2="540" y2="${idx * 60}" stroke="rgba(59,58,54,0.18)" stroke-width="1"/>
              <text x="5" y="${idx * 60 + 34}" font-size="11" fill="#5a5548" font-family="monospace">${r}</text>
            </g>`).join("")}
            <line x1="258" y1="335" x2="${258 + Math.sin(state.bearingA * Math.PI / 180) * 380}" y2="${335 - Math.cos(state.bearingA * Math.PI / 180) * 380}" stroke="#2b3d54" stroke-width="2.6" stroke-dasharray="6 4"/>
            <line x1="125" y1="88" x2="${125 + Math.sin(state.bearingB * Math.PI / 180) * 380}" y2="${88 - Math.cos(state.bearingB * Math.PI / 180) * 380}" stroke="#8a241c" stroke-width="2.6" stroke-dasharray="6 4"/>
            <circle cx="258" cy="335" r="6" fill="#2b3d54"/>
            <text x="268" y="339" font-size="11" font-weight="bold" fill="#2b3d54" font-family="monospace">Post A</text>
            <circle cx="125" cy="88" r="6" fill="#8a241c"/>
            <text x="135" y="92" font-size="11" font-weight="bold" fill="#8a241c" font-family="monospace">Post B</text>
          </svg>
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="text" id="m1-grid-loft" maxlength="3" class="code-input" value="${state.gridInput}" placeholder="${lang === "da" ? "Kortkvadrat (f.eks. C2)" : "Grid square (e.g. C2)"}">
          <button type="button" id="btn-m1-s2-loft" class="btn btn-primary">${lang === "da" ? "INDSEND RADARKVADRAT" : "SUBMIT RADAR GRID"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Stil pejlerammens modtager ind på radarstationens sendefrekvens, og bekræft målets kortkvadrat til London-rapporten."
          : "Tune the loop receiver to the radar station's transmission frequency and confirm the target grid square for the London report."}</p>

        <div class="freq-tuner-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${lang === "da" ? "PEJLERAMME-MODTAGER:" : "LOOP RECEIVER:"}</span>
            <span class="freq-readout">${Number(state.freqMhz).toFixed(1)} MHz</span>
          </div>
          <input type="range" id="m1-freq-slider" min="38.0" max="46.0" step="0.5" value="${state.freqMhz}" style="width:100%;margin-top:8px;">
          <div style="margin-top:10px;font-size:0.88rem;color:#e0d9c8;">
            ${Math.abs(state.freqMhz - 42.5) < 0.05
              ? (lang === "da"
                ? `<strong>IMPULSSIGNAL OPFANGET (42,5 MHz):</strong><br>• Post A: Aflæst kompas <strong>48°</strong> (Vogn-næse mod <strong>VEST</strong>)<br>• Post B: Aflæst kompas <strong>102°</strong> (Vogn-næse mod <strong>SYDØST</strong>)`
                : `<strong>PULSE SIGNAL CAPTURED (42.5 MHz):</strong><br>• Post A: Raw compass <strong>48°</strong> (Truck nose <strong>WEST</strong>)<br>• Post B: Raw compass <strong>102°</strong> (Truck nose <strong>SOUTHEAST</strong>)`)
              : (Math.abs(state.freqMhz - 39.5) < 0.05
                ? (lang === "da" ? "39,5 MHz: Langsom morse-trafik over Vesterhavet." : "39.5 MHz: Slow coastal Morse traffic over the North Sea.")
                : (Math.abs(state.freqMhz - 45.0) < 0.05
                  ? (lang === "da" ? "45,0 MHz: Ensartet ledetone mod sydlig flyveplads." : "45.0 MHz: Continuous approach tone toward southern airfield.")
                  : (lang === "da" ? "Kun atmosfærisk støj i hovedtelefonerne." : "Only atmospheric static in the headphones.")))}
          </div>
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="text" id="m1-grid-sieg" maxlength="3" class="code-input" value="${state.gridInput}" placeholder="${lang === "da" ? "Kortkvadrat (f.eks. C2)" : "Grid square (e.g. C2)"}">
          <button type="button" id="btn-m1-s2-sieg" class="btn btn-primary">${lang === "da" ? "BEKRÆFT MÅLKVADRAT" : "CONFIRM TARGET GRID"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Würzburg-radaren ved Fitting er krydspejlet i kvadrat G4 og meldt videre til London."
        : "The Würzburg radar near Fitting is triangulated in grid G4 and reported to London."}</p>`}
    </div>` : ""}
  </div>`;

  container.querySelectorAll("[data-dept-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-dept-id");
      state.pickedDepts = state.pickedDepts.includes(id)
        ? state.pickedDepts.filter((x) => x !== id)
        : [...state.pickedDepts, id];
      save();
    });
  });

  const loftS1Btn = container.querySelector("#btn-m1-loft-s1");
  if (loftS1Btn) {
    loftS1Btn.addEventListener("click", () => {
      const kmVal = Number((container.querySelector("#m1-km-inp").value || "").trim());
      state.routeKmInput = String(kmVal || "");
      const deptsOk = state.pickedDepts.length === 2 &&
        missionData.correctDepartments.every((id) => state.pickedDepts.includes(id));
      if (deptsOk && kmVal === missionData.requiredRouteKm) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Brændselsregnskabet går ikke op – enten er afdelingerne våde, eller kilometertallet afviger fra ruten."
          : "Fuel ledger mismatch — either selected lots are damp or the distance does not match the route.");
      }
    });
  }

  container.querySelectorAll("[data-track-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-track-id");
      state.pickedTracks = state.pickedTracks.includes(id)
        ? state.pickedTracks.filter((x) => x !== id)
        : [...state.pickedTracks, id];
      save();
    });
  });

  const siegS1Btn = container.querySelector("#btn-m1-sieg-s1");
  if (siegS1Btn) {
    siegS1Btn.addEventListener("click", () => {
      const trOk = state.pickedTracks.length === 2 &&
        missionData.correctTracks.every((id) => state.pickedTracks.includes(id));
      if (trOk) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Den valgte rute krydser tyske patruljespor eller mangler en strækning."
          : "Selected route crosses German patrols or misses a leg.");
      }
    });
  }

  bindStageLockCard(container, 1, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  const ba = container.querySelector("#m1-ba");
  const bb = container.querySelector("#m1-bb");
  if (ba) ba.addEventListener("input", () => { state.bearingA = Number(ba.value); save(); });
  if (bb) bb.addEventListener("input", () => { state.bearingB = Number(bb.value); save(); });

  const s2LoftBtn = container.querySelector("#btn-m1-s2-loft");
  if (s2LoftBtn) {
    s2LoftBtn.addEventListener("click", () => {
      const gVal = (container.querySelector("#m1-grid-loft").value || "").trim().toUpperCase();
      state.gridInput = gVal;
      const anglesOk = Math.abs(state.bearingA - missionData.targetBearings.a) <= 2 &&
        Math.abs(state.bearingB - missionData.targetBearings.b) <= 2;
      if (anglesOk && matchesCode(gVal, [missionData.targetGridSector])) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Pejlestrålerne eller kortkvadratet rammer ved siden af målet."
          : "Bearings or grid square miss the target installation.");
      }
    });
  }

  const fSlider = container.querySelector("#m1-freq-slider");
  if (fSlider) {
    fSlider.addEventListener("input", () => {
      state.freqMhz = Number(fSlider.value);
      save();
    });
  }

  const s2SiegBtn = container.querySelector("#btn-m1-s2-sieg");
  if (s2SiegBtn) {
    s2SiegBtn.addEventListener("click", () => {
      const gVal = (container.querySelector("#m1-grid-sieg").value || "").trim().toUpperCase();
      state.gridInput = gVal;
      if (Math.abs(state.freqMhz - missionData.targetFreqMhz) < 0.1 && matchesCode(gVal, [missionData.targetGridSector])) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Modtagerfrekvensen eller det indtastede kortkvadrat stemmer ikke."
          : "Receiver frequency or entered grid square is incorrect.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
