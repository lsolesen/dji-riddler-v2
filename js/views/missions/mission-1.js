import { showNotice } from "../../app.js";
import { getLang, pick } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission1(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(1, "FITTING");
  const state = JSON.parse(localStorage.getItem("svovlkridt_m1_state") || JSON.stringify({
    selectedParcels: [],
    selectedWaypoints: [],
    stage1Solved: false,
    stage2Unlocked: false,
    bearingA: 40,
    bearingB: 114,
    pinX: 50,
    pinY: 50,
    stage2Solved: false
  }));

  const save = () => {
    localStorage.setItem("svovlkridt_m1_state", JSON.stringify(state));
    initMission1(container, char, missionData, onComplete);
  };

  const netKm = (ids) => Math.round(ids.reduce((acc, id) => {
    const p = missionData.parcels.find((x) => x.id === id);
    if (!p) return acc;
    return acc + (p.kgPerSack * (1 - p.moisturePct / 100) * p.kmPerNetKg);
  }, 0));

  const isLofting = char.id === "lofting";

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.stage1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • GENERATORBRÆNDE & SKOVRUTE VED FITTING" : "STAGE 1 • PRODUCER-GAS FUEL & FOREST ROUTE AT FITTING"}</strong>
        ${state.stage1Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>
      ${!state.stage1Solved ? `
        <p class="small-instrux">${isLofting
          ? (lang === "da"
            ? "Løftings skov-regnskab: Du ser fugt og tør-km pr. parcel (krav: mindst 112 km tør rækkevidde). Siegumfeldt ser vejpunkterne på sin skærm – aftal parcelvalget i fællesskab."
            : "Løfting\'s forestry log: You see moisture and dry-km per parcel (need at least 112 km dry range). Siegumfeldt sees route waypoints on their phone — coordinate parcel choices together.")
          : (lang === "da"
            ? "Siegumfeldts feltrute: Du ser vejpunkterne nær Fitting. Løfting har fugt- og udbyttetallene på sin skærm – aftal hvilke punkter der er sikre uden om tyske poster."
            : "Siegumfeldt\'s field route: You see waypoints near Fitting. Løfting holds moisture and yield data on their phone — agree on safe waypoints clear of German posts.")}</p>

        ${isLofting ? `
          <div class="choice-stack">
            ${missionData.parcels.map((p) => `<button type="button" class="toggle-option-btn ${state.selectedParcels.includes(p.id) ? "active" : ""}" data-parcel-id="${p.id}">
              <strong>${pick(p.name)}</strong>
              <small>${p.kgPerSack} kg/sæk • ${p.moisturePct}% fugt • ${p.kmPerNetKg} km/tør-kg</small>
            </button>`).join("")}
          </div>
        ` : `
          <div class="choice-stack">
            ${missionData.waypoints.map((w) => `<button type="button" class="toggle-option-btn ${state.selectedWaypoints.includes(w.id) ? "active" : ""}" data-wp-id="${w.id}">
              <strong>${w.label}</strong>
            </button>`).join("")}
          </div>
        `}

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m1-s1" class="btn btn-primary">${lang === "da" ? "SEND SAMLET PLAN" : "SUBMIT JOINT PLAN"}</button>
        </div>
      ` : `<p class="solved-note">${lang === "da"
        ? `Generatorbilen har ~${netKm(state.selectedParcels)} km tør rækkevidde ad sikker rute. Feltkode til Trin 2: ${s2Code}`
        : `Truck has ~${netKm(state.selectedParcels)} km dry range along safe route. Field code for Stage 2: ${s2Code}`}</p>`}
    </div>

    ${renderStageLockCard(1, state.stage1Solved, state.stage2Unlocked, lang)}

    ${state.stage1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.stage2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • KRYDSPEJLING PÅ GENERALSTABSKORTET" : "STAGE 2 • CROSS-BEARING ON STAFF MAP"}</strong>
        ${state.stage2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>
      ${!state.stage2Solved ? `
        <p class="small-instrux">${isLofting
          ? (lang === "da"
            ? `Løfting ved kortet i Kolding: Spørg Siegumfeldt om rå kompasgrader og afvigelse for Post A (${missionData.obsPointA.rawDeg}° / ${missionData.obsPointA.truckDeviation}) og Post B (${missionData.obsPointB.rawDeg}° / ${missionData.obsPointB.truckDeviation}), indstil vinklerne og sæt markøren i krydset.`
            : `Løfting at the map in Kolding: Ask Siegumfeldt for raw compass degrees and deviation for Post A (${missionData.obsPointA.rawDeg}° / ${missionData.obsPointA.truckDeviation}) and Post B (${missionData.obsPointB.rawDeg}° / ${missionData.obsPointB.truckDeviation}), set bearings and place the pin at their intersection.`)
          : (lang === "da"
            ? `Siegumfeldts feltnotater: Læs tallene op for Løfting – Post A = ${missionData.obsPointA.rawDeg}° (afvigelse ${missionData.obsPointA.truckDeviation}) og Post B = ${missionData.obsPointB.rawDeg}° (afvigelse ${missionData.obsPointB.truckDeviation}) – og hjælp med at finde skæringspunktet på kortet.`
            : `Siegumfeldt\'s field notes: Read out to Løfting — Post A = ${missionData.obsPointA.rawDeg}° (deviation ${missionData.obsPointA.truckDeviation}) and Post B = ${missionData.obsPointB.rawDeg}° (deviation ${missionData.obsPointB.truckDeviation}) — and locate the intersection on the map.`)}</p>
        <div class="slider-pair">
          <label>Post A: <strong>${state.bearingA}°</strong><input type="range" id="m1-ba" min="0" max="180" value="${state.bearingA}"></label>
          <label>Post B: <strong>${state.bearingB}°</strong><input type="range" id="m1-bb" min="0" max="180" value="${state.bearingB}"></label>
        </div>
        <div class="tactical-map-frame" style="margin-top:10px;">
          <svg id="m1-map-svg" viewBox="0 0 600 360" class="tactical-map-svg">
            <rect x="0" y="0" width="600" height="360" fill="#efe9d6"/>
            <line x1="144" y1="223" x2="${144 + Math.cos((state.bearingA - 90) * Math.PI / 180) * 420}" y2="${223 + Math.sin((state.bearingA - 90) * Math.PI / 180) * 420}" stroke="#2b3d54" stroke-width="2.5" stroke-dasharray="6 4"/>
            <line x1="192" y1="79" x2="${192 + Math.cos((state.bearingB - 90) * Math.PI / 180) * 420}" y2="${79 + Math.sin((state.bearingB - 90) * Math.PI / 180) * 420}" stroke="#8a241c" stroke-width="2.5" stroke-dasharray="6 4"/>
            <circle cx="144" cy="223" r="6" fill="#2b3d54"/><circle cx="192" cy="79" r="6" fill="#8a241c"/>
            <circle cx="${(state.pinX / 100) * 600}" cy="${(state.pinY / 100) * 360}" r="8" fill="#2f4f30" stroke="#fff" stroke-width="2"/>
          </svg>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m1-s2" class="btn btn-primary">${lang === "da" ? "SEND RADARPOSITION" : "SEND RADAR FIX"}</button>
        </div>
      ` : `<p class="solved-note">${lang === "da" ? "Radarstationen er indmålt på generalstabskortet." : "Radar installation triangulated on staff map."}</p>`}
    </div>` : ""}
  </div>`;

  container.querySelectorAll("[data-parcel-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-parcel-id");
      state.selectedParcels = state.selectedParcels.includes(id)
        ? state.selectedParcels.filter((x) => x !== id)
        : [...state.selectedParcels, id];
      save();
    });
  });
  container.querySelectorAll("[data-wp-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-wp-id");
      state.selectedWaypoints = state.selectedWaypoints.includes(id)
        ? state.selectedWaypoints.filter((x) => x !== id)
        : [...state.selectedWaypoints, id];
      save();
    });
  });
  const s1Btn = container.querySelector("#btn-m1-s1");
  if (s1Btn) {
    s1Btn.addEventListener("click", () => {
      const wOk = state.selectedWaypoints.length === missionData.correctWaypoints.length &&
        missionData.correctWaypoints.every((id) => state.selectedWaypoints.includes(id));
      if (netKm(state.selectedParcels) >= missionData.requiredKm && wOk) {
        state.stage1Solved = true;
        save();
      } else {
        showNotice(lang === "da" ? "Parceller eller rute matcher ikke – tal sammen på begge telefoner." : "Parcels or route do not match — coordinate across both phones.");
      }
    });
  }
  bindStageLockCard(container, 1, state.stage1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert feltkode." : "Wrong field code.");
  });
  const ba = container.querySelector("#m1-ba");
  const bb = container.querySelector("#m1-bb");
  if (ba) ba.addEventListener("input", () => { state.bearingA = Number(ba.value); save(); });
  if (bb) bb.addEventListener("input", () => { state.bearingB = Number(bb.value); save(); });
  const svgMap = container.querySelector("#m1-map-svg");
  if (svgMap) {
    svgMap.addEventListener("click", (e) => {
      const r = svgMap.getBoundingClientRect();
      state.pinX = Math.round(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
      state.pinY = Math.round(Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)));
      save();
    });
  }
  const s2Btn = container.querySelector("#btn-m1-s2");
  if (s2Btn) {
    s2Btn.addEventListener("click", () => {
      const expA = missionData.obsPointA.rawDeg - missionData.obsPointA.truckDeviation;
      const expB = missionData.obsPointB.rawDeg - missionData.obsPointB.truckDeviation;
      const dist = Math.hypot(state.pinX - missionData.targetGrid.xPct, state.pinY - missionData.targetGrid.yPct);
      if (Math.abs(state.bearingA - expA) <= 3 && Math.abs(state.bearingB - expB) <= 3 && dist <= missionData.targetGrid.tolerancePct) {
        state.stage2Solved = true;
        save();
      } else {
        showNotice(lang === "da" ? "Pejlingen rammer ikke skæringspunktet." : "Bearing does not match intersection.");
      }
    });
  }
  if (state.stage1Solved && state.stage2Solved) onComplete();
}
