import "../../game-timer.js";
import { showNotice } from "../../app.js";
import { addPenaltySeconds } from "../../game-timer.js";
import { getLang, pick } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

function actionLabel(act, lang) {
  const daMap = {
    LIFT_GRATE: "Løft over bundrist",
    HOLD_QUIET: "Hold fuld stilstand",
    FREE_ROLLER: "Frigør styrerulle",
    WEDGE_CHARGE: "Kil fast mod hvælving"
  };
  const enMap = {
    LIFT_GRATE: "Lift over floor grate",
    HOLD_QUIET: "Hold dead quiet",
    FREE_ROLLER: "Free guide roller",
    WEDGE_CHARGE: "Wedge against arch"
  };
  return (lang === "da" ? daMap : enMap)[act] || act;
}

export function initMission3(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(3, "CULVERT40M");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m3_v36_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    slots: {},
    selectedPartId: null,
    sledMeters: 0,
    maneuvers: [],
    myS1Solved: false,
    stage2Unlocked: false,
    spoolChoice: "A",
    fuseCm: 45,
    mouthChoice: "SOUTH",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission3(container, char, missionData, onComplete);
  };

  const saveQuiet = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  };

  const placedPartIds = Object.values(state.slots);
  const unplacedParts = missionData.sledParts.filter((p) => !placedPartIds.includes(p.id));

  const visualTiers = [
    { slotIdx: "3", da: "LAG 4 • ØVERST (MOD HVÆLVING)", en: "TIER 4 • TOP (AGAINST ARCH)" },
    { slotIdx: "2", da: "LAG 3 • OVERLAG", en: "TIER 3 • UPPER TIER" },
    { slotIdx: "1", da: "LAG 2 • HOVEDLAG", en: "TIER 2 • MAIN TIER" },
    { slotIdx: "0", da: "LAG 1 • NEDERST (MOD STENBUND)", en: "TIER 1 • BOTTOM (FLOOR BASE)" }
  ];

  const sledX = 40 + (Number(state.sledMeters) / 40) * 400;

  // Fuse cutting bench geometry: 0 cm fold at x=76, 120 cm end at x=456 (width 380px for 120cm)
  const cutMarks = [30, 45, 60, 75, 90, 105, 120];
  const cutX = 76 + (Number(state.fuseCm) / 120) * 380;

  const spoolCards = [
    {
      id: "A",
      title: "Rulle A",
      daSub: "Tjæret sort vandlunte",
      enSub: "Tarred black water-fuse",
      rate: "0,8 sek./cm",
      stroke: "#2b2d30",
      thread: "#5c6066"
    },
    {
      id: "B",
      title: "Rulle B",
      daSub: "Sortkrudtslunte m. hvid tråd",
      enSub: "Black-powder w/ white thread",
      rate: "1,5 sek./cm",
      stroke: "#262523",
      thread: "#f5f2e8"
    },
    {
      id: "C",
      title: "Rulle C",
      daSub: "Hurtig rød forbindelseslunte",
      enSub: "Fast redassaulter fuse",
      rate: "0,3 sek./cm",
      stroke: "#8c2f27",
      thread: "#f2b880"
    }
  ];

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • STEFFENSENS SLÆDE & REBTRÆK I RØRET" : "STAGE 1 • STEFFENSEN'S SLED & CULVERT ROPE HAUL"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OPMÅLINGSPROFIL • TUNNELEN UNDER TIRSBAEKDÆMNINGEN (0–40 M)" : "SURVEY PROFILE • TIRSBAEK EMBANKMENT CULVERT (0–40 M)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Gennemløbet måler 40,0 m fra Sydmundingen (0,0 m) til Nordmundingen (40,0 m)." : "The stone passage measures 40.0 m from South Mouth (0.0 m) to North Mouth (40.0 m)."}</li>
            <li>${lang === "da" ? "<strong>Ved 8,0 meter:</strong> Støbejerns-bundrist i stenløbet – slæden skal løftes fri af risten under indtrækket." : "<strong>At 8.0 meters:</strong> Cast-iron floor grate in the invert — sled must be lifted clear of the grate."}</li>
            <li>${lang === "da" ? "<strong>Ved 12,5 meter:</strong> Tysk brovagts lyttepost oppe på dæmningen – kræver fuld stilstand i røret, mens posten passerer." : "<strong>At 12.5 meters:</strong> German bridge sentry listening post overhead — requires dead silence inside the culvert."}</li>
            <li>${lang === "da" ? "<strong>Ved 20,0 meter:</strong> Præcis midt under hovedsporet og den 7 m høje dæmning – her kiles ladningen fast op mod hvælvingen." : "<strong>At 20.0 meters:</strong> Directly beneath the main rail line and 7 m embankment — wedge the charge tight against the arch here."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Opbyg slædens fire lag nedefra (Lag 1 på stenbunden) og op mod tunnelens hvælving (Lag 4) ved at trække værksteds-enhederne på plads."
          : "Rig the sled's four tiers from the bottom floor (Tier 1) up to the stone arch (Tier 4) by dragging the workshop units into place."}</p>

        <div class="sled-rig-board">
          <div class="sled-arch-cap">${lang === "da" ? "⌒ TUNNELENS HVÆLVING (LOFT)" : "⌒ CULVERT STONE ARCH (CEILING)"}</div>
          <div class="sled-stack-slots">
            ${visualTiers.map((tier) => {
              const pid = state.slots[tier.slotIdx];
              const pObj = missionData.sledParts.find((x) => x.id === pid);
              return `<div class="sled-slot-zone ${pObj ? "slot-filled" : ""}" data-sled-slot="${tier.slotIdx}">
                <span class="sled-slot-label">${lang === "da" ? tier.da : tier.en}</span>
                <div class="sled-slot-content">
                  ${pObj ? `
                    <div class="dnd-crate-card ${state.selectedPartId === pObj.id ? "selected-crate" : ""}" data-drag-part="${pObj.id}">
                      <strong>${pObj.code}</strong>
                      <small>${pick(pObj.appearance)}</small>
                    </div>
                  ` : `<span class="chamber-empty-hint">${lang === "da" ? "Træk enhed hertil" : "Drop unit here"}</span>`}
                </div>
              </div>`;
            }).join("")}
          </div>
          <div class="sled-floor-bar">${lang === "da" ? "═══ TUNNELENS BUND (RØRGULV) ═══" : "═══ CULVERT STONE FLOOR ═══"}</div>
        </div>

        <div class="dnd-staging-pool" data-sled-slot="BENCH">
          <span class="dnd-pool-title">${lang === "da" ? "KLARGJORTE ENHEDER FRA VÆRKSTEDET:" : "PREPARED WORKSHOP UNITS:"}</span>
          <div class="dnd-cards-wrap">
            ${unplacedParts.map((p) => `
              <div class="dnd-crate-card ${state.selectedPartId === p.id ? "selected-crate" : ""}" data-drag-part="${p.id}">
                <strong>${p.code}</strong>
                <small>${pick(p.appearance)}</small>
              </div>
            `).join("")}
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-m3-clear-sled" class="btn btn-sm btn-muted">${lang === "da" ? "Tøm slæde" : "Clear sled"}</button>
          <button type="button" id="btn-m3-loft-s1" class="btn btn-primary">${lang === "da" ? "FASTSPÆND SLÆDELADNING" : "LASH SLED STACK"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "WILLY STEFFENSENS VÆRKSTEDSSKITSE • OPBYGNING NEDEFRA OG OP" : "WILLY STEFFENSEN'S WORKSHOP SKETCH • BOTTOM-TO-TOP RIGGING"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>Nederst mod stenbunden:</strong> Kraftig egetræsvange med smurte messingbøsninger og 20 m tov i hver ende." : "<strong>Bottom against stone floor:</strong> Heavy oak runner frame with greased brass bushings and 20 m ropes."}</li>
            <li>${lang === "da" ? "<strong>Næste lag (hovedvægt):</strong> Den tunge tjærede lærredspakke med grøn sejlgarns-snøring giver lavt tyngdepunkt mod fugten." : "<strong>Second tier (main weight):</strong> Heavy tarred canvas bundle with green twine lacing keeps a low center of gravity."}</li>
            <li>${lang === "da" ? "<strong>Tredje lag (sidefyld):</strong> Flade jutesække med hvid krydsmærkning pakkes tæt ud mod rørvæggene." : "<strong>Third tier (arch fill):</strong> Flat jute sacks with white cross markings pack tightly against the walls."}</li>
            <li>${lang === "da" ? "<strong>Øverst mod hvælvingen:</strong> Tilskåret bøgeklods med kobberhylster og klembøjle til slagkapslen." : "<strong>Top against stone arch:</strong> Shaped beech block with copper sleeve and clamp for the detonator."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Træk slæden glidende ind fra Sydmundingen (0,0 m) med skyderen herunder. Udfør de nødvendige manøvrer ved de nøjagtige metermål undervejs gennem det mørke rør, og afslut med at kile ladningen fast under sporet."
          : "Slide the sled smoothly inward from the South Mouth (0.0 m). Execute each required maneuver at its exact meter mark in the dark tunnel, finishing by wedging the charge beneath the track."}</p>

        <div class="culvert-haul-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-family:'Special Elite',monospace;font-size:0.82rem;">${lang === "da" ? "SLÆDENS DYBDE FRA SYDMUNDINGEN:" : "SLED DEPTH FROM SOUTH MOUTH:"}</span>
            <span id="m3-depth-readout" class="freq-readout">${Number(state.sledMeters).toFixed(1)} / 40.0 m</span>
          </div>

          <svg viewBox="0 0 520 118" class="tactical-map-svg" style="background:#0e1013;border-radius:4px;border:1px solid #353941;">
            <polygon points="20,96 95,16 425,16 500,96" fill="#232722" stroke="#474d44" stroke-width="1.5"/>
            <line x1="92" y1="14" x2="428" y2="14" stroke="#9c9584" stroke-width="3" stroke-dasharray="6 4"/>

            <rect x="40" y="58" width="440" height="36" fill="#181b20" stroke="#6d6759" stroke-width="2"/>
            <text x="42" y="52" font-size="8.5" fill="#b8b0a0" font-family="monospace">${lang === "da" ? "Syd (0m)" : "South (0m)"}</text>
            <text x="432" y="52" font-size="8.5" fill="#b8b0a0" font-family="monospace">${lang === "da" ? "Nord (40m)" : "North (40m)"}</text>

            <line id="m3-rope-south" x1="40" y1="79" x2="${sledX}" y2="79" stroke="#a38b60" stroke-width="2" stroke-dasharray="3 2"/>
            <line id="m3-rope-north" x1="${sledX + 40}" y1="79" x2="480" y2="79" stroke="#a38b60" stroke-width="2" stroke-dasharray="3 2"/>

            <g id="m3-sled-svg-group" transform="translate(${sledX}, 64)">
              <rect x="0" y="4" width="40" height="18" rx="2" fill="#8a6d3b" stroke="#fce18b" stroke-width="1.5"/>
              <rect x="5" y="0" width="30" height="7" rx="1" fill="#5e4b2b"/>
              <circle cx="8" cy="24" r="3.5" fill="#d4af37"/>
              <circle cx="32" cy="24" r="3.5" fill="#d4af37"/>
            </g>

            ${[0, 10, 20, 30, 40].map((m) => {
              const tx = 40 + (m / 40) * 440;
              return `<line x1="${tx}" y1="94" x2="${tx}" y2="100" stroke="#7c7565" stroke-width="1.5"/>`;
            }).join("")}
          </svg>

          <div class="culvert-slider-wrap">
            <input type="range" id="m3-haul-slider" class="culvert-range-slider" min="0" max="40" step="0.5" value="${state.sledMeters}">
            <div class="culvert-scale-labels">
              <span>0 m</span><span>10 m</span><span>20 m</span><span>30 m</span><span>40 m</span>
            </div>
          </div>

          <div class="maneuver-grid">
            <button type="button" class="btn btn-sm btn-muted" data-maneuver="LIFT_GRATE">${lang === "da" ? "1. Løft over bundrist" : "1. Lift over floor grate"}</button>
            <button type="button" class="btn btn-sm btn-muted" data-maneuver="HOLD_QUIET">${lang === "da" ? "2. Hold fuld stilstand" : "2. Hold dead quiet"}</button>
            <button type="button" class="btn btn-sm btn-muted" data-maneuver="FREE_ROLLER">${lang === "da" ? "3. Frigør styrerulle" : "3. Free guide roller"}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-m3-wedge">${lang === "da" ? "4. Kil fast mod hvælving" : "4. Wedge against arch"}</button>
          </div>

          <div class="seq-log-box" id="m3-seq-log">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span>${lang === "da" ? "Udførte træk i røret:" : "Logged tunnel moves:"}
                <strong>${state.maneuvers.length
                  ? state.maneuvers.map((m) => `[${Number(m.meter).toFixed(1)} m: ${actionLabel(m.action, lang)}]`).join(" → ")
                  : (lang === "da" ? "(ingen endnu – står ved Sydmundingen)" : "(none yet — at South Mouth)")}</strong>
              </span>
              <button type="button" id="btn-m3-reset-seq" class="btn btn-sm btn-muted">${lang === "da" ? "↺ Start forfra (0 m)" : "↺ Reset to 0 m"}</button>
            </div>
          </div>
        </div>
      `) : `
        <div>
          <p class="solved-note">${isLofting
            ? (lang === "da"
              ? "Slædens fire lag er fastspændt fra egetræsvangen i bunden til slagkapsel-klodsen øverst."
              : "All four sled tiers are lashed from the bottom oak runner frame to the top detonator block.")
            : (lang === "da"
              ? "Slæden blev løftet over risten ved 8,0 m, holdt i ro under lytteposten ved 12,5 m og kilet fast ved 20,0 m midt under hovedsporet."
              : "Sled lifted over the grate at 8.0 m, held silent beneath the sentry at 12.5 m, and wedged at 20.0 m under the main track.")}</p>

          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? "<strong>Opmålingsprofil (0–40 m fra Syd):</strong> 8,0 m: Støbejerns-bundrist (løft slæden) • 12,5 m: Brovagtens lyttepost (hold fuld stilstand) • 20,0 m: Midt under hovedsporet (kil fast mod hvælving)."
                : "<strong>Culvert Survey (0–40 m from South):</strong> 8.0 m: Floor grate (lift sled) • 12.5 m: Sentry post (hold quiet) • 20.0 m: Main track centerline (wedge against arch).")
              : (lang === "da"
                ? "<strong>Willy Steffensens opbygning (nedefra og op):</strong> Lag 1 (Bund): Egetræsvange m. messingbøsninger • Lag 2: Tjæret lærred m. grøn snøring • Lag 3: Flade jutesække m. hvidt kryds • Lag 4 (Top): Bøgeklods m. kobberhylster."
                : "<strong>Willy Steffensen's stack (bottom to top):</strong> Tier 1: Oak frame w/ brass bushings • Tier 2: Tarred canvas w/ green twine • Tier 3: Flat jute w/ white cross • Tier 4: Beech block w/ copper sleeve.")}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m3-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1-detaljer igen" : "Reopen Stage 1 view"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
    </div>

    ${renderStageLockCard(3, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • LUNTETABEL, SKÆREBRÆT & FLUGTMUNDING" : "STAGE 2 • FUSE SPOOL, CUTTING BENCH & EXIT MOUTH"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SPRÆNGNINGSTABEL • SIKKERHEDSTID OP AD SKRÆNTEN" : "DEMOLITION TABLE • ESCAPE WINDOW UP THE SLOPE"}</span>
          <p style="margin:0;">${lang === "da"
            ? "Terrænkrav ved Tirsbæk: Klatringen op fra tunnelen gennem skoven kræver nøjagtigt <strong>90 sekunders brændetid</strong> fra antænding."
            : "Terrain requirement at Tirsbæk: Climbing clear from the culvert through the woods requires exactly <strong>90 seconds burn time</strong> from ignition."}</p>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Vælg den benyttede lunterulle herunder samt hvilken rørmunding tændholdet benytter:"
          : "Select the active fuse spool below and mark which culvert mouth the ignition team uses:"}</p>

        <div class="spool-cards-grid">
          ${spoolCards.map((sp) => `
            <button type="button" class="spool-visual-card ${state.spoolChoice === sp.id ? "selected-spool" : ""}" data-spool-pick="${sp.id}">
              <svg viewBox="0 0 110 66" style="width:96px;height:56px;display:block;margin:0 auto 5px auto;">
                <rect x="18" y="8" width="74" height="8" rx="2" fill="#8b6f47" stroke="#3b2f1e" stroke-width="1.5"/>
                <rect x="18" y="50" width="74" height="8" rx="2" fill="#8b6f47" stroke="#3b2f1e" stroke-width="1.5"/>
                ${[20, 27, 34, 41].map((yy) => `
                  <line x1="26" y1="${yy}" x2="84" y2="${yy}" stroke="${sp.stroke}" stroke-width="5" stroke-linecap="round"/>
                  <line x1="28" y1="${yy}" x2="82" y2="${yy}" stroke="${sp.thread}" stroke-width="1.4" stroke-dasharray="4 4"/>
                `).join("")}
              </svg>
              <strong style="font-family:'Special Elite',monospace;font-size:0.86rem;display:block;color:#fce18b;">${sp.title} (${sp.rate})</strong>
              <small style="font-size:0.74rem;color:#d6d0c0;">${lang === "da" ? sp.daSub : sp.enSub}</small>
            </button>
          `).join("")}
        </div>

        <div class="mouth-toggle-grid">
          <button type="button" class="mouth-portal-btn ${state.mouthChoice === "SOUTH" ? "selected-mouth" : ""}" data-loft-mouth="SOUTH">
            <span>⌒</span> ${lang === "da" ? "Sydmundingen (mod Strandvejen)" : "South Mouth (Strandvejen)"}
          </button>
          <button type="button" class="mouth-portal-btn ${state.mouthChoice === "NORTH" ? "selected-mouth" : ""}" data-loft-mouth="NORTH">
            <span>⌒</span> ${lang === "da" ? "Nordmundingen (mod Tirsbæk Skov)" : "North Mouth (Tirsbæk Woods)"}
          </button>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m3-s2-loft" class="btn btn-primary">${lang === "da" ? "GODKEND TÆNDINGSPLAN" : "APPROVE IGNITION PLAN"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FELTSTATUS VED TUNNELENS MUNDINGER" : "FIELD STATUS AT CULVERT MOUTHS"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "I sprængtasken ligger kun <strong>sortkrudtslunte med hvid kendetråd</strong>, lagt dobbelt omkring midtersnittet ind til krudtet." : "In the demolition pack: only <strong>black-powder fuse with white marker thread</strong>, folded double around the center slit."}</li>
            <li>${lang === "da" ? "<strong>Sydmundingen</strong> vender ud mod Strandvejen, hvor en tysk patrulje holder ved vejkanten." : "<strong>South Mouth</strong> faces Strandvejen where a German patrol stands by the roadside."}</li>
            <li>${lang === "da" ? "<strong>Nordmundingen</strong> fører direkte ind i Tirsbæk Skov, hvor møllelågen står ulåst." : "<strong>North Mouth</strong> leads directly into Tirsbæk Woods where the mill gate stands unlocked."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Klik på målebåndets snit-mærke herunder for at skære begge strenge af den dobbelte lunte i nøjagtig længde, og vælg den frie rørmunding til antænding."
          : "Tap the ruler's cut mark below to trim both legs of the doubled fuse to exact length, and select the clear culvert mouth for ignition."}</p>

        <div class="fuse-cutting-bench">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-family:'Special Elite',monospace;font-size:0.8rem;color:#e5decb;">
              ${lang === "da" ? "SKÆREBRÆT • DOBBELTLUNTE FRA MIDTERSNIT:" : "CUTTING BOARD • DOUBLED FUSE FROM SLIT:"}
            </span>
            <span class="freq-readout" style="font-size:1.15rem;">✂ ${state.fuseCm} cm</span>
          </div>

          <svg viewBox="0 0 490 108" class="tactical-map-svg" style="background:#111317;border-radius:4px;border:1px solid #383d46;">
            <!-- Messing-målebånd i bunden -->
            <rect x="64" y="76" width="406" height="24" rx="2" fill="#8b7344" stroke="#4d3d1f" stroke-width="1.5"/>
            ${[0, 15, 30, 45, 60, 75, 90, 105, 120].map((cm) => {
              const mx = 76 + (cm / 120) * 380;
              return `<g>
                <line x1="${mx}" y1="76" x2="${mx}" y2="${cm % 30 === 0 ? 87 : 83}" stroke="#1d1810" stroke-width="1.6"/>
                ${cm % 30 === 0 ? `<text x="${mx}" y="96" text-anchor="middle" font-size="8.5" font-weight="bold" fill="#18130c" font-family="monospace">${cm}cm</text>` : ""}
              </g>`;
            }).join("")}

            <!-- Afskåret grå rest til højre for kniven -->
            <line x1="${cutX}" y1="30" x2="456" y2="30" stroke="#343840" stroke-width="6" stroke-dasharray="4 4"/>
            <line x1="${cutX}" y1="54" x2="456" y2="54" stroke="#343840" stroke-width="6" stroke-dasharray="4 4"/>

            <!-- Aktiv sortkrudtslunte med hvid kendetråd lagt i U-bøjning (midtersnit til venstre ved x=76) -->
            <path d="M ${cutX} 30 L 82 30 Q 62 42 82 54 L ${cutX} 54" fill="none" stroke="#252422" stroke-width="7.5" stroke-linecap="round"/>
            <path d="M ${cutX} 30 L 82 30 Q 62 42 82 54 L ${cutX} 54" fill="none" stroke="#f5f1e4" stroke-width="1.6" stroke-dasharray="5 5"/>

            <!-- Gnist/snit ved ombøjningen (0 cm) -->
            <circle cx="71" cy="42" r="5" fill="#e05347" stroke="#fce18b" stroke-width="1.5"/>
            <text x="36" y="45" text-anchor="middle" font-size="8.2" fill="#fce18b" font-family="monospace">${lang === "da" ? " Tændsnit" : "Slit"}</text>

            <!-- Flytbar kniv / snitlinje ved state.fuseCm -->
            <line x1="${cutX}" y1="12" x2="${cutX}" y2="75" stroke="#ff595e" stroke-width="2.2" stroke-dasharray="3 2"/>
            <polygon points="${cutX - 6},8 ${cutX + 6},8 ${cutX},18" fill="#fce18b"/>
          </svg>

          <div class="fuse-notch-btn-row">
            ${cutMarks.map((cm) => `
              <button type="button" class="fuse-cut-mark-btn ${Number(state.fuseCm) === cm ? "active-cut" : ""}" data-cut-cm="${cm}">
                ✂ ${cm} cm
              </button>
            `).join("")}
          </div>
        </div>

        <div class="mouth-toggle-grid">
          <button type="button" class="mouth-portal-btn ${state.mouthChoice === "SOUTH" ? "selected-mouth" : ""}" data-sieg-mouth="SOUTH">
            <span>🔥</span> ${lang === "da" ? "Tænd ved Sydmundingen" : "Ignite at South Mouth"}
          </button>
          <button type="button" class="mouth-portal-btn ${state.mouthChoice === "NORTH" ? "selected-mouth" : ""}" data-sieg-mouth="NORTH">
            <span>🔥</span> ${lang === "da" ? "Tænd ved Nordmundingen" : "Ignite at North Mouth"}
          </button>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m3-s2-sieg" class="btn btn-primary">${lang === "da" ? "STRYG TÆNDSTIKKEN" : "STRIKE MATCH"}</button>
        </div>
      `) : `<p class="solved-note">${isLofting
        ? (lang === "da"
          ? "Tændingsplanen er låst: Rulle B (1,5 sek./cm → 60 cm for 90 sek.) med antænding ved Nordmundingen."
          : "Ignition plan locked: Spool B (1.5 sec/cm → 60 cm for 90 sec) ignited at North Mouth.")
        : (lang === "da"
          ? "Den dobbelte sortkrudtslunte er skåret til 90 sekunders brændetid ved Nordmundingen – nu gælder det om at komme hurtigt og lydløst væk i mørket."
          : "The slit 60 cm black-powder fuse hisses in the dark at the North Mouth — 90 seconds to detonation.")}</p>`}
    </div>` : ""}
  </div>`;

  // Reopen Stage 1 button
  const reopenBtn = container.querySelector("#btn-m3-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
      state.myS1Solved = false;
      save();
    });
  }

  // Stage 1: Lofting Bottom-Up Sled Drag & Drop + Tap Fallback
  const assignPartToSlot = (partId, targetSlot) => {
    if (!partId || !targetSlot) return;
    Object.keys(state.slots).forEach((k) => {
      if (state.slots[k] === partId) delete state.slots[k];
    });
    if (targetSlot !== "BENCH") {
      state.slots[targetSlot] = partId;
    }
    state.selectedPartId = null;
    save();
  };

  container.querySelectorAll("[data-drag-part]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const partId = card.getAttribute("data-drag-part");
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const clearHovers = () => {
        container.querySelectorAll("[data-sled-slot]").forEach((z) => z.classList.remove("drag-hover"));
      };

      const findSlotAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest("[data-sled-slot]") : null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 7) {
          dragging = true;
          ghost = document.createElement("div");
          ghost.className = "dnd-floating-ghost";
          ghost.textContent = `⚙ ${partId}`;
          document.body.appendChild(ghost);
        }
        if (dragging && ghost) {
          ev.preventDefault();
          ghost.style.left = `${ev.clientX}px`;
          ghost.style.top = `${ev.clientY}px`;
          clearHovers();
          const z = findSlotAt(ev.clientX, ev.clientY);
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
          const z = findSlotAt(ev.clientX, ev.clientY);
          if (z) {
            assignPartToSlot(partId, z.getAttribute("data-sled-slot"));
          }
        } else {
          state.selectedPartId = state.selectedPartId === partId ? null : partId;
          save();
        }
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  container.querySelectorAll("[data-sled-slot]").forEach((slotEl) => {
    slotEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-drag-part]")) return;
      if (state.selectedPartId) {
        assignPartToSlot(state.selectedPartId, slotEl.getAttribute("data-sled-slot"));
      }
    });
  });

  const clrSledBtn = container.querySelector("#btn-m3-clear-sled");
  if (clrSledBtn) {
    clrSledBtn.addEventListener("click", () => {
      state.slots = {};
      state.selectedPartId = null;
      save();
    });
  }

  const loftS1 = container.querySelector("#btn-m3-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const ok = missionData.correctBottomUpOrder.every((expectedId, idx) => state.slots[String(idx)] === expectedId);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Slædens lag fra stenbund (Lag 1) til hvælving (Lag 4) stemmer ikke med konstruktionen."
          : "Sled tiers from floor base (Tier 1) to stone arch (Tier 4) do not match the workshop design.");
      }
    });
  }

  // Stage 1: Siegumfeldt Smooth Gliding Range Slider
  const haulSlider = container.querySelector("#m3-haul-slider");
  const depthReadout = container.querySelector("#m3-depth-readout");
  const sledGroup = container.querySelector("#m3-sled-svg-group");
  const ropeSouth = container.querySelector("#m3-rope-south");
  const ropeNorth = container.querySelector("#m3-rope-north");

  if (haulSlider) {
    haulSlider.addEventListener("input", () => {
      const val = Number(haulSlider.value);
      state.sledMeters = val;
      if (depthReadout) depthReadout.textContent = `${val.toFixed(1)} / 40.0 m`;
      const xPos = 40 + (val / 40) * 400;
      if (sledGroup) sledGroup.setAttribute("transform", `translate(${xPos}, 64)`);
      if (ropeSouth) ropeSouth.setAttribute("x2", String(xPos));
      if (ropeNorth) ropeNorth.setAttribute("x1", String(xPos + 40));
    });
    haulSlider.addEventListener("change", () => {
      saveQuiet();
    });
  }

  container.querySelectorAll("[data-maneuver]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-maneuver");
      if (state.maneuvers.length >= 5) {
        showNotice(lang === "da"
          ? "For mange manøvrer i røret – nulstil trækket til 0 m og prøv rækkefølgen forfra."
          : "Too many maneuvers logged — reset to 0 m and run the sequence cleanly.");
        return;
      }
      state.maneuvers = [...state.maneuvers, { action: act, meter: Number(state.sledMeters) }];
      save();
    });
  });

  const resetSeqBtn = container.querySelector("#btn-m3-reset-seq");
  if (resetSeqBtn) {
    resetSeqBtn.addEventListener("click", () => {
      state.sledMeters = 0;
      state.maneuvers = [];
      save();
    });
  }

  const wedgeBtn = container.querySelector("#btn-m3-wedge");
  if (wedgeBtn) {
    wedgeBtn.addEventListener("click", () => {
      const cps = missionData.culvertCheckpoints;
      const step1Ok = state.maneuvers.length === 2 &&
        state.maneuvers[0].action === cps[0].action &&
        Math.abs(state.maneuvers[0].meter - cps[0].meter) <= cps[0].tolerance;
      const step2Ok = state.maneuvers.length === 2 &&
        state.maneuvers[1].action === cps[1].action &&
        Math.abs(state.maneuvers[1].meter - cps[1].meter) <= cps[1].tolerance;
      const finalMeterOk = Math.abs(Number(state.sledMeters) - cps[2].meter) <= cps[2].tolerance;

      if (step1Ok && step2Ok && finalMeterOk) {
        state.myS1Solved = true;
        save();
      } else {
        state.sledMeters = 0;
        state.maneuvers = [];
        save();
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Manøvrernes rækkefølge eller metermål i tunnelen stemte ikke – slæden skurrede mod stenløbet og måtte trækkes ud til 0 m!"
          : "Maneuver sequence or meter marks in the culvert did not match — sled scraped the stone invert and was pulled back to 0 m!");
      }
    });
  }

  // Stage 2 Gate
  bindStageLockCard(container, 3, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  // Stage 2: Løfting Visual Spool Cards & Culvert Portal Buttons
  container.querySelectorAll("[data-spool-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.spoolChoice = btn.getAttribute("data-spool-pick");
      save();
    });
  });

  container.querySelectorAll("[data-loft-mouth]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mouthChoice = btn.getAttribute("data-loft-mouth");
      save();
    });
  });

  const loftS2 = container.querySelector("#btn-m3-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      if (state.spoolChoice === missionData.correctSpool && state.mouthChoice === missionData.correctMouth) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Lunterulle eller antændingsmunding stemmer ikke med forholdene ved dæmningen."
          : "Fuse spool or ignition mouth does not match field conditions.");
      }
    });
  }

  // Stage 2: Siegumfeldt Tactile Fuse Cutting Bench + Portal Buttons (NO SLIDERS / NO DROPDOWNS!)
  container.querySelectorAll("[data-cut-cm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.fuseCm = Number(btn.getAttribute("data-cut-cm"));
      save();
    });
  });

  container.querySelectorAll("[data-sieg-mouth]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mouthChoice = btn.getAttribute("data-sieg-mouth");
      save();
    });
  });

  const siegS2 = container.querySelector("#btn-m3-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      if (Number(state.fuseCm) === missionData.correctCm && state.mouthChoice === missionData.correctMouth) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Den afskårne luntelængde eller valgte rørmunding giver ikke de krævede 90 sekunders sikker flugt."
          : "Cut fuse length or culvert mouth does not provide the required 90-second safe escape.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
