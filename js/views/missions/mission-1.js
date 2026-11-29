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

  // Grid labels A..I (x) and 1..6 (y) on 600x360 map; target (40°, 114°) intersects near x=395, y=215 -> G4
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
  const rows = ["1", "2", "3", "4", "5", "6"];

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • KOGLER, PATRULJER & KØRELÆNGDE" : "STAGE 1 • PINECONES, PATROLS & ROUTE DISTANCE"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVFOGEDENS TELEFONMELDING (LÆS OP FOR SIEGUMFELDT)" : "FORESTER PATROL REPORT (READ TO SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Tyske hundepatruljer spærrer i dag Brandlinje Vest, Spor Nord om Mosen og Korsvejen ved Bækken." : "German dog patrols block West Firebreak, North Bog Track and Creek Crossroads today."}</li>
            <li>${lang === "da" ? "Kun Hjulsporet ved Stenhøj og Gammel Tørvevej er meldt frie." : "Only Stenhøj Wheel Track and Old Peat Road are reported clear."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): Spørg Siegumfeldt hvilke 2 skov-afdelinger der ligger tørre i terrænet i dag, og spørg ham om den samlede kørelængde (km) ad de to frie spor, så brændslet rækker."
          : "Your task (Løfting): Ask Siegumfeldt which 2 forest lots are dry today, and ask him for the combined route distance (km) along the two clear tracks."}</p>

        <div class="choice-stack">
          ${missionData.departments.map((d) => `<button type="button" class="toggle-option-btn ${state.pickedDepts.includes(d.id) ? "active" : ""}" data-dept-id="${d.id}">
            <strong>${pick(d.name)}</strong>
            <small>${lang === "da" ? `Brændværdi i tør tilstand: ${d.dryKmPerSack} km pr. sæk (fugt ukendt på kontoret)` : `Dry yield: ${d.dryKmPerSack} km per sack (today's moisture unknown at office)`}</small>
          </button>`).join("")}
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="number" id="m1-km-inp" class="code-input" value="${state.routeKmInput}" placeholder="${lang === "da" ? "Samlet rutelængde i km..." : "Total route km..."}">
          <button type="button" id="btn-m1-loft-s1" class="btn btn-primary">${lang === "da" ? "GODKEND BRÆNDSELSPLAN" : "CONFIRM FUEL PLAN"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OBSERVATION I SKOVBUNDEN (LÆS OP FOR LØFTING)" : "FOREST FLOOR OBSERVATION (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Afdeling 14 og Afdeling 22 står under regnvand (over 40 % fugt – kvæler generatoren i tjære)." : "Lot 14 and Lot 22 are waterlogged (>40% moisture — tars up the gasifier)."}</li>
            <li>${lang === "da" ? "Afdeling 19 (sandbakke) og Afdeling 27 (solåben kant) har knastørre kogler." : "Lot 19 (sand ridge) and Lot 27 (sunny edge) have bone-dry cones."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): Spørg Løfting hvilke 2 skovspor der er fri for tyske hundepatruljer, vælg dem herunder, og læg deres kilometer sammen til Løfting!"
          : "Your task (Siegumfeldt): Ask Løfting which 2 forest tracks are clear of German patrols, select them below, and sum their km for Løfting!"}</p>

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
        ? "Din del af Trin 1 er løst! Udveksl nu dine 2 feltkode-cifre med makkeren herunder."
        : "Your Stage 1 part is solved! Exchange your 2 field-code digits with your partner below."}</p>`}
    </div>

    ${renderStageLockCard(1, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • FREKVENS-TUNER & KRYDSPEJLING I KOLDING" : "STAGE 2 • FREQUENCY TUNER & CROSS-BEARING IN KOLDING"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "LONDON-FREKVENS & MISVISNINGSTABEL (TIL SAMSPIL)" : "LONDON FREQUENCY & DEVIATION TABLE"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "39,5 MHz = Kystradio (falsk ekko) • 42,5 MHz = Tysk Würzburg-radar ved Fitting • 45,0 MHz = Flyveplads-fyrtårn." : "39.5 MHz = Coastal radio • 42.5 MHz = German Würzburg radar near Fitting • 45.0 MHz = Airfield beacon."}</li>
            ${missionData.deviationTable.map((r) => `<li>${pick(r.heading)}: <strong>${r.dev}</strong> (${lang === "da" ? "træk fra rå vinkel" : "subtract from raw bearing"})</li>`).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "1) Sig frekvensen 42,5 MHz til Siegumfeldt, så han kan aflæse de rå vinkler og bilens retning ved Post A og Post B. 2) Træk misvisningen fra, drej begge pejlestråler på kortet, aflæs kvadratet (A1–I6) i krydset, og fortæl det også til Siegumfeldt!"
          : "1) Tell Siegumfeldt to tune 42.5 MHz so he can read raw angles and truck heading at Post A and Post B. 2) Subtract deviation, set both bearings on the map, read the grid square (A1–I6) at the intersection, and share it with Siegumfeldt!"}</p>

        <div class="slider-pair">
          <label>Post A (${lang === "da" ? "korrigeret" : "corrected"}): <strong>${state.bearingA}°</strong>
            <input type="range" id="m1-ba" min="15" max="155" value="${state.bearingA}">
          </label>
          <label>Post B (${lang === "da" ? "korrigeret" : "corrected"}): <strong>${state.bearingB}°</strong>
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
          <button type="button" id="btn-m1-s2-loft" class="btn btn-primary">${lang === "da" ? "INDSEND RADAR-KVADRAT" : "SUBMIT RADAR GRID"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "1) Spørg Løfting hvilken frekvens (MHz) Würzburg-radaren ved Fitting sender på, og drej pejlerammen derhen. 2) Læs de rå pejlinger og bilens vogn-retning op for Løfting, og få skæringskvadratet tilbage fra hans generalstabskort!"
          : "1) Ask Løfting which frequency (MHz) the Würzburg radar uses and tune the loop receiver. 2) Read the raw bearings and truck heading to Løfting, then get the intersection grid square back from his staff map!"}</p>

        <div class="freq-tuner-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${lang === "da" ? "PEJLERAMME-MODTAGER:" : "LOOP RECEIVER:"}</span>
            <span class="freq-readout">${Number(state.freqMhz).toFixed(1)} MHz</span>
          </div>
          <input type="range" id="m1-freq-slider" min="38.0" max="46.0" step="0.5" value="${state.freqMhz}" style="width:100%;margin-top:8px;">
          <div style="margin-top:10px;font-size:0.88rem;color:#e0d9c8;">
            ${Math.abs(state.freqMhz - 42.5) < 0.05
              ? (lang === "da"
                ? `<strong>SIGNAL FUNDET (42,5 MHz):</strong><br>• Post A: Rå pejling <strong>48°</strong> (Vogn-næse mod <strong>VEST</strong>)<br>• Post B: Rå pejling <strong>102°</strong> (Vogn-næse mod <strong>SYDØST</strong>)`
                : `<strong>SIGNAL LOCKED (42.5 MHz):</strong><br>• Post A: Raw bearing <strong>48°</strong> (Truck nose <strong>WEST</strong>)<br>• Post B: Raw bearing <strong>102°</strong> (Truck nose <strong>SOUTHEAST</strong>)`)
              : (Math.abs(state.freqMhz - 39.5) < 0.05
                ? (lang === "da" ? "39,5 MHz: Morse-kysttrafik fra Esbjerg (forkert sender)." : "39.5 MHz: Esbjerg coastal Morse traffic (wrong signal).")
                : (Math.abs(state.freqMhz - 45.0) < 0.05
                  ? (lang === "da" ? "45,0 MHz: Fast indflyvningsfyr mod syd (forkert sender)." : "45.0 MHz: Fixed approach beacon (wrong signal).")
                  : (lang === "da" ? "Kun hvid støj i hovedtelefonerne... drej til den rigtige MHz." : "Static hiss in headphones... tune to the target MHz.")))}
          </div>
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="text" id="m1-grid-sieg" maxlength="3" class="code-input" value="${state.gridInput}" placeholder="${lang === "da" ? "Kortkvadrat fra Løfting..." : "Grid square from Løfting..."}">
          <button type="button" id="btn-m1-s2-sieg" class="btn btn-primary">${lang === "da" ? "BEKRÆFT MÅLKVADRAT" : "CONFIRM TARGET GRID"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Würzburg-radaren ved Fitting er krydspejlet i kvadrat G4 og videresendt til London!"
        : "The Würzburg radar near Fitting is triangulated in grid G4 and dispatched to London!"}</p>`}
    </div>` : ""}
  </div>`;

  // Bind Stage 1 Lofting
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
          ? "Tjek med Siegumfeldt: Kun de 2 tørre kogle-afdelinger duer, og rutens præcise km-tal skal stemme!"
          : "Check with Siegumfeldt: Pick only the 2 dry cone lots and enter the exact combined route km!");
      }
    });
  }

  // Bind Stage 1 Siegumfeldt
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
          ? "Spørg Løfting hvilke skovspor der er fri for tyske hundepatruljer!"
          : "Ask Løfting which forest tracks are clear of German dog patrols!");
      }
    });
  }

  // Bind Stage 2 Gate
  bindStageLockCard(container, 1, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode – saml Løftings 2 cifre og Siegumfeldts 2 cifre." : "Wrong 4-digit code — combine Løfting's 2 digits and Siegumfeldt's 2 digits.");
  });

  // Bind Stage 2 Lofting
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
          ? "Indstil begge korrigerede vinkler præcist og aflæs kvadratet i skæringspunktet."
          : "Set both corrected bearings accurately and enter the intersection grid square.");
      }
    });
  }

  // Bind Stage 2 Siegumfeldt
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
          ? "Hold pejlerammen på radar-frekvensen og indtast skæringskvadratet fra Løftings kort."
          : "Keep the loop tuned to the radar frequency and enter the grid square from Løfting's map.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
