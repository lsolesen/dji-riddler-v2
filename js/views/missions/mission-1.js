import { addPenaltySeconds } from "../../game-timer.js";
import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission1(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(1, "FITTING");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m1_v41_${char.id}`;

  const defaultState = {
    hopperIds: [],
    selectedSackId: null,
    pickedTracks: [],
    myS1Solved: false,
    stage2Unlocked: false,
    dfPost: "A",
    loopAngleA: 25,
    loopAngleB: 65,
    bearingA: 55,
    bearingB: 90,
    gridInput: "",
    myS2Solved: false
  };
  let parsedState = {};
  try {
    const rawSaved = localStorage.getItem(storageKey);
    if (rawSaved) parsedState = JSON.parse(rawSaved) || {};
  } catch {}
  const state = {
    ...defaultState,
    ...parsedState,
    hopperIds: Array.isArray(parsedState.hopperIds) ? parsedState.hopperIds : [],
    pickedTracks: Array.isArray(parsedState.pickedTracks) ? parsedState.pickedTracks : [],
    loopAngleA: Number.isFinite(Number(parsedState.loopAngleA)) ? Number(parsedState.loopAngleA) : 25,
    loopAngleB: Number.isFinite(Number(parsedState.loopAngleB)) ? Number(parsedState.loopAngleB) : 65,
    bearingA: Number.isFinite(Number(parsedState.bearingA)) ? Number(parsedState.bearingA) : 55,
    bearingB: Number.isFinite(Number(parsedState.bearingB)) ? Number(parsedState.bearingB) : 90
  };

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission1(container, char, missionData, onComplete);
  };

  const saveQuiet = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  };

  const hopperSacks = missionData.coneSacks.filter((s) => state.hopperIds.includes(s.id));
  const benchSacks = missionData.coneSacks.filter((s) => !state.hopperIds.includes(s.id));
  const totalHopperKm = hopperSacks.reduce((acc, s) => acc + s.kmRange, 0);

  const cols = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
  const rows = ["1", "2", "3", "4", "5", "6"];

  const activePostKey = state.dfPost === "B" ? "B" : "A";
  const activePostSpec = missionData.dfPosts[activePostKey] || missionData.dfPosts.A;
  const truckHeadingDeg = activePostKey === "B" ? 135 : 270; // 270° = VEST (venstre), 135° = SYDØST (nederst th.)
  const peakAzA = 48;
  const peakAzB = 102;
  const activePeakAz = activePostKey === "B" ? peakAzB : peakAzA;
  const rawAngle = activePostKey === "B" ? Number(state.loopAngleB) : Number(state.loopAngleA);
  const curLoopAngle = Number.isFinite(rawAngle) ? Math.max(0, Math.min(179, Math.round(rawAngle))) : 0;
  const safeBearingA = Number.isFinite(Number(state.bearingA)) ? Number(state.bearingA) : 55;
  const safeBearingB = Number.isFinite(Number(state.bearingB)) ? Number(state.bearingB) : 90;
  const angleDiff = Math.abs(curLoopAngle - activePeakAz);
  const alignedRatio = Math.max(0, Math.min(1, 1 - angleDiff / 45));
  const signalPct = Math.round(alignedRatio * 100);
  const lockedPeak = angleDiff <= 2;

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • GENERATOROVN, GRANKOGLER & SKOVSPOR VED FITTING" : "STAGE 1 • GASIFIER HOPPER, CONES & FITTING TRACKS"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "TELEFONNOTAT FRA SKOVFOGEDEN VED FITTING" : "TELEPHONE NOTE FROM THE FORESTER AT FITTING"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Tyske hundepatruljer afspærrer i eftermiddag <strong>Brandlinje Vest</strong>, <strong>Spor Nord om Mosen</strong> og <strong>Korsvejen v. Bækken</strong>." : "German dog patrols block <strong>West Firebreak</strong>, <strong>North Bog Track</strong> and <strong>Creek Crossroads</strong> this afternoon."}</li>
            <li>${lang === "da" ? "Generatorovnen skal fodres med to <strong>tørre</strong> sække kogler, hvis samlede brændværdi rækker til hele ruten mod Kolding." : "The gasifier must be loaded with two <strong>dry</strong> cone sacks whose combined fuel range covers the full route toward Kolding."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Generatorovnen kræver tørt brændsel og tilstrækkelig rækkevidde til turen – sæt de to rette sække i brændkammeret, før turen går videre."
          : "Drag two dry sacks into the gasifier hopper based on forest-floor moisture and the total route distance."}</p>

        <div class="gasifier-rig-board">
          <div class="gasifier-top-row">
            <div class="gasifier-hopper-zone" data-hopper-zone="GASIFIER">
              <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.16);padding-bottom:4px;">
                <span style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#fce18b;">
                  🔥 ${lang === "da" ? "GENERATOROVN (2 SÆKKE)" : "GASIFIER HOPPER (2 SACKS)"}
                </span>
                <small style="font-family:'Special Elite',monospace;color:#d6d0c0;">${hopperSacks.length} / 2</small>
              </div>
              ${hopperSacks.length
                ? hopperSacks.map((s) => `
                  <div class="cone-sack-card ${state.selectedSackId === s.id ? "selected-crate" : ""}" data-drag-sack="${s.id}">
                    <div class="cone-sack-top">
                      <strong>${s.code}</strong>
                      <span>${s.kmRange} km</span>
                    </div>
                    <small style="color:#555046;">${pick(s.label)}</small>
                  </div>
                `).join("")
                : `<span class="chamber-empty-hint">${lang === "da" ? "Slip kogle-sække i brændkammeret" : "Drop cone sacks into hopper"}</span>`}
            </div>

            <div class="gasifier-gauge-box">
              <div>
                <span style="font-family:'Special Elite',monospace;font-size:0.75rem;color:#b8b2a4;display:block;">
                  ${lang === "da" ? "LADET BRÆNDVÆRDI I OVNEN" : "LOADED HOPPER RANGE"}
                </span>
                <div class="freq-readout" style="margin-top:4px;">${totalHopperKm} km</div>
              </div>
              <div style="font-size:0.8rem;line-height:1.38;color:#e2dccb;margin-top:8px;">
                ${lang === "da"
                  ? "Krav: 2 tørre sække, der tilsammen dækker hele den valgte skovrute."
                  : "Requirement: 2 dry sacks reaching the full distance of the chosen forest route."}
              </div>
            </div>
          </div>

          <div class="dnd-staging-pool" data-hopper-zone="DEPOT">
            <span class="dnd-pool-title">${lang === "da" ? "KOGLE-SÆKKE (TRÆK TIL GENERATOROVNEN):" : "CONE SACKS (DRAG TO GASIFIER HOPPER):"}</span>
            <div class="dnd-cards-wrap">
              ${benchSacks.map((s) => `
                <div class="cone-sack-card ${state.selectedSackId === s.id ? "selected-crate" : ""}" data-drag-sack="${s.id}">
                  <div class="cone-sack-top">
                    <strong>${s.code}</strong>
                    <span>${s.kmRange} km</span>
                  </div>
                  <small style="color:#555046;">${pick(s.label)}</small>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-m1-clr-hopper" class="btn btn-sm btn-muted">${lang === "da" ? "Tøm ovnen" : "Empty hopper"}</button>
          <button type="button" id="btn-m1-loft-s1" class="btn btn-primary">${lang === "da" ? "TÆND GENERATOREN" : "LIGHT GASIFIER"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVBUND, KOGLER & RUTELÆNGDE • FITTING" : "FOREST FLOOR, CONES & ROUTE LENGTH • FITTING"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>Fugtige sække:</strong> Sæk 14 og Sæk 22 ligger i våde lavninger og soder ovnen til." : "<strong>Damp sacks:</strong> Sack 14 and Sack 22 lie in wet hollows and tar up the gasifier."}</li>
            <li>${lang === "da" ? "<strong>Tørre sække:</strong> Sæk 19, Sæk 27 og Sæk 31 ligger tørre – ruten gennem distriktet mod Kolding måler <strong>110 km</strong>." : "<strong>Dry sacks:</strong> Sack 19, Sack 27, and Sack 31 lie dry — the district route toward Kolding measures <strong>110 km</strong>."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Vælg to sammenhængende skovspor fra Fitting mod Kolding på kortet, så I kommer igennem uden at løbe ind i tyske patruljer."
          : "Tap two connected tracks from Fitting to Kolding on the map below (avoiding tracks blocked by German dog patrols)."}</p>

        <div class="tactical-map-frame" style="margin-bottom:10px;">
          <svg viewBox="0 0 540 218" class="tactical-map-svg">
            <rect x="0" y="0" width="540" height="218" fill="#1e251f"/>
            <text x="270" y="17" text-anchor="middle" font-size="8.8" fill="#c7d4c8" font-family="monospace">${lang === "da" ? "FITTING → KOLDING • SAMMENHÆNGENDE SKOVSPOR" : "FITTING → KOLDING • CONNECTED FOREST TRACKS"}</text>

            ${missionData.tracks.map((tr) => {
              const picked = state.pickedTracks.includes(tr.id);
              const lineColor = picked ? "#4ade80" : "#88998a";
              const pillW = 128;
              return `<g class="fitting-map-node" data-track-id="${tr.id}">
                <line x1="${tr.x1}" y1="${tr.y1}" x2="${tr.x2}" y2="${tr.y2}" stroke="${lineColor}" stroke-width="${picked ? 5 : 2.8}" stroke-linecap="round"/>
                <rect class="track-pill-bg" x="${tr.lx - pillW / 2}" y="${tr.ly - 9}" width="${pillW}" height="16" rx="3" fill="${picked ? "#17331d" : "#121613"}" stroke="${picked ? "#4ade80" : "#566158"}" stroke-width="1.2"/>
                <text x="${tr.lx}" y="${tr.ly + 2}" text-anchor="middle" font-size="8.1" fill="${picked ? "#d9fbe0" : "#ece6d6"}" font-family="monospace">${pick(tr.name)} (${tr.km}km)</text>
              </g>`;
            }).join("")}

            <!-- Knudepunkter -->
            <circle cx="62" cy="114" r="6.5" fill="#fce18b" stroke="#181b18" stroke-width="1.8"/>
            <text x="62" y="132" text-anchor="middle" font-size="8.5" fill="#fce18b" font-family="monospace">FITTING</text>

            <circle cx="196" cy="44" r="4.5" fill="#d8d2c2"/>
            <circle cx="206" cy="158" r="5" fill="#d8d2c2"/>
            <circle cx="344" cy="182" r="4.5" fill="#d8d2c2"/>

            <circle cx="478" cy="114" r="6.5" fill="#fce18b" stroke="#181b18" stroke-width="1.8"/>
            <text x="478" y="132" text-anchor="middle" font-size="8.5" fill="#fce18b" font-family="monospace">KOLDING</text>
          </svg>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-family:'Special Elite',monospace;font-size:0.8rem;">
            ${lang === "da" ? "Valgte spor:" : "Selected tracks:"}
            <strong>${state.pickedTracks.length
              ? state.pickedTracks.map((tid) => {
                  const tObj = missionData.tracks.find((x) => x.id === tid);
                  return tObj ? `${pick(tObj.name)} (${tObj.km} km)` : tid;
                }).join(" → ")
              : (lang === "da" ? "(klik 2 spor på kortet)" : "(tap 2 tracks on map)")}</strong>
          </span>
          <button type="button" id="btn-m1-sieg-s1" class="btn btn-primary">${lang === "da" ? "LÅS SKOVRUTE" : "LOCK FOREST ROUTE"}</button>
        </div>
      `) : `
        <div>
          <p class="solved-note">${lang === "da"
            ? "Generatorovnen kører på tørre kogler, og vognen følger de frie spor mod Kolding."
            : "The gasifier runs on dry cones and the truck follows the clear tracks toward Kolding."}</p>
          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? "<strong>Rute & brændselsmål:</strong> Samlet rute = 110 km • Tørre sække valgt i ovnen: Sæk 19 (62 km) &amp; Sæk 27 (56 km) = 118 km."
                : "<strong>Route & fuel target:</strong> Total route = 110 km • Dry sacks in hopper: Sack 19 (62 km) &amp; Sack 27 (56 km) = 118 km.")
              : (lang === "da"
                ? "<strong>Valgte spor & fugt:</strong> Sæk 19, 27 &amp; 31 er tørre • Spor: Hjulsporet ved Stenhøj (58 km) + Gammel Tørvevej (52 km)."
                : "<strong>Selected tracks & moisture:</strong> Sacks 19, 27 &amp; 31 are dry • Tracks: Stenhøj Wheel Track (58 km) + Old Peat Road (52 km).")}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m1-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1-detaljer igen" : "Reopen Stage 1 view"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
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
            <li>${lang === "da" ? "<strong>Magnetisk misvisning</strong> (fratrækkes aflæst kompasvinkel):" : "<strong>Magnetic deviation</strong> (subtract from raw compass bearing):"}</li>
            ${missionData.deviationTable.map((r) => `<li>${pick(r.heading)}: <strong>${r.dev}</strong></li>`).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Træk pejlestrålerne for Post A og Post B på generalstabskortet til deres korrigerede vinkler efter kompaspejling, vognens retning og misvisningstabellen, og indtast kortkvadratet hvor strålerne skærer hinanden."
          : "Drag the bearing rays for Post A and Post B on the staff map to their deviation-corrected angles, and enter the grid square where they cross."}</p>

        <div class="slider-pair">
          <label>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span>Post A: <strong id="m1-ba-readout">${safeBearingA}°</strong></span>
              <span style="display:inline-flex;gap:4px;">
                <button type="button" class="btn btn-sm btn-muted" data-step-ba="-1" style="padding:2px 8px;">−1°</button>
                <button type="button" class="btn btn-sm btn-muted" data-step-ba="1" style="padding:2px 8px;">+1°</button>
              </span>
            </div>
            <input type="range" id="m1-ba" class="culvert-range-slider" min="15" max="155" value="${safeBearingA}">
          </label>
          <label>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span>Post B: <strong id="m1-bb-readout">${safeBearingB}°</strong></span>
              <span style="display:inline-flex;gap:4px;">
                <button type="button" class="btn btn-sm btn-muted" data-step-bb="-1" style="padding:2px 8px;">−1°</button>
                <button type="button" class="btn btn-sm btn-muted" data-step-bb="1" style="padding:2px 8px;">+1°</button>
              </span>
            </div>
            <input type="range" id="m1-bb" class="culvert-range-slider" min="15" max="155" value="${safeBearingB}">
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
            <line id="m1-ray-a" x1="258" y1="335" x2="${258 + Math.sin(safeBearingA * Math.PI / 180) * 380}" y2="${335 - Math.cos(safeBearingA * Math.PI / 180) * 380}" stroke="#2b3d54" stroke-width="2.8" stroke-dasharray="6 4"/>
            <line id="m1-ray-b" x1="125" y1="88" x2="${125 + Math.sin(safeBearingB * Math.PI / 180) * 380}" y2="${88 - Math.cos(safeBearingB * Math.PI / 180) * 380}" stroke="#8a241c" stroke-width="2.8" stroke-dasharray="6 4"/>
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
          ? "Drej pejlerammen ved Post A og Post B for at finde signal-toppen og find kompasvinklerne og vognens retning."
          : "Rotate the loop antenna at Post A and Post B to find the signal peak, and report compass bearings plus truck orientation to the map plotter."}</p>

        <div class="df-instrument-cabinet">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-sm ${activePostKey === "A" ? "btn-primary" : "btn-muted"}" data-df-post="A">Post A</button>
              <button type="button" class="btn btn-sm ${activePostKey === "B" ? "btn-primary" : "btn-muted"}" data-df-post="B">Post B</button>
            </div>
            <span style="font-family:'Special Elite',monospace;font-size:0.75rem;color:#cfd6ca;">
              ${lang === "da" ? "WÜRZBURG-RADAR • PEJLERAMME (0–179°)" : "WÜRZBURG RADAR • LOOP DF (0–179°)"}
            </span>
          </div>

          <div class="df-controls-grid">
            <div class="df-station-panel">
              <svg viewBox="0 0 176 164" style="width:166px;height:154px;display:block;margin:0 auto;">
                <!-- Ydre kompasring -->
                <circle cx="88" cy="82" r="62" fill="#14171b" stroke="#5b6270" stroke-width="2"/>
                <circle cx="88" cy="82" r="52" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1" stroke-dasharray="2 4"/>
                <text x="88" y="14" text-anchor="middle" font-size="10" font-weight="bold" fill="#e6e0d0" font-family="monospace">N</text>
                <text x="88" y="157" text-anchor="middle" font-size="10" font-weight="bold" fill="#e6e0d0" font-family="monospace">S</text>
                <text x="162" y="86" text-anchor="middle" font-size="10" font-weight="bold" fill="#e6e0d0" font-family="monospace">Ø</text>
                <text x="14" y="86" text-anchor="middle" font-size="10" font-weight="bold" fill="#e6e0d0" font-family="monospace">V</text>

                <!-- Generatorbil set oppefra: kølerhjelm + forlygter + pil peger i vognens kørselsretning -->
                <g transform="translate(88,82) rotate(${truckHeadingDeg})">
                  <rect x="-11" y="2" width="22" height="24" rx="2.5" fill="#2d3b2e" stroke="#7c967e" stroke-width="1.4"/>
                  <rect x="-9.5" y="-15" width="19" height="17" rx="2" fill="#3d523f" stroke="#9ec4a1" stroke-width="1.4"/>
                  <rect x="-7" y="-22" width="14" height="7" rx="2" fill="#546e56" stroke="#b9e0bc" stroke-width="1.3"/>
                  <circle cx="-5.5" cy="-22.5" r="2" fill="#fce18b"/>
                  <circle cx="5.5" cy="-22.5" r="2" fill="#fce18b"/>
                  <line x1="0" y1="-25" x2="0" y2="-45" stroke="#60a5fa" stroke-width="2.2" stroke-linecap="round"/>
                  <polygon points="0,-50 -4.5,-42 4.5,-42" fill="#60a5fa"/>
                </g>

                <!-- Drejbar pejleramme oven på vognen (neutral guld/rav farve, så spilleren selv aflæser toppen på signalmåleren) -->
                <g id="m1-loop-svg-group" transform="translate(88,82) rotate(${curLoopAngle})">
                  <rect x="-25" y="-14" width="50" height="28" rx="3" fill="none" stroke="#fce18b" stroke-width="2.8"/>
                  <line x1="0" y1="-34" x2="0" y2="34" stroke="#fce18b" stroke-width="1.8" stroke-dasharray="3 2"/>
                  <polygon points="0,-38 -4,-30 4,-30" fill="#fce18b"/>
                </g>
                <circle cx="88" cy="82" r="3.5" fill="#e05347"/>
              </svg>

              <div style="font-family:'Special Elite',monospace;font-size:0.82rem;color:#fce18b;margin-top:2px;">
                ${lang === "da" ? "Pejlevinkel:" : "Bearing:"} <strong id="m1-loop-deg-txt">${curLoopAngle}°</strong>
              </div>
              <div style="display:inline-block;margin-top:4px;padding:3px 8px;border-radius:4px;background:rgba(96,165,250,0.16);border:1px solid rgba(96,165,250,0.45);font-size:0.75rem;color:#bfdbfe;">
                🚛 ${lang === "da" ? activePostSpec.noseDa : activePostSpec.noseEn}
              </div>
            </div>

            <div style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div style="background:rgba(0,0,0,0.24);border:1px solid rgba(255,255,255,0.12);border-radius:6px;padding:10px 8px;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;text-align:center;">
                  <div>
                    <span style="font-family:'Special Elite',monospace;font-size:0.71rem;color:#d6d0c0;display:block;margin-bottom:5px;">
                      ${lang === "da" ? "GROV (10°)" : "COARSE (10°)"}
                    </span>
                    <button type="button" id="m1-coarse-knob" class="bakelite-knob-btn" style="touch-action:none;padding:4px;" title="${lang === "da" ? "Drej med fingeren (10° trin) eller tryk" : "Drag with finger (10° steps) or tap"}">
                      <svg viewBox="0 0 112 112" style="width:104px;height:104px;display:block;margin:0 auto;">
                        <circle cx="56" cy="56" r="50" fill="#171210" stroke="#8a6d4f" stroke-width="2.5"/>
                        ${Array.from({ length: 18 }, (_, i) => i * 20).map((tick) => {
                          const rad = ((tick - 90) * Math.PI) / 180;
                          const isMajor = tick % 60 === 0;
                          const x1 = 56 + Math.cos(rad) * (isMajor ? 39 : 41.5);
                          const y1 = 56 + Math.sin(rad) * (isMajor ? 39 : 41.5);
                          const x2 = 56 + Math.cos(rad) * 47.5;
                          const y2 = 56 + Math.sin(rad) * 47.5;
                          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isMajor ? "#fce18b" : "#b8a88a"}" stroke-width="${isMajor ? "2.1" : "1.4"}"/>`;
                        }).join("")}
                        <circle cx="56" cy="56" r="36" fill="#2b211c" stroke="#524138" stroke-width="1.5"/>
                        <g id="m1-coarse-pointer" transform="translate(56,56) rotate(${curLoopAngle * 2})">
                          <line x1="0" y1="-34" x2="0" y2="-13" stroke="#fce18b" stroke-width="4" stroke-linecap="round"/>
                          <circle cx="0" cy="-28" r="3" fill="#fce18b"/>
                        </g>
                        <text id="m1-coarse-txt" x="56" y="60" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#f3ebd8" font-family="monospace">${Math.floor(curLoopAngle / 10) * 10}°</text>
                      </svg>
                    </button>
                  </div>

                  <div>
                    <span style="font-family:'Special Elite',monospace;font-size:0.71rem;color:#d6d0c0;display:block;margin-bottom:5px;">
                      ${lang === "da" ? "FINTUNING (1°)" : "FINE-TUNE (1°)"}
                    </span>
                    <button type="button" id="m1-fine-knob" class="bakelite-knob-btn" style="touch-action:none;padding:4px;" title="${lang === "da" ? "Drej med fingeren (1° trin) eller tryk" : "Drag with finger (1° steps) or tap"}">
                      <svg viewBox="0 0 112 112" style="width:104px;height:104px;display:block;margin:0 auto;">
                        <circle cx="56" cy="56" r="50" fill="#171210" stroke="#6c7a89" stroke-width="2.5"/>
                        ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((tick) => {
                          const rad = ((tick - 90) * Math.PI) / 180;
                          const x1 = 56 + Math.cos(rad) * 41;
                          const y1 = 56 + Math.sin(rad) * 41;
                          const x2 = 56 + Math.cos(rad) * 47;
                          const y2 = 56 + Math.sin(rad) * 47;
                          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#9cb0c4" stroke-width="1.6"/>`;
                        }).join("")}
                        <circle cx="56" cy="56" r="36" fill="#222830" stroke="#465261" stroke-width="1.5"/>
                        <g id="m1-fine-pointer" transform="translate(56,56) rotate(${(curLoopAngle % 10) * 36})">
                          <line x1="0" y1="-34" x2="0" y2="-13" stroke="#93c5fd" stroke-width="4" stroke-linecap="round"/>
                          <circle cx="0" cy="-28" r="3" fill="#93c5fd"/>
                        </g>
                        <text id="m1-fine-txt" x="56" y="60" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#dbeafe" font-family="monospace">+${curLoopAngle % 10}°</text>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;font-family:'Special Elite',monospace;font-size:0.78rem;margin-bottom:4px;">
                  <span>${lang === "da" ? "SIGNALSTYRKE:" : "SIGNAL STRENGTH:"}</span>
                  <strong id="m1-sig-pct" style="color:#fce18b;">${signalPct}%</strong>
                </div>
                <div class="df-signal-meter">
                  <div id="m1-sig-bar" class="df-signal-fill" style="width:${signalPct}%;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="dispatch-controls" style="margin-top:10px;">
          <input type="text" id="m1-grid-sieg" maxlength="3" class="code-input" value="${state.gridInput}" placeholder="${lang === "da" ? "Kortkvadrat (f.eks. C2)" : "Grid square (e.g. C2)"}">
          <button type="button" id="btn-m1-s2-sieg" class="btn btn-primary">${lang === "da" ? "BEKRÆFT MÅLKVADRAT" : "CONFIRM TARGET GRID"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Würzburg-radaren ved Fitting er krydspejlet i kvadrat G4 og meldt videre til London."
        : "The Würzburg radar near Fitting is triangulated in grid G4 and reported to London."}</p>`}
    </div>` : ""}
  </div>`;

  const reopenBtn = container.querySelector("#btn-m1-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
          state.myS1Solved = false;
      save();
    });
  }

  const moveSack = (sid, zone) => {
    if (!sid || !zone) return;
    if (zone === "GASIFIER") {
      if (!state.hopperIds.includes(sid)) {
        if (state.hopperIds.length >= 2) {
          showNotice(lang === "da"
            ? "Generatorovnen rummer højst 2 kogle-sække ad gangen."
            : "The gasifier hopper holds at most 2 cone sacks at once.");
          return;
        }
        state.hopperIds = [...state.hopperIds, sid];
      }
    } else {
      state.hopperIds = state.hopperIds.filter((x) => x !== sid);
    }
    state.selectedSackId = null;
    save();
  };

  container.querySelectorAll("[data-drag-sack]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const sid = card.getAttribute("data-drag-sack");
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const clearHovers = () => {
        container.querySelectorAll("[data-hopper-zone]").forEach((z) => z.classList.remove("drag-hover"));
      };

      const findZoneAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest("[data-hopper-zone]") : null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 7) {
          dragging = true;
          ghost = document.createElement("div");
          ghost.className = "dnd-floating-ghost";
          ghost.textContent = `🌲 ${sid}`;
          document.body.appendChild(ghost);
        }
        if (dragging && ghost) {
          ev.preventDefault();
          ghost.style.left = `${ev.clientX}px`;
          ghost.style.top = `${ev.clientY}px`;
          clearHovers();
          const z = findZoneAt(ev.clientX, ev.clientY);
          if (z) z.classList.add("drag-hover");
        }
      };

      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        clearHovers();
        if (ghost) ghost.remove();

        if (dragging) {
          const z = findZoneAt(ev.clientX, ev.clientY);
          if (z) {
            moveSack(sid, z.getAttribute("data-hopper-zone"));
          }
        } else {
          state.selectedSackId = state.selectedSackId === sid ? null : sid;
          save();
        }
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  container.querySelectorAll("[data-hopper-zone]").forEach((zEl) => {
    zEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-drag-sack]")) return;
      if (state.selectedSackId) {
        moveSack(state.selectedSackId, zEl.getAttribute("data-hopper-zone"));
      }
    });
  });

  const clrHopperBtn = container.querySelector("#btn-m1-clr-hopper");
  if (clrHopperBtn) {
    clrHopperBtn.addEventListener("click", () => {
      state.hopperIds = [];
      state.selectedSackId = null;
      save();
    });
  }

  const loftS1Btn = container.querySelector("#btn-m1-loft-s1");
  if (loftS1Btn) {
    loftS1Btn.addEventListener("click", () => {
      const pickedObjs = missionData.coneSacks.filter((s) => state.hopperIds.includes(s.id));
      const allDry = pickedObjs.length === 2 && pickedObjs.every((s) => s.dry);
      const kmSum = pickedObjs.reduce((acc, s) => acc + s.kmRange, 0);
      const exactSet = state.hopperIds.length === 2 &&
        missionData.correctSacks.every((id) => state.hopperIds.includes(id));

      if (allDry && kmSum >= missionData.requiredRouteKm && exactSet) {
        state.myS1Solved = true;
        save();
      } else if (pickedObjs.length === 2 && !allDry) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Mindst én af sækkene i ovnen er fugtig – generatorovnen soder til!"
          : "At least one sack in the hopper is damp — the gasifier tars up!");
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Vælg to tørre sække, hvis samlede rækkevidde når mindst 110 km til ruten."
          : "Select two dry sacks whose combined range reaches at least 110 km for the route.");
      }
    });
  }

  container.querySelectorAll("[data-track-id]").forEach((nodeEl) => {
    nodeEl.addEventListener("click", () => {
      const id = nodeEl.getAttribute("data-track-id");
      if (state.pickedTracks.includes(id)) {
        state.pickedTracks = state.pickedTracks.filter((x) => x !== id);
      } else if (state.pickedTracks.length < 2) {
        state.pickedTracks = [...state.pickedTracks, id];
      } else {
        state.pickedTracks = [state.pickedTracks[1], id];
      }
      save();
    });
  });

  const siegS1Btn = container.querySelector("#btn-m1-sieg-s1");
  if (siegS1Btn) {
    siegS1Btn.addEventListener("click", () => {
      const trOk = state.pickedTracks.length === 2 &&
        missionData.correctTracks.every((id) => state.pickedTracks.includes(id));
      const reachesKolding = state.pickedTracks.length === 2 &&
        (
          (state.pickedTracks.includes("T_STENHOJ") && state.pickedTracks.includes("T_PEAT")) ||
          (state.pickedTracks.includes("T_BOG") && state.pickedTracks.includes("T_WEST"))
        );
      if (trOk) {
        state.myS1Solved = true;
        save();
      } else if (!reachesKolding) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "De to valgte spor hænger ikke sammen hele vejen fra Fitting til Kolding."
          : "The two chosen tracks do not form a connected route from Fitting to Kolding.");
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Den valgte rute passerer forbi en tysk hundepatrulje."
          : "Selected route crosses a German dog patrol.");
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
  const baReadout = container.querySelector("#m1-ba-readout");
  const bbReadout = container.querySelector("#m1-bb-readout");
  const rayA = container.querySelector("#m1-ray-a");
  const rayB = container.querySelector("#m1-ray-b");

  const applyBearingA = (raw) => {
    const val = Math.max(15, Math.min(155, Math.round(Number(raw) || 55)));
    state.bearingA = val;
    if (ba) ba.value = String(val);
    if (baReadout) baReadout.textContent = `${val}°`;
    if (rayA) {
      rayA.setAttribute("x2", String(258 + Math.sin((val * Math.PI) / 180) * 380));
      rayA.setAttribute("y2", String(335 - Math.cos((val * Math.PI) / 180) * 380));
    }
  };

  const applyBearingB = (raw) => {
    const val = Math.max(15, Math.min(155, Math.round(Number(raw) || 90)));
    state.bearingB = val;
    if (bb) bb.value = String(val);
    if (bbReadout) bbReadout.textContent = `${val}°`;
    if (rayB) {
      rayB.setAttribute("x2", String(125 + Math.sin((val * Math.PI) / 180) * 380));
      rayB.setAttribute("y2", String(88 - Math.cos((val * Math.PI) / 180) * 380));
    }
  };

  if (ba) {
    ba.addEventListener("input", () => applyBearingA(ba.value));
    ba.addEventListener("change", () => saveQuiet());
  }
  container.querySelectorAll("[data-step-ba]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyBearingA(Number(state.bearingA) + Number(btn.getAttribute("data-step-ba")));
      saveQuiet();
    });
  });

  if (bb) {
    bb.addEventListener("input", () => applyBearingB(bb.value));
    bb.addEventListener("change", () => saveQuiet());
  }
  container.querySelectorAll("[data-step-bb]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyBearingB(Number(state.bearingB) + Number(btn.getAttribute("data-step-bb")));
      saveQuiet();
    });
  });

  const s2LoftBtn = container.querySelector("#btn-m1-s2-loft");
  if (s2LoftBtn) {
    s2LoftBtn.addEventListener("click", () => {
      const gVal = (container.querySelector("#m1-grid-loft").value || "").trim().toUpperCase();
      state.gridInput = gVal;
      const anglesOk = Math.abs(Number(state.bearingA) - missionData.targetBearings.a) <= 2 &&
        Math.abs(Number(state.bearingB) - missionData.targetBearings.b) <= 2;
      if (anglesOk && matchesCode(gVal, [missionData.targetGridSector])) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Pejlestrålerne eller kortkvadratet rammer ved siden af målet."
          : "Bearings or grid square miss the target installation.");
      }
    });
  }

  container.querySelectorAll("[data-df-post]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const gEl = container.querySelector("#m1-grid-sieg");
      if (gEl) state.gridInput = gEl.value;
      state.dfPost = btn.getAttribute("data-df-post");
      save();
    });
  });


  const updateLoopLiveUi = (rawDeg) => {
    const deg = ((Math.round(Number(rawDeg) || 0) % 180) + 180) % 180;
    if (activePostKey === "B") state.loopAngleB = deg;
    else state.loopAngleA = deg;

    const targetAz = activePostKey === "B" ? 102 : 48;
    const diff = Math.abs(deg - targetAz);
    const pct = Math.max(0, Math.min(100, Math.round((1 - diff / 45) * 100)));

    const loopGrp = container.querySelector("#m1-loop-svg-group");
    const loopDeg = container.querySelector("#m1-loop-deg-txt");
    const coarsePtr = container.querySelector("#m1-coarse-pointer");
    const coarseTxt = container.querySelector("#m1-coarse-txt");
    const finePtr = container.querySelector("#m1-fine-pointer");
    const fineTxt = container.querySelector("#m1-fine-txt");
    const sigPctEl = container.querySelector("#m1-sig-pct");
    const sigBarEl = container.querySelector("#m1-sig-bar");

    if (loopGrp) loopGrp.setAttribute("transform", `translate(88,82) rotate(${deg})`);
    if (loopDeg) loopDeg.textContent = `${deg}°`;
    if (coarsePtr) coarsePtr.setAttribute("transform", `translate(56,56) rotate(${deg * 2})`);
    if (coarseTxt) coarseTxt.textContent = `${Math.floor(deg / 10) * 10}°`;
    if (finePtr) finePtr.setAttribute("transform", `translate(56,56) rotate(${(deg % 10) * 36})`);
    if (fineTxt) fineTxt.textContent = `+${deg % 10}°`;
    if (sigPctEl) sigPctEl.textContent = `${pct}%`;
    if (sigBarEl) sigBarEl.style.width = `${pct}%`;
    return deg;
  };

  const bindRotaryKnob = (knobEl, mode) => {
    if (!knobEl) return;
    knobEl.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const gEl = container.querySelector("#m1-grid-sieg");
      if (gEl) state.gridInput = gEl.value;
      if (knobEl.setPointerCapture && e.pointerId !== undefined) {
        try { knobEl.setPointerCapture(e.pointerId); } catch {}
      }

      const rect = knobEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const startDeg = activePostKey === "B" ? Number(state.loopAngleB) : Number(state.loopAngleA);
      const startPointerDeg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      let moved = false;

      const onMove = (ev) => {
        const curPointerDeg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
        let delta = curPointerDeg - startPointerDeg;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        if (!moved && Math.abs(delta) < 3) return;
        moved = true;
        ev.preventDefault();

        if (mode === "COARSE") {
          // 360° finger sweep = 180° full antenna sweep, snapped to 10° steps + current fine offset
          const fineOffset = ((Math.round(startDeg) % 10) + 10) % 10;
          const baseTens = Math.floor(startDeg / 10) * 10;
          const steppedTens = baseTens + Math.round(delta / 20) * 10;
          updateLoopLiveUi(steppedTens + fineOffset);
        } else {
          // 36° finger sweep = 1° fine-tune step
          const stepped = Math.round(startDeg) + Math.round(delta / 24);
          updateLoopLiveUi(stepped);
        }
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (!moved) {
          const cur = activePostKey === "B" ? Number(state.loopAngleB) : Number(state.loopAngleA);
          updateLoopLiveUi(cur + (mode === "COARSE" ? 10 : 1));
        }
        saveQuiet();
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  };

  bindRotaryKnob(container.querySelector("#m1-coarse-knob"), "COARSE");
  bindRotaryKnob(container.querySelector("#m1-fine-knob"), "FINE");

  const s2SiegBtn = container.querySelector("#btn-m1-s2-sieg");
  if (s2SiegBtn) {
    s2SiegBtn.addEventListener("click", () => {
      const gVal = (container.querySelector("#m1-grid-sieg").value || "").trim().toUpperCase();
      state.gridInput = gVal;
      const peakAOk = Math.abs(Number(state.loopAngleA) - 48) <= 3;
      const peakBOk = Math.abs(Number(state.loopAngleB) - 102) <= 3;
      if (peakAOk && peakBOk && matchesCode(gVal, [missionData.targetGridSector])) {
              state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Kontrollér pejlerammens top-vinkler ved Post A og Post B samt kortkvadratet."
          : "Check loop antenna peaks at Post A and Post B, and the grid square.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) {
      onComplete();
  }
}
