import "../../game-timer.js";
import { showNotice } from "../../app.js";
import { addPenaltySeconds } from "../../game-timer.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

const VALVE_STOPS = ["DEG0", "DEG60", "DEG120"];

function stopLabel(st, lang) {
  if (lang === "da") {
    return st === "DEG0" ? "Vandret (0°)" : (st === "DEG60" ? "Skråt (60°)" : "Lodret (120°)");
  }
  return st === "DEG0" ? "Horizontal (0°)" : (st === "DEG60" ? "Angled (60°)" : "Vertical (120°)");
}

function stopAngle(st) {
  return st === "DEG0" ? 0 : (st === "DEG60" ? 60 : 120);
}

function signalLabel(sig, lang) {
  const mapDa = {
    GREEN: "Kort grøn",
    RED: "Lang rød",
    DARK: "Mørklagt pause",
    WHITE2: "Dobbelt hvid"
  };
  const mapEn = {
    GREEN: "Short green",
    RED: "Long red",
    DARK: "Dark pause",
    WHITE2: "Double white"
  };
  return (lang === "da" ? mapDa : mapEn)[sig] || sig;
}

export function initMission2(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(2, "SANDFILTER");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m2_v36_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    timeIdx: 0,
    siegTime: "17:30",
    coverInput: "",
    valves: { LEFT: "DEG0", MID: "DEG0", RIGHT: "DEG60" },
    pitDrained: false,
    crateAssign: {},
    selectedCrateId: null,
    myS1Solved: false,
    stage2Unlocked: false,
    activeTool: "RED",
    redFrom: "B1",
    redTo: "L14",
    greenFrom: "P2",
    greenTo: "L14",
    blackBlock: "T3",
    signalSeq: [],
    lastFlash: "",
    journalInput: "",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission2(container, char, missionData, onComplete);
  };

  const slot = missionData.schoolSchedule[state.timeIdx] || missionData.schoolSchedule[0];
  const cratesInZone = (z) => missionData.crates.filter((cr) => (state.crateAssign[cr.id] || "POOL") === z);

  // Switchboard SVG coordinates
  const leftJacks = [
    { id: "B1", y: 36, da: "B1: Torvet", en: "B1: Town Square", group: "TRUNK" },
    { id: "B2", y: 68, da: "B2: Skovboks", en: "B2: Forest Booth", group: "TRUNK" },
    { id: "B3", y: 100, da: "B3: Havnen", en: "B3: Harbor", group: "TRUNK" },
    { id: "P2", y: 140, da: "P2: Tidssignal", en: "P2: Speaking Clock", group: "TEST" },
    { id: "P4", y: 172, da: "P4: Optaget-tone", en: "P4: Busy Tone", group: "TEST" }
  ];
  const rightJacks = [
    { id: "L11", y: 48, da: "Lokal 11: Vagtchef", en: "Ext 11: Duty Chief" },
    { id: "L14", y: 98, da: "Lokal 14: Vogn 1", en: "Ext 14: Van 1" },
    { id: "L18", y: 148, da: "Lokal 18: Vogn 3", en: "Ext 18: Van 3 Garage" }
  ];
  const relayJacks = [
    { id: "T3", x: 112, da: "Kreds T3", en: "Relay T3" },
    { id: "T6", x: 204, da: "Kreds T6", en: "Relay T6" },
    { id: "T9", x: 296, da: "Kreds T9", en: "Relay T9" },
    { id: "T12", x: 388, da: "Kreds T12", en: "Relay T12" }
  ];

  const leftYMap = { B1: 36, B2: 68, B3: 100, P2: 140, P4: 172 };
  const rightYMap = { L11: 48, L14: 98, L18: 148 };
  const rY1 = leftYMap[state.redFrom] || 36;
  const rY2 = rightYMap[state.redTo] || 98;
  const gY1 = leftYMap[state.greenFrom] || 140;
  const gY2 = rightYMap[state.greenTo] || 98;

  const sp = missionData.switchboardSpec;
  const patchExact =
    state.redFrom === sp.redFrom &&
    state.redTo === sp.redTo &&
    state.greenFrom === sp.greenFrom &&
    state.greenTo === sp.greenTo &&
    state.blackBlock === sp.blackBlock;

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • SANDFILTERET, SLUSERNE & FRAGTBREVET" : "STAGE 1 • SAND FILTER, VALVES & WAYBILL"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <p class="small-instrux">${lang === "da"
          ? "På kanten af Nørreskoven ligger sandfilteret og skuret tæt op ad hverdagen på Den Jyske Idrætsskole – et sted, hvor det i virkeligheden var svært at være modstandsmand uden at vække opsigt. Find det rette tidspunkt og få styr på modtagerkvitteringen til skuret."
          : "The school's sand filter cleans pool water along the edge of Nørreskoven. The map below shows internal school activity only — not the forest path outside the fence. Set the unwatched drop time and log the stencil code of the harmless chalk crate on the shed receipt."}</p>

        <div class="campus-time-bar">
          <div class="campus-time-head">
            <span>${lang === "da" ? "SKOLENS INTERNE DAGSPROGRAM" : "INTERNAL SCHOOL SCHEDULE"}</span>
            <span class="campus-clock-pill">KL. ${slot.time}</span>
          </div>
          <input type="range" id="m2-time-slider" class="culvert-range-slider" min="0" max="${missionData.schoolSchedule.length - 1}" step="1" value="${state.timeIdx}" style="width:100%;">
          <div class="campus-activity-note">
            <strong>${slot.time}:</strong> ${pick(slot.note)}
          </div>
        </div>

        <div class="tactical-map-frame" style="margin-bottom:12px;">
          <svg viewBox="0 0 560 250" class="tactical-map-svg">
            <rect x="0" y="0" width="560" height="250" fill="#e9e2ce"/>
            <path d="M 385 0 L 560 0 L 560 250 L 325 250 Q 365 135 385 0 Z" fill="#cfd8c4"/>
            <line x1="382" y1="0" x2="328" y2="250" stroke="#5a5345" stroke-width="2" stroke-dasharray="5 4"/>
            <text x="472" y="34" text-anchor="middle" font-size="9.5" fill="#464e40" font-family="monospace">NØRRESKOVEN</text>
            <text x="472" y="48" text-anchor="middle" font-size="8.5" fill="#5b6154" font-family="monospace">${lang === "da" ? "(Uden for skolens udsyn)" : "(Outside school view)"}</text>

            <rect x="34" y="32" width="154" height="68" rx="3" fill="#d9cbb0" stroke="#3b3a36" stroke-width="2"/>
            <text x="111" y="63" text-anchor="middle" font-size="11" font-weight="bold" fill="#23221f" font-family="monospace">${lang === "da" ? "HOVEDBYGNING" : "MAIN BUILDING"}</text>
            <text x="111" y="79" text-anchor="middle" font-size="9" fill="#4a463d" font-family="monospace">${lang === "da" ? "(Spise- & foredragssal)" : "(Dining & Lecture Hall)"}</text>

            <rect x="195" y="96" width="118" height="56" rx="4" fill="#bcd2d8" stroke="#2b3d54" stroke-width="1.8"/>
            <text x="254" y="128" text-anchor="middle" font-size="10" fill="#1e3144" font-family="monospace">${lang === "da" ? "SVØMMEBASSIN" : "SWIMMING POOL"}</text>

            <line x1="313" y1="132" x2="405" y2="182" stroke="#2b5470" stroke-width="3" stroke-dasharray="4 3"/>

            <rect x="292" y="172" width="66" height="36" rx="2" fill="#d5c6aa" stroke="#3b3a36" stroke-width="1.8"/>
            <text x="325" y="194" text-anchor="middle" font-size="9" fill="#23221f" font-family="monospace">${lang === "da" ? "SKUR" : "SHED"}</text>

            <rect x="405" y="164" width="122" height="56" rx="3" fill="#dfd9c8" stroke="#3b3a36" stroke-width="2.2"/>
            <text x="466" y="188" text-anchor="middle" font-size="10" font-weight="bold" fill="#23221f" font-family="monospace">${lang === "da" ? "SANDFILTER" : "SAND FILTER"}</text>
            <text x="466" y="204" text-anchor="middle" font-size="8.8" fill="#3a3832" font-family="monospace">${lang === "da" ? "Syd-filter & Øst-brønd" : "South & East Basins"}</text>

            <circle cx="${slot.markerX}" cy="${slot.markerY}" r="11" fill="${slot.schoolIndoor ? "#2b5470" : "#8a241c"}" stroke="#fff" stroke-width="2"/>
            <rect x="${Math.min(410, Math.max(10, slot.markerX - 68))}" y="${Math.max(6, slot.markerY - 33)}" width="136" height="18" rx="3" fill="rgba(24,23,20,0.85)"/>
            <text x="${Math.min(478, Math.max(78, slot.markerX))}" y="${Math.max(18, slot.markerY - 21)}" text-anchor="middle" font-size="9.2" fill="#fce18b" font-family="monospace">${pick(slot.tag)}</text>
          </svg>
        </div>

        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "BANEFRAGTBREV & FORDELINGSPLAN" : "RAIL WAYBILL & ALLOCATION PLAN"}</span>
          <ul class="intel-list">
            ${missionData.waybillEntries.map((w) => `<li><strong>Kasse ${w.id}:</strong> ${pick(w.declared)}</li>`).join("")}
            <li style="margin-top:5px;">${lang === "da"
              ? "<strong>Fordeling:</strong> Syd-filteret skal rumme præcis <strong>350 kg</strong> ægte trotyl (Tirsbæk), Øst-brønden skal rumme <strong>50 kg</strong> ægte trotyl (Hatting), og den ene 150 kg kasse med ufarligt hvidt tavlekridt stilles ind i <strong>Materialeskuret</strong>."
              : "<strong>Allocation:</strong> South Filter takes exactly <strong>350 kg</strong> pure TNT (Tirsbæk), East Well takes <strong>50 kg</strong> pure TNT (Hatting), and the 150 kg crate containing harmless white chalk goes in the <strong>Tool Shed</strong>."}</li>
          </ul>
        </div>

        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FORSTANDER THOMSENS RØR- & VENTILNØGLE" : "PRINCIPAL THOMSEN'S PIPE & VALVE KEY"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>Rørtyper i anlægget:</strong> Støbejernsrør under loftet = Omløbsledning til Hovedbygningen (kræver <em>Fuldt gennemløb</em>) • Kobberstuds i filtermuren = Bassintilløb (kræver <em>Tværspærring</em>) • Glaseret lerrør i gulvet = Bundudløb mod skovbækken (kræver <em>Bunddræn</em>)." : "<strong>Pipe types:</strong> Cast-iron ceiling pipe = Main Building bypass (needs <em>Full flow</em>) • Copper wall feed = Pool inlet (needs <em>Cross shutoff</em>) • Glazed clay floor pipe = Creek outlet (needs <em>Bottom drain</em>)."}</li>
            <li>${lang === "da" ? "<strong>Ventilhjulenes vinkler:</strong> Vandret (0°) = <em>Bunddræn</em> • Skråt (60°) = <em>Tværspærring</em> • Lodret (120°) = <em>Fuldt gennemløb</em>." : "<strong>Wheel stop angles:</strong> Horizontal (0°) = <em>Bottom drain</em> • Angled (60°) = <em>Cross shutoff</em> • Vertical (120°) = <em>Full flow</em>."}</li>
          </ul>
        </div>

        <div class="dispatch-controls">
          <input type="text" id="m2-cover-inp" class="code-input" value="${state.coverInput}" placeholder="${lang === "da" ? "Kridtkassens stempel (f.eks. VN-00)" : "Chalk crate code (e.g. VN-00)"}">
          <button type="button" id="btn-m2-loft-s1" class="btn btn-primary">${lang === "da" ? "UNDERSKRIV MODTAGERKORT" : "SIGN RECEIVING SLIP"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "VAGTOBSERVATION FRA SKOVBRYNET • NØRRESKOVSTIEN" : "WOODLAND SENTRY LOG • NØRRESKOVSTIEN"}</span>
          <ul class="intel-list">
            ${missionData.forestPatrolNotes.map((n) => `<li>${pick(n)}</li>`).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "I brøndkammeret sidder tre umærkede messinghjul på forskellige rør. Indstil hjulenes vinkler og træk i hovedhåndtaget for at tørlægge kamrene. Træk derefter kasserne direkte ned i Syd-filteret, Øst-brønden og Materialeskuret (der står ingen vægt uden på kasserne)."
          : "Three unmarked brass wheels sit on different pipes in the pit. Set their angles and pull the main lever to drain the basins. Then drag the crates directly into South Filter, East Well and the Tool Shed (no weights are marked on the crates)."}</p>

        <div class="valve-grid">
          ${missionData.valvesInfo.map((vi) => {
            const curSt = state.valves[vi.key] || "DEG0";
            return `<button type="button" class="valve-card" data-valve-id="${vi.key}">
              <span class="valve-clue">${pick(vi.clue)}</span>
              <svg viewBox="0 0 80 80" class="valve-wheel-svg" style="transform:rotate(${stopAngle(curSt)}deg);">
                <circle cx="40" cy="40" r="30" fill="none" stroke="#c8bfa8" stroke-width="6"/>
                <line x1="40" y1="10" x2="40" y2="70" stroke="#c8bfa8" stroke-width="5"/>
                <line x1="14" y1="25" x2="66" y2="55" stroke="#c8bfa8" stroke-width="5"/>
                <line x1="66" y1="25" x2="14" y2="55" stroke="#c8bfa8" stroke-width="5"/>
                <circle cx="40" cy="40" r="9" fill="#8a241c" stroke="#f2ede0" stroke-width="2"/>
                <circle cx="40" cy="10" r="4" fill="#fce18b"/>
              </svg>
              <span class="valve-pos-pill">${stopLabel(curSt, lang)}</span>
            </button>`;
          }).join("")}
        </div>

        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <button type="button" id="btn-m2-pull-lever" class="btn btn-sm ${state.pitDrained ? "btn-muted" : "btn-primary"}">
            ${state.pitDrained
              ? (lang === "da" ? "✓ Kamre tørlagt (klik for at nulstille sluser)" : "✓ Basins drained (click to reset valves)")
              : (lang === "da" ? "🔧 Træk i hovedhåndtaget (tøm kamre)" : "🔧 Pull main lever (drain basins)")}
          </button>
        </div>

        <div class="plant-unified-board">
          <div class="bypass-pipe-bar">
            <span>${lang === "da" ? "OMLØBSLEDNING MOD SKOLEN" : "SCHOOL BYPASS LINE"}</span>
            <div class="pipe-flow-track">
              <div class="pipe-flow-fill ${state.pitDrained ? "flow-ok" : ""}"></div>
            </div>
          </div>

          <div class="unified-chambers-grid">
            <div class="chamber-dropzone" data-dropzone="SOUTH">
              <div class="chamber-water-overlay" style="height:${state.pitDrained ? "0%" : "76%"};"></div>
              <div class="chamber-inner">
                <div class="chamber-head">
                  <span>${lang === "da" ? "SYD-FILTER" : "SOUTH FILTER"}</span>
                  <span class="chamber-water-tag">${state.pitDrained ? (lang === "da" ? "TØR" : "DRY") : (lang === "da" ? "VAND" : "WATER")}</span>
                </div>
                <div class="chamber-cards-slot">
                  ${cratesInZone("SOUTH").length
                    ? cratesInZone("SOUTH").map((cr) => `
                        <div class="dnd-crate-card ${state.selectedCrateId === cr.id ? "selected-crate" : ""}" data-drag-crate="${cr.id}">
                          <strong>${cr.id}</strong>
                          <small>${pick(cr.shortTag)}</small>
                        </div>
                      `).join("")
                    : `<span class="chamber-empty-hint">${state.pitDrained
                        ? (lang === "da" ? "Træk Tirsbæk-kasser herned" : "Drop Tirsbæk crates here")
                        : (lang === "da" ? "Står under badevand" : "Submerged in pool water")}</span>`}
                </div>
              </div>
            </div>

            <div class="chamber-dropzone" data-dropzone="EAST">
              <div class="chamber-water-overlay" style="height:${state.pitDrained ? "0%" : "48%"};"></div>
              <div class="chamber-inner">
                <div class="chamber-head">
                  <span>${lang === "da" ? "ØST-BRØND" : "EAST WELL"}</span>
                  <span class="chamber-water-tag">${state.pitDrained ? (lang === "da" ? "TØR" : "DRY") : (lang === "da" ? "VAND" : "WATER")}</span>
                </div>
                <div class="chamber-cards-slot">
                  ${cratesInZone("EAST").length
                    ? cratesInZone("EAST").map((cr) => `
                        <div class="dnd-crate-card ${state.selectedCrateId === cr.id ? "selected-crate" : ""}" data-drag-crate="${cr.id}">
                          <strong>${cr.id}</strong>
                          <small>${pick(cr.shortTag)}</small>
                        </div>
                      `).join("")
                    : `<span class="chamber-empty-hint">${state.pitDrained
                        ? (lang === "da" ? "Træk Hatting-kasse herned" : "Drop Hatting crate here")
                        : (lang === "da" ? "Bundvand i brønden" : "Standing water in well")}</span>`}
                </div>
              </div>
            </div>

            <div class="chamber-dropzone shed-zone" data-dropzone="SHED">
              <div class="chamber-inner">
                <div class="chamber-head">
                  <span>🔑 ${lang === "da" ? "MATERIALESKUR" : "TOOL SHED"}</span>
                  <span class="chamber-water-tag">${lang === "da" ? "ÅBENT" : "OPEN"}</span>
                </div>
                <div class="chamber-cards-slot">
                  ${cratesInZone("SHED").length
                    ? cratesInZone("SHED").map((cr) => `
                        <div class="dnd-crate-card ${state.selectedCrateId === cr.id ? "selected-crate" : ""}" data-drag-crate="${cr.id}">
                          <strong>${cr.id}</strong>
                          <small>${pick(cr.shortTag)}</small>
                        </div>
                      `).join("")
                    : `<span class="chamber-empty-hint">${lang === "da" ? "Træk ufarlig kridtkasse herind" : "Drop harmless chalk crate here"}</span>`}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="dnd-staging-pool" data-dropzone="POOL">
          <span class="dnd-pool-title">${lang === "da" ? "KASSER I SKOVBRYNET (TRÆK DEM OP I ANLÆGGET ELLER SKURET):" : "CRATES AT FOREST EDGE (DRAG INTO BASINS OR SHED ABOVE):"}</span>
          <div class="dnd-cards-wrap">
            ${cratesInZone("POOL").map((cr) => `
              <div class="dnd-crate-card ${state.selectedCrateId === cr.id ? "selected-crate" : ""}" data-drag-crate="${cr.id}">
                <strong>Kasse ${cr.id}</strong>
                <small>${pick(cr.inspect)}</small>
              </div>
            `).join("")}
          </div>
        </div>

        <div style="margin-top:12px;">
          <span style="font-family:'Special Elite',monospace;font-size:0.8rem;display:block;margin-bottom:6px;">
            ${lang === "da" ? "VALGT NEDFIRINGSTIDSPUNKT:" : "SELECTED DROP TIME:"}
          </span>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="time-chip-strip">
              ${["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"].map((tm) => `
                <button type="button" class="time-chip-btn ${state.siegTime === tm ? "active" : ""}" data-sieg-time="${tm}">${tm}</button>
              `).join("")}
            </div>
            <button type="button" id="btn-m2-sieg-s1" class="btn btn-primary">${lang === "da" ? "LÆG BETONDÆKSLERNE PÅ" : "CLOSE CONCRETE HATCHES"}</button>
          </div>
        </div>
      `) : `
        <div>
          <p class="solved-note">${isLofting
            ? (lang === "da"
              ? "Kl. 19:30 er både skolen og skovstien fri, og kvitteringen på kridtkasse VN-19 ligger underskrevet."
              : "At 19:30 both campus and forest path are clear, and the receipt for chalk crate VN-19 is signed.")
            : (lang === "da"
              ? "Betondækslerne er lagt på plads kl. 19:30 efter tørlægningen."
              : "Concrete hatches closed at 19:30 after draining the basins.")}</p>

          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? "<strong>Noteret fra kontoret:</strong> Vindue kl. 19:30 • Fragtbrev: VN-41 (200 kg), VN-19 (150 kg), VN-58 (150 kg), VN-63 (50 kg) • Ventilnøgle: Støbejern=120°, Kobber=60°, Lerrør=0°."
                : "<strong>Office notes:</strong> Window 19:30 • Waybill: VN-41 (200 kg), VN-19 (150 kg), VN-58 (150 kg), VN-63 (50 kg) • Valves: Cast-iron=120°, Copper=60°, Clay=0°.")
              : (lang === "da"
                ? "<strong>Placeret ved anlægget (kl. 19:30):</strong> Syd-filter: VN-41 &amp; VN-58 (gulligt pulver) • Øst-brønd: VN-63 (gulligt pulver) • Materialeskur: <strong>Kasse VN-19</strong> (hvidt tavlekridt)."
                : "<strong>Stowed at plant (19:30):</strong> South Filter: VN-41 &amp; VN-58 (yellow powder) • East Well: VN-63 (yellow powder) • Tool Shed: <strong>Crate VN-19</strong> (harmless white chalk).")}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m2-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1-detaljer igen" : "Reopen Stage 1 view"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
    </div>

    ${renderStageLockCard(2, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • OMSTILLINGSBORDET & LYGTESIGNALET I NØRRESKOVEN" : "STAGE 2 • THE SWITCHBOARD & HEADLAMP SIGNAL IN NØRRESKOVEN"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "VAGTINSTRUKTION • SALATFADETS NATKENDING" : "GARAGE INSTRUCTION • NIGHT RECOGNITION FLASH"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Når salatfadet ruller ind under bøgetræerne kl. 20.00, kvitteres fra skovbrynet med tre-trins signalet: <strong>Kort grøn → Mørklagt pause → Dobbelt hvid</strong>." : "When the police van enters the beech woods at 20:00, the forest team answers with the 3-step flash: <strong>Short green → Dark pause → Double white</strong>."}</li>
            <li>${lang === "da" ? "Udryknings-journalnummeret lyser op på omstillingsbordets tæller, så snart rød kaldesnor, grøn afledningssnor og sort spærreprop sidder i de rette bøsninger." : "The 3-digit dispatch journal number illuminates on the switchboard counter as soon as the red call cord, green decoy cord, and black blocking plug sit in the proper jacks."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Vælg først snor eller spærreprop herunder, og klik derefter direkte på messingbøsningerne i omstillingsbordet for at koble linjerne."
          : "Select a cord or blocking plug below, then click directly on the brass jack sockets on the switchboard to patch the lines."}</p>

        <div class="switchboard-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-family:'Special Elite',monospace;font-size:0.84rem;">${lang === "da" ? "VEJLE POLITISTATION • OMSTILLINGSBORD" : "VEJLE POLICE • PATCH SWITCHBOARD"}</span>
            <span style="font-family:'Special Elite',monospace;font-size:0.8rem;color:#fce18b;">KL. 20:00</span>
          </div>

          <div class="patch-cord-selector-bar">
            <button type="button" class="patch-tool-btn ${state.activeTool === "RED" ? "active-red" : ""}" data-patch-tool="RED">
              <span class="cord-dot-swatch" style="background:#e04848;"></span>
              ${lang === "da" ? `Rød kaldesnor (${state.redFrom}→${state.redTo})` : `Red cord (${state.redFrom}→${state.redTo})`}
            </button>
            <button type="button" class="patch-tool-btn ${state.activeTool === "GREEN" ? "active-green" : ""}" data-patch-tool="GREEN">
              <span class="cord-dot-swatch" style="background:#46b868;"></span>
              ${lang === "da" ? `Grøn afledning (${state.greenFrom}→${state.greenTo})` : `Green cord (${state.greenFrom}→${state.greenTo})`}
            </button>
            <button type="button" class="patch-tool-btn ${state.activeTool === "BLACK" ? "active-black" : ""}" data-patch-tool="BLACK">
              <span class="cord-dot-swatch" style="background:#fce18b;"></span>
              ${lang === "da" ? `Spærreprop (${state.blackBlock})` : `Block plug (${state.blackBlock})`}
            </button>
          </div>

          <svg viewBox="0 0 490 236" class="tactical-map-svg" style="background:#141619;border-radius:5px;border:1.5px solid #444952;">
            <!-- Sektionsoverskrifter -->
            <text x="14" y="17" font-size="8.5" fill="#9ea4b0" font-family="monospace">${lang === "da" ? "INDGANGE & PRØVEFELTER" : "TRUNKS & TEST JACKS"}</text>
            <text x="336" y="17" font-size="8.5" fill="#9ea4b0" font-family="monospace">${lang === "da" ? "LOKALLINJER" : "EXTENSIONS"}</text>
            <line x1="12" y1="194" x2="478" y2="194" stroke="#2d3138" stroke-width="1.5"/>
            <text x="14" y="208" font-size="8.2" fill="#b8b09c" font-family="monospace">${lang === "da" ? "MEDHØRS-RELÆ:" : "TAP RELAYS:"}</text>

            <!-- Patch-snore tegnet med blød bue -->
            <path d="M 148 ${rY1} C 228 ${rY1 + 28}, 248 ${rY2 + 28}, 322 ${rY2}" stroke="#e04848" stroke-width="4.6" fill="none" stroke-linecap="round"/>
            <path d="M 148 ${gY1} C 220 ${gY1 - 22}, 252 ${gY2 + 22}, 322 ${gY2}" stroke="#46b868" stroke-width="4.6" fill="none" stroke-linecap="round"/>

            <!-- Venstre bøsninger (B1-B3 & P2-P4) -->
            ${leftJacks.map((jk) => {
              const isRed = state.redFrom === jk.id;
              const isGrn = state.greenFrom === jk.id;
              const plugFill = isRed ? "#e04848" : (isGrn ? "#46b868" : "#22252b");
              return `<g class="switchboard-jack-group" data-jack-left="${jk.id}" data-jack-group="${jk.group}">
                <rect x="8" y="${jk.y - 12}" width="154" height="24" rx="4" fill="transparent"/>
                <text x="14" y="${jk.y + 4}" font-size="10.2" fill="${isRed || isGrn ? "#ffffff" : "#d8d2c2"}" font-family="monospace">${lang === "da" ? jk.da : jk.en}</text>
                <circle class="jack-outer" cx="148" cy="${jk.y}" r="8.5" fill="${plugFill}" stroke="#d4af37" stroke-width="2.2"/>
                <circle cx="148" cy="${jk.y}" r="3.2" fill="#0d0e11"/>
              </g>`;
            }).join("")}

            <!-- Højre bøsninger (L11, L14, L18) -->
            ${rightJacks.map((jk) => {
              const hasRed = state.redTo === jk.id;
              const hasGrn = state.greenTo === jk.id;
              const plugFill = hasRed && hasGrn ? "#d4af37" : (hasRed ? "#e04848" : (hasGrn ? "#46b868" : "#22252b"));
              return `<g class="switchboard-jack-group" data-jack-right="${jk.id}">
                <rect x="308" y="${jk.y - 13}" width="174" height="26" rx="4" fill="transparent"/>
                <circle class="jack-outer" cx="322" cy="${jk.y}" r="8.5" fill="${plugFill}" stroke="#d4af37" stroke-width="2.2"/>
                <circle cx="322" cy="${jk.y}" r="3.2" fill="#0d0e11"/>
                <text x="338" y="${jk.y + 4}" font-size="10.2" fill="${hasRed || hasGrn ? "#ffffff" : "#d8d2c2"}" font-family="monospace">${lang === "da" ? jk.da : jk.en}</text>
              </g>`;
            }).join("")}

            <!-- Bundrække: Medhørs-relæer (T3, T6, T9, T12) -->
            ${relayJacks.map((rk) => {
              const blocked = state.blackBlock === rk.id;
              return `<g class="switchboard-jack-group" data-jack-relay="${rk.id}">
                <rect x="${rk.x - 14}" y="198" width="84" height="28" rx="4" fill="${blocked ? "rgba(252,225,139,0.14)" : "transparent"}"/>
                <circle class="jack-outer" cx="${rk.x}" cy="213" r="7.5" fill="${blocked ? "#fce18b" : "#22252b"}" stroke="${blocked ? "#ffffff" : "#8c8575"}" stroke-width="2"/>
                ${blocked ? `<line x1="${rk.x - 4}" y1="209" x2="${rk.x + 4}" y2="217" stroke="#141619" stroke-width="2.2"/>` : ""}
                <text x="${rk.x + 13}" y="217" font-size="9.5" fill="${blocked ? "#fce18b" : "#c8c2b2"}" font-family="monospace">${lang === "da" ? rk.da : rk.en}</text>
              </g>`;
            }).join("")}
          </svg>

          <div class="switchboard-journal-lamp ${patchExact ? "lamp-lit" : ""}">
            <span>${lang === "da" ? "UDRYKNINGS-JOURNALTÆLLER:" : "DISPATCH JOURNAL COUNTER:"}</span>
            <strong>${patchExact ? "● JOURNAL #308 KLAR" : (lang === "da" ? "○ AFVENTER KORREKT KOBLING" : "○ AWAITING VALID PATCH")}</strong>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;margin-top:10px;">
          <button type="button" id="btn-m2-s2-loft" class="btn btn-primary">${lang === "da" ? "LÅS OMSTILLINGSBORDET" : "LOCK SWITCHBOARD PATCH"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "AFTALEBLAD • FRANK LEO LARSEN & KAJ MORTENSEN" : "FIELD ARRANGEMENT • FRANK LEO LARSEN & KAJ MORTENSEN"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Frank Leo Larsen ringer den aftalte anmeldelse om berusede skovgæster ind fra <strong>skovtelefonboksen ved Nørreskovhus</strong>." : "Frank Leo Larsen dials in the arranged report of rowdy woodsmen from the <strong>forest telephone booth at Nørreskovhus</strong>."}</li>
            <li>${lang === "da" ? "Mortensen og Rødkjær-Jensen sidder klar ved salatfadet på <strong>Vogn 3's garagelinje</strong>." : "Mortensen and Rødkjær-Jensen wait beside the police van on <strong>Van 3's garage line</strong>."}</li>
            <li>${lang === "da" ? "For at <strong>Vagtchefen</strong> ikke bryder ind på linjen, sendes <strong>optaget-prøvetonen</strong> ind på vagtchefens lokalnummer, mens tyskernes medhørs-relæ blokeres på <strong>9. kreds</strong>." : "To keep the <strong>Duty Chief</strong> from breaking in, route the <strong>busy test-tone</strong> onto the chief's extension while blocking the German tap relay on <strong>Circuit 9</strong>."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "En mørklagt politivogn drejer ind ad skovvejen kl. 20.00. Afgiv det tre-trins lygtesignal i rette rækkefølge, og kvittér med det 3-cifrede udryknings-journalnummer fra omstillingsbordet."
          : "A blacked-out police van turns onto the forest lane at 20:00. Flash the 3-step recognition signal in sequence and enter the switchboard's 3-digit dispatch journal number."}</p>

        <div class="headlamp-box">
          <div class="headlamp-lenses">
            <span class="van-lens ${state.lastFlash ? `flash-${state.lastFlash}` : ""}"></span>
            <span class="van-lens ${state.lastFlash ? `flash-${state.lastFlash}` : ""}"></span>
          </div>
          <div class="signal-pad">
            <button type="button" class="btn btn-sm btn-muted" data-sig="GREEN">${lang === "da" ? "🟢 Kort grønt blink" : "🟢 Short green flash"}</button>
            <button type="button" class="btn btn-sm btn-muted" data-sig="RED">${lang === "da" ? "🔴 Langt rødt blink" : "🔴 Long red flash"}</button>
            <button type="button" class="btn btn-sm btn-muted" data-sig="DARK">${lang === "da" ? "⚫ Mørklagt pause" : "⚫ Dark pause"}</button>
            <button type="button" class="btn btn-sm btn-muted" data-sig="WHITE2">${lang === "da" ? "⚪ Dobbelt hvidt blink" : "⚪ Double white flash"}</button>
          </div>
          <div class="step-trail" style="margin-top:10px;">
            ${lang === "da" ? "Afgivet signal:" : "Flashed sequence:"}
            <strong>${state.signalSeq.length ? state.signalSeq.map((s) => signalLabel(s, lang)).join(" → ") : (lang === "da" ? "(afventer)" : "(waiting)")}</strong>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:flex-end;">
            <button type="button" id="btn-m2-sig-rst" class="btn btn-sm btn-muted">${lang === "da" ? "Nulstil blink" : "Reset signal"}</button>
          </div>
        </div>

        <div class="dispatch-controls">
          <input type="text" id="m2-journal-inp" maxlength="4" class="code-input" value="${state.journalInput}" placeholder="${lang === "da" ? "Journalnr. (3 cifre)" : "Journal no. (3 digits)"}">
          <button type="button" id="btn-m2-s2-sieg" class="btn btn-primary">${lang === "da" ? "VINK SALATFADET FREM" : "WAVE POLICE VAN FORWARD"}</button>
        </div>
      `) : `<p class="solved-note">${isLofting
        ? (lang === "da"
          ? "Omstillingen er låst uden om kasernen under Udryknings-journal #308. Vogn 3 rykker ud mod Nørreskoven på natkendingen: Kort grøn → Mørklagt pause → Dobbelt hvid."
          : "Switchboard locked clear of the barracks under Dispatch Journal #308. Van 3 rolls toward Nørreskoven on flash sequence: Short green → Dark pause → Double white.")
        : (lang === "da"
          ? "Vognen holder klar under bøgetræerne, og Mortensen og Rødkjær-Jensen læsser de 350 kg ind i salatfadet til den videre kørsel ind ad skovstien mod Tirsbæk."
          : "Answering the flash, Van 3 (Journal #308) halts beneath the beeches as Mortensen and Rødkjær-Jensen load the 350 kg TNT bound for Tirsbæk.")}</p>`}
    </div>` : ""}
  </div>`;

  // Reopen Stage 1 button
  const reopenBtn = container.querySelector("#btn-m2-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
      state.myS1Solved = false;
      save();
    });
  }

  // Stage 1: Lofting Time Slider & Submit
  const tSl = container.querySelector("#m2-time-slider");
  if (tSl) {
    tSl.addEventListener("input", () => {
      const covEl = container.querySelector("#m2-cover-inp");
      if (covEl) state.coverInput = covEl.value;
      state.timeIdx = Number(tSl.value);
      save();
    });
  }

  const loftS1 = container.querySelector("#btn-m2-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const cov = (container.querySelector("#m2-cover-inp").value || "").trim().toUpperCase();
      state.coverInput = cov;
      const curSlot = missionData.schoolSchedule[state.timeIdx];
      if (curSlot && curSlot.time === missionData.correctWindowTime && matchesCode(cov, ["VN-19", "VN19"])) {
        state.myS1Solved = true;
        save();
      } else if (curSlot && (curSlot.time === "17:30" || curSlot.time === "18:30")) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Skolens egne folk er inden døre, men ude på Nørreskovstien går en tysk patrulje forbi dækslerne på dette tidspunkt!"
          : "School staff are indoors, but outside the fence a German patrol passes the hatches at this hour!");
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Tidsvinduet eller kridtkassens stempel stemmer ikke (to kasser vejer 150 kg på fragtbrevet – kun én af dem indeholder ægte hvidt kridt)."
          : "Time window or chalk crate code is wrong (two crates weigh 150 kg on the waybill — only one holds harmless white chalk).");
      }
    });
  }

  // Stage 1: Siegumfeldt Unmarked Brass Valves + Main Drain Lever
  container.querySelectorAll("[data-valve-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const vKey = btn.getAttribute("data-valve-id");
      const cur = state.valves[vKey] || "DEG0";
      const next = VALVE_STOPS[(VALVE_STOPS.indexOf(cur) + 1) % VALVE_STOPS.length];
      state.valves[vKey] = next;
      if (state.pitDrained) {
        state.pitDrained = false;
        Object.keys(state.crateAssign).forEach((cid) => {
          if (state.crateAssign[cid] === "SOUTH" || state.crateAssign[cid] === "EAST") {
            delete state.crateAssign[cid];
          }
        });
      }
      save();
    });
  });

  const pullLeverBtn = container.querySelector("#btn-m2-pull-lever");
  if (pullLeverBtn) {
    pullLeverBtn.addEventListener("click", () => {
      if (state.pitDrained) {
        state.pitDrained = false;
        Object.keys(state.crateAssign).forEach((cid) => {
          if (state.crateAssign[cid] === "SOUTH" || state.crateAssign[cid] === "EAST") {
            delete state.crateAssign[cid];
          }
        });
        save();
        return;
      }
      const cv = missionData.correctValves;
      if (state.valves.LEFT === cv.LEFT && state.valves.MID === cv.MID && state.valves.RIGHT === cv.RIGHT) {
        state.pitDrained = true;
        save();
        showNotice(lang === "da"
          ? "Vandet suges ud mod skovbækken, mens omløbet holder trykket på skolen – begge kamre er nu tørlagte!"
          : "Water drains toward the creek while the bypass holds school pressure — both basins are now dry!", "success");
      } else {
        state.valves = { LEFT: "DEG0", MID: "DEG0", RIGHT: "DEG60" };
        state.pitDrained = false;
        save();
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Tilbageslag i rørene! Forkert ventil-vinkel på et af de tre rør – hjulene slog tilbage i udgangsstilling."
          : "Water hammer in the pipes! Wrong valve angle on one of the pipes — wheels kicked back to start.");
      }
    });
  }

  const moveCrateToZone = (crateId, zoneId) => {
    if (!crateId || !zoneId) return;
    if ((zoneId === "SOUTH" || zoneId === "EAST") && !state.pitDrained) {
      showNotice(lang === "da"
        ? "Kammeret står stadig under vand! Indstil først de tre messinghjul og træk i hovedhåndtaget."
        : "Basin is still submerged! Set the three brass wheels and pull the main lever first.");
      return;
    }
    if (zoneId === "POOL") {
      delete state.crateAssign[crateId];
    } else {
      state.crateAssign[crateId] = zoneId;
    }
    state.selectedCrateId = null;
    save();
  };

  container.querySelectorAll("[data-drag-crate]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const crateId = card.getAttribute("data-drag-crate");
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const clearHovers = () => {
        container.querySelectorAll("[data-dropzone]").forEach((z) => z.classList.remove("drag-hover"));
      };

      const findZoneAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest("[data-dropzone]") : null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 7) {
          dragging = true;
          ghost = document.createElement("div");
          ghost.className = "dnd-floating-ghost";
          ghost.textContent = `📦 Kasse ${crateId}`;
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
            moveCrateToZone(crateId, z.getAttribute("data-dropzone"));
          }
        } else {
          state.selectedCrateId = state.selectedCrateId === crateId ? null : crateId;
          save();
        }
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  container.querySelectorAll("[data-dropzone]").forEach((zoneEl) => {
    zoneEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-drag-crate]")) return;
      if (state.selectedCrateId) {
        moveCrateToZone(state.selectedCrateId, zoneEl.getAttribute("data-dropzone"));
      }
    });
  });

  container.querySelectorAll("[data-sieg-time]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.siegTime = btn.getAttribute("data-sieg-time");
      save();
    });
  });

  const siegS1 = container.querySelector("#btn-m2-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const placedAll = missionData.crates.every((cr) => Boolean(state.crateAssign[cr.id]));
      const cratesOk = missionData.crates.every((cr) => state.crateAssign[cr.id] === cr.target);
      const timeOk = state.siegTime === missionData.correctWindowTime;
      if (!state.pitDrained) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Kamrene er ikke tørlagte endnu!"
          : "The basins are not drained yet!");
      } else if (!placedAll || !cratesOk) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Kassernes placering i Syd-filteret, Øst-brønden og Materialeskuret stemmer ikke med vægtene og indholdet."
          : "Crate placement across South Filter, East Well and Tool Shed does not match weights and contents.");
      } else if (!timeOk) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "På det valgte klokkeslæt er der enten folk ude på skolen eller tysk patrulje på skovstien!"
          : "At the chosen hour there is either school activity or a German patrol on the forest path!");
      } else {
        state.myS1Solved = true;
        save();
      }
    });
  }

  // Stage 2 Gate
  bindStageLockCard(container, 2, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  // Stage 2: Løfting Interactive Direct-Click SVG Switchboard
  container.querySelectorAll("[data-patch-tool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTool = btn.getAttribute("data-patch-tool");
      save();
    });
  });

  container.querySelectorAll("[data-jack-left]").forEach((jkEl) => {
    jkEl.addEventListener("click", () => {
      const jid = jkEl.getAttribute("data-jack-left");
      const grp = jkEl.getAttribute("data-jack-group");
      if (state.activeTool === "RED" && grp === "TRUNK") {
        state.redFrom = jid;
        save();
      } else if (state.activeTool === "GREEN" && grp === "TEST") {
        state.greenFrom = jid;
        save();
      } else if (grp === "TRUNK") {
        state.activeTool = "RED";
        state.redFrom = jid;
        save();
      } else if (grp === "TEST") {
        state.activeTool = "GREEN";
        state.greenFrom = jid;
        save();
      }
    });
  });

  container.querySelectorAll("[data-jack-right]").forEach((jkEl) => {
    jkEl.addEventListener("click", () => {
      const jid = jkEl.getAttribute("data-jack-right");
      if (state.activeTool === "GREEN") {
        state.greenTo = jid;
      } else {
        state.activeTool = "RED";
        state.redTo = jid;
      }
      save();
    });
  });

  container.querySelectorAll("[data-jack-relay]").forEach((rkEl) => {
    rkEl.addEventListener("click", () => {
      state.activeTool = "BLACK";
      state.blackBlock = rkEl.getAttribute("data-jack-relay");
      save();
    });
  });

  const loftS2 = container.querySelector("#btn-m2-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      if (patchExact) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Fejlkobling på omstillingsbordet – tjek både rød kaldesnor, grøn afledningssnor og den sorte spærreprop."
          : "Switchboard mispatch — check the red call cord, green decoy cord, and black blocking plug.");
      }
    });
  }

  // Stage 2: Siegumfeldt Headlamp Signal
  container.querySelectorAll("[data-sig]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const jEl = container.querySelector("#m2-journal-inp");
      if (jEl) state.journalInput = jEl.value;
      const sig = btn.getAttribute("data-sig");
      state.lastFlash = sig;
      if (state.signalSeq.length < 3) {
        state.signalSeq = [...state.signalSeq, sig];
      }
      save();
    });
  });

  const sigRst = container.querySelector("#btn-m2-sig-rst");
  if (sigRst) {
    sigRst.addEventListener("click", () => {
      const jEl = container.querySelector("#m2-journal-inp");
      if (jEl) state.journalInput = jEl.value;
      state.signalSeq = [];
      state.lastFlash = "";
      save();
    });
  }

  const siegS2 = container.querySelector("#btn-m2-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      const jInp = (container.querySelector("#m2-journal-inp").value || "").replace("#", "").trim();
      state.journalInput = jInp;
      const sigOk = state.signalSeq.length === 3 &&
        missionData.expectedSignalSeq.every((s, idx) => state.signalSeq[idx] === s);
      if (sigOk && jInp === missionData.switchboardSpec.journalNo) {
        state.myS2Solved = true;
        save();
      } else {
        state.signalSeq = [];
        state.lastFlash = "";
        save();
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Lygtesignalet eller udryknings-journalnummeret stemte ikke – blinkserien er nulstillet."
          : "Headlamp flash sequence or dispatch journal number did not match — sequence reset.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
