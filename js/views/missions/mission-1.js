import "../../game-timer.js";
import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission1(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(1, "FITTING");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m1_v41_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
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
  }));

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
  const peakAzA = 48;
  const peakAzB = 102;
  const activePeakAz = activePostKey === "B" ? peakAzB : peakAzA;
  const rawAngle = activePostKey === "B" ? Number(state.loopAngleB) : Number(state.loopAngleA);
  const curLoopAngle = Number.isFinite(rawAngle) ? rawAngle : 0;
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
            <li>${lang === "da" ? "<strong>39,5 MHz:</strong> Esbjerg Kystradio • <strong>42,5 MHz:</strong> Würzburg-radar (Fitting) • <strong>45,0 MHz:</strong> Flyvepladsens ledefyr." : "<strong>39.5 MHz:</strong> Esbjerg Coastal Radio • <strong>42.5 MHz:</strong> Würzburg Radar (Fitting) • <strong>45.0 MHz:</strong> Airfield Beacon."}</li>
            <li>${lang === "da" ? "<strong>Magnetisk misvisning</strong> (fratrækkes aflæst kompasvinkel):" : "<strong>Magnetic deviation</strong> (subtract from raw compass bearing):"}</li>
            ${missionData.deviationTable.map((r) => `<li>${pick(r.heading)}: <strong>${r.dev}</strong></li>`).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Træk pejlestrålerne for Post A og Post B på generalstabskortet til deres korrigerede vinkler efter kompaspejling, vognens retning og misvisningstabellen, og indtast kortkvadratet hvor strålerne skærer hinanden."
          : "Drag the bearing rays for Post A and Post B on the staff map to their deviation-corrected angles, and enter the grid square where they cross."}</p>

        <div class="slider-pair">
          <label>Post A: <strong id="m1-ba-readout">${state.bearingA}°</strong>
            <input type="range" id="m1-ba" class="culvert-range-slider" min="15" max="155" value="${state.bearingA}">
          </label>
          <label>Post B: <strong id="m1-bb-readout">${state.bearingB}°</strong>
            <input type="range" id="m1-bb" class="culvert-range-slider" min="15" max="155" value="${state.bearingB}">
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
            <line id="m1-ray-a" x1="258" y1="335" x2="${258 + Math.sin(Number(state.bearingA) * Math.PI / 180) * 380}" y2="${335 - Math.cos(Number(state.bearingA) * Math.PI / 180) * 380}" stroke="#2b3d54" stroke-width="2.8" stroke-dasharray="6 4"/>
            <line id="m1-ray-b" x1="125" y1="88" x2="${125 + Math.sin(Number(state.bearingB) * Math.PI / 180) * 380}" y2="${88 - Math.cos(Number(state.bearingB) * Math.PI / 180) * 380}" stroke="#8a241c" stroke-width="2.8" stroke-dasharray="6 4"/>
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
          ? "Drej pejlerammen ved Post A og Post B for at finde signal-toppen, og meld kompasvinkler samt vognens retning videre til kortføreren."
          : "Rotate the loop antenna at Post A and Post B to find the signal peak, and report compass bearings plus truck orientation to the map plotter."}</p>

        <div class="df-instrument-cabinet">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-sm ${activePostKey === "A" ? "btn-primary" : "btn-muted"}" data-df-post="A">Post A</button>
              <button type="button" class="btn btn-sm ${activePostKey === "B" ? "btn-primary" : "btn-muted"}" data-df-post="B">Post B</button>
            </div>
            <span style="font-family:'Special Elite',monospace;font-size:0.75rem;color:#cfd6ca;">
              ${lang === "da" ? "WÜRZBURG-RADAR • PEJLERAMME" : "WÜRZBURG RADAR • LOOP DF"}
            </span>
          </div>

          <div class="df-controls-grid">
            <div class="df-station-panel">
              <svg viewBox="0 0 150 132" style="width:136px;height:120px;display:block;margin:0 auto;">
                <circle cx="75" cy="64" r="46" fill="#14171b" stroke="#5b6270" stroke-width="2"/>
                <text x="75" y="13" text-anchor="middle" font-size="8.5" fill="#c8c2b2" font-family="monospace">N</text>
                <text x="75" y="122" text-anchor="middle" font-size="8.5" fill="#c8c2b2" font-family="monospace">S</text>
                <text x="134" y="67" text-anchor="middle" font-size="8.5" fill="#c8c2b2" font-family="monospace">Ø</text>
                <text x="16" y="67" text-anchor="middle" font-size="8.5" fill="#c8c2b2" font-family="monospace">V</text>

                <g id="m1-loop-svg-group" transform="translate(75,64) rotate(${curLoopAngle})">
                  <rect x="-22" y="-15" width="44" height="30" rx="3" fill="none" stroke="${lockedPeak ? "#4ade80" : "#fce18b"}" stroke-width="3"/>
                  <line x1="0" y1="-26" x2="0" y2="26" stroke="${lockedPeak ? "#4ade80" : "#fce18b"}" stroke-width="1.8" stroke-dasharray="3 2"/>
                </g>
                <circle cx="75" cy="64" r="4" fill="#e05347"/>
              </svg>
              <div style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#fce18b;">
                ${lang === "da" ? "Kompaspejling:" : "Compass bearing:"} <span id="m1-loop-deg-txt">${curLoopAngle}°</span>
              </div>
              <div style="font-size:0.76rem;color:#d6d0c0;margin-top:3px;">
                ${lang === "da" ? activePostSpec.noseDa : activePostSpec.noseEn}
              </div>
            </div>

            <div style="min-height:132px;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <label style="font-family:'Special Elite',monospace;font-size:0.78rem;display:block;margin-bottom:4px;">
                  ${lang === "da" ? `Drej pejlerammen ved Post ${activePostKey}:` : `Rotate loop at Post ${activePostKey}:`}
                </label>
                <input type="range" id="m1-loop-slider" class="culvert-range-slider" min="0" max="175" step="1" value="${curLoopAngle}">
              </div>

              <div style="margin-top:8px;">
                <div style="display:flex;justify-content:space-between;font-family:'Special Elite',monospace;font-size:0.74rem;">
                  <span>${lang === "da" ? "SIGNALSTYRKE:" : "SIGNAL PEAK:"}</span>
                  <span id="m1-sig-pct" style="color:${lockedPeak ? "#4ade80" : "#fce18b"};">${signalPct}%</span>
                </div>
                <div class="df-signal-meter">
                  <div id="m1-sig-bar" class="df-signal-fill" style="width:${signalPct}%;"></div>
                </div>
              </div>

              <div id="m1-df-readout" style="margin-top:8px;min-height:38px;font-size:0.8rem;line-height:1.35;color:#e6e0d0;">
                ${lockedPeak
                  ? `<strong style="color:#9ee8a6;">✓ ${lang === "da" ? "Kraftigt pejlesignal – aflæs vinkel & vognretning" : "Strong bearing peak — read angle & truck nose"}</strong>`
                  : (lang === "da"
                    ? "Drej pejlerammen og find signal-toppen for hver post."
                    : "Turn the loop antenna to find the signal peak for each post.")}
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
        showNotice(lang === "da"
          ? "Mindst én af sækkene i ovnen er fugtig – generatorovnen soder til!"
          : "At least one sack in the hopper is damp — the gasifier tars up!");
      } else {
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
        showNotice(lang === "da"
          ? "De to valgte spor hænger ikke sammen hele vejen fra Fitting til Kolding."
          : "The two chosen tracks do not form a connected route from Fitting to Kolding.");
      } else {
        showNotice(lang === "da"
          ? "Den valgte rute passerer forbi en tysk hundepatrulje – tjek notatet fra skovfogeden."
          : "Selected route crosses a German dog patrol — check the forester's note.");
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

  if (ba) {
    ba.addEventListener("input", () => {
      const val = Number(ba.value);
      state.bearingA = val;
      if (baReadout) baReadout.textContent = `${val}°`;
      if (rayA) {
        rayA.setAttribute("x2", String(258 + Math.sin((val * Math.PI) / 180) * 380));
        rayA.setAttribute("y2", String(335 - Math.cos((val * Math.PI) / 180) * 380));
      }
    });
    ba.addEventListener("change", () => saveQuiet());
  }

  if (bb) {
    bb.addEventListener("input", () => {
      const val = Number(bb.value);
      state.bearingB = val;
      if (bbReadout) bbReadout.textContent = `${val}°`;
      if (rayB) {
        rayB.setAttribute("x2", String(125 + Math.sin((val * Math.PI) / 180) * 380));
        rayB.setAttribute("y2", String(88 - Math.cos((val * Math.PI) / 180) * 380));
      }
    });
    bb.addEventListener("change", () => saveQuiet());
  }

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


  const loopSlider = container.querySelector("#m1-loop-slider");
  const loopGroup = container.querySelector("#m1-loop-svg-group");
  const loopDegTxt = container.querySelector("#m1-loop-deg-txt");
  const sigPctEl = container.querySelector("#m1-sig-pct");
  const sigBarEl = container.querySelector("#m1-sig-bar");
  const dfReadoutEl = container.querySelector("#m1-df-readout");

  if (loopSlider) {
    loopSlider.addEventListener("input", () => {
      const deg = Number(loopSlider.value);
      const safeDeg = Number.isFinite(deg) ? deg : 0;
      if (activePostKey === "B") state.loopAngleB = safeDeg;
      else state.loopAngleA = safeDeg;

      if (loopGroup) loopGroup.setAttribute("transform", `translate(75,64) rotate(${safeDeg})`);
      if (loopDegTxt) loopDegTxt.textContent = `${safeDeg}°`;

      const targetAz = activePostKey === "B" ? 102 : 48;
      const diff = Math.abs(safeDeg - targetAz);
      const pct = Math.max(0, Math.min(100, Math.round((1 - diff / 45) * 100)));
      const isPeak = diff <= 2;

      if (sigPctEl) {
        sigPctEl.textContent = `${pct}%`;
        sigPctEl.style.color = isPeak ? "#4ade80" : "#fce18b";
      }
      if (sigBarEl) sigBarEl.style.width = `${pct}%`;
      if (dfReadoutEl) {
        dfReadoutEl.innerHTML = isPeak
          ? `<strong style="color:#9ee8a6;">✓ ${lang === "da" ? "Kraftigt pejlesignal – aflæs vinkel & vognretning" : "Strong bearing peak — read angle & truck nose"}</strong>`
          : (lang === "da"
            ? "Drej pejlerammen og find signal-toppen for hver post."
            : "Turn the loop antenna to find the signal peak for each post.");
      }
    });
    loopSlider.addEventListener("change", () => saveQuiet());
  }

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
