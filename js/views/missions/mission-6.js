import { showNotice } from "../../app.js";
import { addPenaltySeconds } from "../../game-timer.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

function renderPortraitSvg(hat, glasses) {
  const hatSvg = hat === "FELT_HAT"
    ? `<path d="M 18 34 Q 50 28 82 34 L 74 30 L 68 14 Q 50 10 32 14 L 26 30 Z" fill="#3d3a33" stroke="#1c1b18" stroke-width="2"/>`
    : (hat === "CAP"
      ? `<path d="M 22 33 Q 50 16 76 31 L 84 34 Q 55 36 22 33 Z" fill="#4f564c" stroke="#1c1b18" stroke-width="2"/>`
      : `<path d="M 30 34 Q 50 18 70 34" fill="#4a3b2c" stroke="#1c1b18" stroke-width="2"/>`);

  const glassesSvg = glasses === "PLAIN_GLASS"
    ? `<g stroke="#2b2620" stroke-width="2.2" fill="rgba(255,255,255,0.28)">
        <circle cx="40" cy="48" r="8"/>
        <circle cx="60" cy="48" r="8"/>
        <line x1="48" y1="48" x2="52" y2="48"/>
      </g>`
    : (glasses === "DARK_GLASS"
      ? `<g stroke="#141414" stroke-width="2.2" fill="rgba(22,22,22,0.85)">
          <rect x="31" y="42" width="17" height="12" rx="3"/>
          <rect x="52" y="42" width="17" height="12" rx="3"/>
          <line x1="48" y1="47" x2="52" y2="47"/>
        </g>`
      : "");

  return `<svg viewBox="0 0 100 108" style="width:94px;height:102px;display:block;margin:0 auto;background:#e6e0cf;border:1px solid #8c8575;">
    <!-- Skuldre & frakke -->
    <path d="M 12 108 Q 20 80 50 80 Q 80 80 88 108 Z" fill="#4b4e48" stroke="#23221f" stroke-width="2"/>
    <polygon points="42,80 50,96 58,80" fill="#f2ede0"/>
    <polygon points="48,84 52,84 51,102 49,102" fill="#2b3d54"/>
    <!-- Ansigt -->
    <ellipse cx="50" cy="50" rx="20" ry="24" fill="#eadbc4" stroke="#23221f" stroke-width="1.8"/>
    <circle cx="41" cy="48" r="1.8" fill="#23221f"/>
    <circle cx="59" cy="48" r="1.8" fill="#23221f"/>
    <path d="M 48 51 L 47 58 L 52 58" fill="none" stroke="#5a4c3b" stroke-width="1.5"/>
    <path d="M 42 65 Q 50 67 58 65" fill="none" stroke="#3b332b" stroke-width="1.6"/>
    ${glassesSvg}
    ${hatSvg}
  </svg>`;
}

export function initMission6(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(6, "OERUM_COVER");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m6_v30_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    folderAssign: {},
    selectedFolderId: null,
    routeNodes: [],
    myS1Solved: false,
    stage2Unlocked: false,
    loftSeries: "H",
    loftDisguise: "CAP_DARK",
    siegHat: "NONE",
    siegGlasses: "NONE",
    siegRole: "FORESTER",
    siegAlias: "",
    siegStamp: "",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission6(container, char, missionData, onComplete);
  };

  const foldersInZone = (z) => missionData.folders.filter((f) => (state.folderAssign[f.id] || "TRAY") === z);

  // Polyline points for Siegumfeldt's chosen escape route on the grounds map
  const polyPoints = state.routeNodes.map((nid) => {
    const nd = missionData.mapNodes.find((x) => x.id === nid);
    return nd ? `${nd.x},${nd.y}` : "";
  }).filter(Boolean).join(" ");

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • FARVEMÆRKEDE MAPPER & FLUGTEN MOD ROMS HULE" : "STAGE 1 • COLOR-CODED FOLDERS & ESCAPE TOWARD ROMS HULE"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVRIDERGAARDENS GRUNDPLAN • DØRE & HEGN" : "FORESTER'S GROUNDS • DOORS & FENCING"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>Udgang fra huset:</strong> Verandadøren mod sydvest (V2) binder i karmen og vender mod gårdspladsen, mens stuens Nordvindue (V1) åbner lydløst ud mod skyggen." : "<strong>House exit:</strong> The Veranda Door (V2) sticks loudly and faces the courtyard, whereas the living-room North Window (V1) opens silently into shadow."}</li>
            <li>${lang === "da" ? "<strong>Gennem haven:</strong> Stien omme ved Væksthuset (H2) er spærret af nyt vildthegn, mens løvgangen langs Bøgehækken (H1) giver fri passage mod både Roms Hule (U1) og Skovvejen (U2)." : "<strong>Across the garden:</strong> The Greenhouse path (H2) is blocked by deer fencing, while the Beech Hedge (H1) gives cover toward both Roms Hule (U1) and Forest Road (U2)."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "På kontoret ligger fire umærkede sagsmapper kun adskilt af deres farvede ryg og laksegl. Træk hver mappe over i enten Bollerups kurértaske, kakkelovnens flammer eller lad den ligge fremme på skrivebordet."
          : "Four unlabeled folders lie on the desk, distinguished only by spine color and wax seal. Drag each folder into Bollerup's briefcase, the stove fire, or leave it open on the desk."}</p>

        <div class="office-desk-board">
          <div class="office-targets-grid">
            <!-- Kurértaske til Bollerup -->
            <div class="office-dropzone zone-briefcase" data-folder-zone="BRIEFCASE">
              <div class="office-zone-head">
                <span>💼 ${lang === "da" ? "KURÉRTASKE" : "BRIEFCASE"}</span>
                <small>${lang === "da" ? "Til Bollerup" : "To Bollerup"}</small>
              </div>
              ${foldersInZone("BRIEFCASE").length
                ? foldersInZone("BRIEFCASE").map((f) => `
                  <div class="folder-visual-card ${state.selectedFolderId === f.id ? "selected-crate" : ""}" data-drag-folder="${f.id}">
                    <span class="folder-spine-bar" style="background:${f.spineHex};"></span>
                    <div class="folder-top-row">
                      <strong>${f.code}</strong>
                      <span class="folder-wax-dot" style="background:${f.sealHex};"></span>
                    </div>
                  </div>
                `).join("")
                : `<span class="chamber-empty-hint">${lang === "da" ? "Træk regnskabsmappe hertil" : "Drop ledger folder here"}</span>`}
            </div>

            <!-- Kakkelovnen -->
            <div class="office-dropzone zone-stove" data-folder-zone="STOVE">
              <div class="office-zone-head">
                <span>🔥 ${lang === "da" ? "KAKKELOVN" : "IRON STOVE"}</span>
                <small>${lang === "da" ? "Brændes straks" : "Burn now"}</small>
              </div>
              ${foldersInZone("STOVE").length
                ? foldersInZone("STOVE").map((f) => `
                  <div class="folder-visual-card ${state.selectedFolderId === f.id ? "selected-crate" : ""}" data-drag-folder="${f.id}">
                    <span class="folder-spine-bar" style="background:${f.spineHex};"></span>
                    <div class="folder-top-row">
                      <strong>${f.code}</strong>
                      <span class="folder-wax-dot" style="background:${f.sealHex};"></span>
                    </div>
                  </div>
                `).join("")
                : `<span class="chamber-empty-hint">${lang === "da" ? "Træk farlige papirer hertil" : "Drop incriminating files here"}</span>`}
            </div>

            <!-- Skrivebordet -->
            <div class="office-dropzone zone-desk" data-folder-zone="DESK">
              <div class="office-zone-head">
                <span>✒️ ${lang === "da" ? "SKRIVEBORD" : "OFFICE DESK"}</span>
                <small>${lang === "da" ? "Uskyldigt dække" : "Harmless cover"}</small>
              </div>
              ${foldersInZone("DESK").length
                ? foldersInZone("DESK").map((f) => `
                  <div class="folder-visual-card ${state.selectedFolderId === f.id ? "selected-crate" : ""}" data-drag-folder="${f.id}">
                    <span class="folder-spine-bar" style="background:${f.spineHex};"></span>
                    <div class="folder-top-row">
                      <strong>${f.code}</strong>
                      <span class="folder-wax-dot" style="background:${f.sealHex};"></span>
                    </div>
                  </div>
                `).join("")
                : `<span class="chamber-empty-hint">${lang === "da" ? "Træk dæk-mappe hertil" : "Drop cover folder here"}</span>`}
            </div>
          </div>

          <div class="dnd-staging-pool" data-folder-zone="TRAY">
            <span class="dnd-pool-title">${lang === "da" ? "ARKIVBAKKE PÅ REOLEN (SE RYGFARVE & LAKSEGL – TRÆK MAPPERNE PÅ PLADS):" : "SHELF TRAY (CHECK SPINE & WAX SEAL COLORS — DRAG FOLDERS):"}</span>
            <div class="dnd-cards-wrap">
              ${foldersInZone("TRAY").map((f) => `
                <div class="folder-visual-card ${state.selectedFolderId === f.id ? "selected-crate" : ""}" data-drag-folder="${f.id}">
                  <span class="folder-spine-bar" style="background:${f.spineHex};"></span>
                  <div class="folder-top-row">
                    <strong>${f.code}</strong>
                    <span class="folder-wax-dot" style="background:${f.sealHex};"></span>
                  </div>
                  <small style="display:block;margin-top:3px;color:#555046;font-size:0.73rem;">${pick(f.sub)}</small>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-m6-clear-folders" class="btn btn-sm btn-muted">${lang === "da" ? "Læg tilbage i bakke" : "Reset tray"}</button>
          <button type="button" id="btn-m6-loft-s1" class="btn btn-primary">${lang === "da" ? "SIKR KONTORET FØR RAZZIAEN" : "SECURE OFFICE BEFORE RAID"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "ARKIVETS FARVENØGLE & VAGTOBSERVATION VED SKOVBRYNET" : "COLOR ARCHIVE KEY & SENTRY WATCH AT WOODLAND EDGE"}</span>
          <ul class="intel-list">
            <li><span class="color-swatch-inline" style="background:#2d6a4f;"></span> + <span class="color-dot-inline" style="background:#c1121f;"></span> : ${lang === "da" ? "Skovdistriktets hovedregnskab (bringes til stadsingeniør Bollerup i kurértasken)." : "District master ledger (send to Engineer Bollerup in the briefcase)."}</li>
            <li><span class="color-swatch-inline" style="background:#2d6a4f;"></span> + <span class="color-dot-inline" style="background:#e9c46a;"></span> : ${lang === "da" ? "Ordinær skovhugst- og brændeliste 1943 (efterlades synligt på skrivebordet)." : "Ordinary 1943 timber & firewood log (leave openly on the desk)."}</li>
            <li><span class="color-swatch-inline" style="background:#264653;"></span> + <span class="color-dot-inline" style="background:#c1121f;"></span> ${lang === "da" ? "samt" : "and"} <span class="color-swatch-inline" style="background:#9b2226;"></span> + <span class="color-dot-inline" style="background:#1d3557;"></span> : ${lang === "da" ? "Munkebjerg-sprængskitsen (500 kg) og dæknavnelisten (brændes begge i kakkelovnen)." : "Munkebjerg 500 kg blast sketch & alias list (burn both in the stove)."}</li>
            <li style="margin-top:4px;">${lang === "da" ? "<strong>Udkig ved vejen:</strong> En sort Gestapo-vogn holder allerede ved udmundingen af Skovvejen (U2) – kun kløften ved Roms Hule (U1) er fri i skovkanten!" : "<strong>Road watch:</strong> A black Gestapo sedan already blocks the end of Forest Road (U2) — only Roms Hule ravine (U1) is clear at the woods!"}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Mariannes varsel giver jer kun minutter! Klik de tre punkter på havens flugtkort i rækkefølge (udgang fra huset → dækning gennem haven → udgang i skoven)."
          : "Marianne's warning leaves mere minutes! Tap the three waypoints on the garden map in sequence (house exit → garden cover → woodland exit)."}</p>

        <div class="escape-map-box">
          <svg viewBox="0 0 540 228" class="tactical-map-svg" style="background:#141815;border-radius:4px;border:1px solid #3c433d;">
            <!-- Hus tv, Have i midten, Skov th -->
            <rect x="24" y="30" width="110" height="172" fill="#2e2b25" stroke="#8c8575" stroke-width="2"/>
            <text x="72" y="122" text-anchor="middle" font-size="10" fill="#dcd5c4" font-family="monospace">${lang === "da" ? "SKOVRIDER-" : "FORESTER"}</text>
            <text x="72" y="135" text-anchor="middle" font-size="10" fill="#dcd5c4" font-family="monospace">${lang === "da" ? "GÅRDEN" : "HOUSE"}</text>

            <rect x="148" y="20" width="228" height="190" rx="4" fill="#1e271f" stroke="#455246" stroke-width="1.5" stroke-dasharray="5 4"/>
            <text x="262" y="36" text-anchor="middle" font-size="9" fill="#9eb09f" font-family="monospace">${lang === "da" ? "HAVE & HEGN" : "GARDEN"}</text>

            <path d="M 390 12 L 525 12 L 525 216 L 390 216 Q 412 114 390 12 Z" fill="#182219" stroke="#455246" stroke-width="1.5"/>

            <!-- Mulige stier -->
            <g stroke="rgba(210,205,190,0.22)" stroke-width="2" stroke-dasharray="4 4">
              <line x1="118" y1="74" x2="282" y2="68"/>
              <line x1="118" y1="74" x2="282" y2="170"/>
              <line x1="118" y1="174" x2="282" y2="68"/>
              <line x1="118" y1="174" x2="282" y2="170"/>
              <line x1="282" y1="68" x2="448" y2="72"/>
              <line x1="282" y1="68" x2="448" y2="172"/>
              <line x1="282" y1="170" x2="448" y2="72"/>
              <line x1="282" y1="170" x2="448" y2="172"/>
            </g>

            <!-- Valgt flugtstreg -->
            ${polyPoints ? `<polyline points="${polyPoints}" fill="none" stroke="#fce18b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : ""}

            <!-- Klikbare knudepunkter -->
            ${missionData.mapNodes.map((nd) => {
              const stepNum = state.routeNodes.indexOf(nd.id) + 1;
              const active = stepNum > 0;
              return `<g class="escape-node-circle" data-map-node="${nd.id}">
                <circle cx="${nd.x}" cy="${nd.y}" r="${active ? 14 : 11}" fill="${active ? "#2f4f30" : "#2b3038"}" stroke="${active ? "#fce18b" : "#b8b0a0"}" stroke-width="2.2"/>
                ${active ? `<text x="${nd.x}" y="${nd.y + 4}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fce18b" font-family="monospace">${stepNum}</text>` : ""}
                <rect x="${nd.x - 54}" y="${nd.y + 16}" width="108" height="17" rx="3" fill="rgba(16,18,20,0.85)"/>
                <text x="${nd.x}" y="${nd.y + 28}" text-anchor="middle" font-size="9" fill="#efe9d8" font-family="monospace">${pick(nd.label)}</text>
              </g>`;
            }).join("")}
          </svg>

          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span style="font-family:'Special Elite',monospace;font-size:0.8rem;">
              ${lang === "da" ? "Valgt rute:" : "Chosen path:"}
              <strong>${state.routeNodes.length ? state.routeNodes.join(" → ") : (lang === "da" ? "(klik 3 punkter på kortet)" : "(tap 3 nodes on map)")}</strong>
            </span>
            <button type="button" id="btn-m6-rst-map" class="btn btn-sm btn-muted">${lang === "da" ? "Nulstil kort" : "Reset map"}</button>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m6-sieg-s1" class="btn btn-primary">${lang === "da" ? "FORSVIND GENNEM HAVEN" : "SLIP THROUGH GARDEN"}</button>
        </div>
      `) : `
        <div>
          <p class="solved-note">${isLofting
            ? (lang === "da"
              ? "Hovedregnskabet er i kurértasken til Bollerup, sprængskitsen brænder i kakkelovnen, og hugstlisten ligger som dække på bordet."
              : "Master ledger packed for Bollerup, blast sketch burning in the stove, and harmless timber list left on the desk.")
            : (lang === "da"
              ? "To timer før Gestapo slår døren ind, går flugten lydløst ud ad Nordvinduet (V1), langs Bøgehækken (H1) og ned i Roms Hule (U1)."
              : "Two hours before Gestapo arrives, you slip out the North Window (V1), along the Beech Hedge (H1) and down into Roms Hule (U1).")}</p>

          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? "<strong>Grundplanens frie vej:</strong> Ud ad Nordvinduet (V1) → Langs Bøgehækken (H1) (Verandadøren V2 og Væksthuset H2 er ubrugelige)."
                : "<strong>Clear grounds path:</strong> North Window (V1) → Beech Hedge (H1) (Veranda V2 & Greenhouse H2 blocked).")
              : (lang === "da"
                ? "<strong>Farvenøgle:</strong> Grøn ryg + rød prik = Kurértaske (Bollerup) • Grøn ryg + gul prik = Skrivebord • Blå+rød samt Rød+blå = Kakkelovn."
                : "<strong>Color key:</strong> Green+red dot = Briefcase • Green+yellow dot = Desk • Blue+red & Red+blue = Stove.")}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m6-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1-detaljer igen" : "Reopen Stage 1 view"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
    </div>

    ${renderStageLockCard(6, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • LEGITIMATIONSKORT-VÆRKSTEDET I HORSENS" : "STAGE 2 • FORGED ID WORKSHOP IN HORSENS"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "DÆKAFTALE MED PASTOR VAGN SCHOUSBO • ØRUM PRÆSTEGÅRD" : "SAFE-HOUSE ARRANGEMENT • PASTOR SCHOUSBO AT ØRUM"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Efter razziaen mod Skovridergården standses alle rejsende med titel af <em>Skovfoged</em> eller <em>Landmåler</em> i Østjylland." : "Following the forester's house raid, travelers listed as <em>Forester</em> or <em>Surveyor</em> are detained across East Jutland."}</li>
            <li>${lang === "da" ? "Kvarteret i Ørum Præstegård venter en <strong>Handelsrejsende</strong> under dæknavnet <strong>CHRISTOFFERSEN</strong>." : "Ørum Parsonage expects a <strong>Traveling Salesman</strong> under the alias <strong>CHRISTOFFERSEN</strong>."}</li>
          </ul>
        </div>

        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "KOMMUNAL KONTROLSTEMPEL-MATRICE (BLANKETSERIE × STILLING)" : "MUNICIPAL STAMP MATRIX (FORM SERIES × OCCUPATION)"}</span>
          <table class="stamp-matrix-table">
            <thead>
              <tr>
                <th>${lang === "da" ? "Blanket" : "Series"}</th>
                <th>${lang === "da" ? "Skovfoged" : "Forester"}</th>
                <th>${lang === "da" ? "Handelsrejsende" : "Salesman"}</th>
                <th>${lang === "da" ? "Landmåler" : "Surveyor"}</th>
              </tr>
            </thead>
            <tbody>
              ${missionData.stampMatrix.map((row) => `
                <tr>
                  <td><strong>${row.series}</strong></td>
                  <td>${row.forester}</td>
                  <td>${row.salesman}</td>
                  <td>${row.surveyor}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Før trykkerens benyttede blanketserie og det valgte foto-signalement i Horsens ind i kartoteket, så kontrolstemplet stemmer overens."
          : "Log the Horsens printer's form series and the chosen photo disguise so the municipal stamp matches."}</p>

        <div class="dispatch-controls">
          <select id="m6-loft-series" class="room-select">
            <option value="H" ${state.loftSeries === "H" ? "selected" : ""}>Blanket-serie H</option>
            <option value="K" ${state.loftSeries === "K" ? "selected" : ""}>Blanket-serie K</option>
            <option value="M" ${state.loftSeries === "M" ? "selected" : ""}>Blanket-serie M</option>
          </select>
          <select id="m6-loft-disguise" class="room-select">
            <option value="CAP_DARK" ${state.loftDisguise === "CAP_DARK" ? "selected" : ""}>${lang === "da" ? "Sixpence & mørke solglas" : "Flat cap & dark glasses"}</option>
            <option value="FELT_PLAIN" ${state.loftDisguise === "FELT_PLAIN" ? "selected" : ""}>${lang === "da" ? "Blød filthat & klart vinduesglas" : "Soft felt hat & plain window-glass"}</option>
            <option value="BARE_PLAIN" ${state.loftDisguise === "BARE_PLAIN" ? "selected" : ""}>${lang === "da" ? "Uden hat & klart vinduesglas" : "Bareheaded & plain glass"}</option>
          </select>
          <button type="button" id="btn-m6-s2-loft" class="btn btn-primary">${lang === "da" ? "GODKEND KARTOTEKSKORT" : "APPROVE RECORD"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "TRYKKERENS & OPTIKERENS SEDDEL I HORSENS" : "PRINTER & OPTICIAN SLIP IN HORSENS"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>Råblanket på bordet:</strong> Horsens Købstad, <strong>Blanket-serie K</strong>." : "<strong>Blank card stock:</strong> Horsens Municipality, <strong>Form Series K</strong>."}</li>
            <li>${lang === "da" ? "<strong>Foto-ændring:</strong> Tyske vagter på stationen udtager folk uden hat, i sixpence eller med mørke solglas. Optikeren har derfor tilpasset et <strong>hornstel med almindeligt vinduesglas</strong> kombineret med <strong>blød filthat</strong>." : "<strong>Photo disguise:</strong> Station patrols pull aside bareheaded men, flat caps, and dark lenses. The optician fitted <strong>horn-rimmed frames with plain window glass</strong> paired with a <strong>soft felt hat</strong>."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Saml dit falske legitimationskort herunder: sæt portrættets udstyr, vælg den dæk-stilling og det dæknavn præstegården venter, og påfør det 3-cifrede kontrolstempel."
          : "Assemble your forged ID card below: configure the portrait disguise, pick the cover occupation and alias expected at the parsonage, and apply the 3-digit control stamp."}</p>

        <div class="id-card-workbench">
          <div class="id-card-header">
            <span>LEGITIMATIONSKORT • HORSENS KØBSTAD</span>
            <span style="font-size:0.78rem;">SERIE K</span>
          </div>

          <div class="id-card-body">
            <div class="id-photo-frame">
              ${renderPortraitSvg(state.siegHat, state.siegGlasses)}
              <div class="id-stamp-seal">
                <span>KONTROL</span>
                <strong>${state.siegStamp ? state.siegStamp : "---"}</strong>
              </div>
            </div>

            <div class="id-fields-col">
              <div>
                <small style="font-family:'Special Elite',monospace;display:block;margin-bottom:4px;">${lang === "da" ? "1. Hovedbeklædning på foto:" : "1. Headwear in photo:"}</small>
                <div class="disguise-toggle-row">
                  <button type="button" class="btn btn-sm ${state.siegHat === "NONE" ? "btn-primary" : "btn-muted"}" data-hat="NONE">${lang === "da" ? "Uden hat" : "No hat"}</button>
                  <button type="button" class="btn btn-sm ${state.siegHat === "CAP" ? "btn-primary" : "btn-muted"}" data-hat="CAP">${lang === "da" ? "Sixpence" : "Flat cap"}</button>
                  <button type="button" class="btn btn-sm ${state.siegHat === "FELT_HAT" ? "btn-primary" : "btn-muted"}" data-hat="FELT_HAT">${lang === "da" ? "Blød filthat" : "Soft felt hat"}</button>
                </div>
              </div>

              <div>
                <small style="font-family:'Special Elite',monospace;display:block;margin-bottom:4px;">${lang === "da" ? "2. Briller på foto:" : "2. Spectacles in photo:"}</small>
                <div class="disguise-toggle-row">
                  <button type="button" class="btn btn-sm ${state.siegGlasses === "NONE" ? "btn-primary" : "btn-muted"}" data-gl="NONE">${lang === "da" ? "Ingen" : "None"}</button>
                  <button type="button" class="btn btn-sm ${state.siegGlasses === "DARK_GLASS" ? "btn-primary" : "btn-muted"}" data-gl="DARK_GLASS">${lang === "da" ? "Mørke solglas" : "Dark lenses"}</button>
                  <button type="button" class="btn btn-sm ${state.siegGlasses === "PLAIN_GLASS" ? "btn-primary" : "btn-muted"}" data-gl="PLAIN_GLASS">${lang === "da" ? "Klart vinduesglas" : "Plain window-glass"}</button>
                </div>
              </div>

              <div class="dispatch-controls" style="margin-top:4px;">
                <select id="m6-sieg-role" class="room-select">
                  <option value="FORESTER" ${state.siegRole === "FORESTER" ? "selected" : ""}>${lang === "da" ? "Stilling: Skovfoged" : "Role: Forester"}</option>
                  <option value="SALESMAN" ${state.siegRole === "SALESMAN" ? "selected" : ""}>${lang === "da" ? "Stilling: Handelsrejsende" : "Role: Traveling Salesman"}</option>
                  <option value="SURVEYOR" ${state.siegRole === "SURVEYOR" ? "selected" : ""}>${lang === "da" ? "Stilling: Landmåler" : "Role: Surveyor"}</option>
                </select>
                <input type="text" id="m6-sieg-alias" class="code-input" value="${state.siegAlias}" placeholder="${lang === "da" ? "Dæknavn på kortet..." : "Surname on card..."}">
                <input type="text" id="m6-sieg-stamp" maxlength="3" class="code-input" style="max-width:135px;" value="${state.siegStamp}" placeholder="${lang === "da" ? "Stempel (3 cifre)" : "Stamp (3 digits)"}">
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m6-sieg-s2" class="btn btn-primary">${lang === "da" ? "STEMPL & UNDERSKRIV KORTET" : "STAMP & SIGN ID CARD"}</button>
        </div>
      `) : `<p class="solved-note">${isLofting
        ? (lang === "da"
          ? "Dækprofilen på Blanket-serie K (Kontrolstempel 472) er registreret – pastor Vagn Schousbo i Ørum Præstegård er varskoet om 'handelsrejsende Christoffersen'."
          : "Cover profile on Series K (Control Stamp 472) logged — Pastor Schousbo at Ørum Parsonage awaits 'traveling salesman Christoffersen'.")
        : (lang === "da"
          ? "Med blød filthat, briller med almindeligt vinduesglas og stempel 472 passerer 'handelsrejsende Christoffersen' tyskernes perronkontrol på vej mod Ørum Præstegård."
          : "Wearing a soft felt hat, plain window-glass spectacles and stamp 472, 'traveling salesman Christoffersen' clears station control bound for Ørum Parsonage.")}</p>`}
    </div>` : ""}
  </div>`;

  // Reopen Stage 1 button
  const reopenBtn = container.querySelector("#btn-m6-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
      state.myS1Solved = false;
      save();
    });
  }

  // Stage 1: Lofting Visual Color Folder Drag-and-Drop + Tap Fallback
  const moveFolder = (fid, zone) => {
    if (!fid || !zone) return;
    if (zone === "TRAY") {
      delete state.folderAssign[fid];
    } else {
      state.folderAssign[fid] = zone;
    }
    state.selectedFolderId = null;
    save();
  };

  container.querySelectorAll("[data-drag-folder]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const fid = card.getAttribute("data-drag-folder");
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const clearHovers = () => {
        container.querySelectorAll("[data-folder-zone]").forEach((z) => z.classList.remove("drag-hover"));
      };

      const findZoneAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest("[data-folder-zone]") : null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 7) {
          dragging = true;
          const fObj = missionData.folders.find((x) => x.id === fid);
          ghost = document.createElement("div");
          ghost.className = "dnd-floating-ghost";
          ghost.textContent = `📁 ${fObj ? fObj.code : fid}`;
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
            moveFolder(fid, z.getAttribute("data-folder-zone"));
          }
        } else {
          state.selectedFolderId = state.selectedFolderId === fid ? null : fid;
          save();
        }
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  container.querySelectorAll("[data-folder-zone]").forEach((zEl) => {
    zEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-drag-folder]")) return;
      if (state.selectedFolderId) {
        moveFolder(state.selectedFolderId, zEl.getAttribute("data-folder-zone"));
      }
    });
  });

  const clrFolders = container.querySelector("#btn-m6-clear-folders");
  if (clrFolders) {
    clrFolders.addEventListener("click", () => {
      state.folderAssign = {};
      state.selectedFolderId = null;
      save();
    });
  }

  const loftS1 = container.querySelector("#btn-m6-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const ok = missionData.folders.every((f) => state.folderAssign[f.id] === f.target);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "En eller flere mapper ligger forkert – kontrollér både rygfarve og laksegl-farve nøje!"
          : "One or more folders are misplaced — check both spine color and wax-seal color!");
      }
    });
  }

  // Stage 1: Siegumfeldt Interactive Escape Map Nodes
  container.querySelectorAll("[data-map-node]").forEach((ndEl) => {
    ndEl.addEventListener("click", () => {
      const nid = ndEl.getAttribute("data-map-node");
      if (state.routeNodes.includes(nid)) {
        state.routeNodes = state.routeNodes.filter((x) => x !== nid);
      } else if (state.routeNodes.length < 3) {
        state.routeNodes = [...state.routeNodes, nid];
      }
      save();
    });
  });

  const rstMapBtn = container.querySelector("#btn-m6-rst-map");
  if (rstMapBtn) {
    rstMapBtn.addEventListener("click", () => {
      state.routeNodes = [];
      save();
    });
  }

  const siegS1 = container.querySelector("#btn-m6-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const ok = state.routeNodes.length === 3 &&
        missionData.correctEscapeRoute.every((id, idx) => state.routeNodes[idx] === id);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        state.routeNodes = [];
        save();
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Flugtruten blev blokeret af låst dør, hegn eller Gestapos vogn ved vejen – ruten er nulstillet."
          : "Escape route hit a stuck door, fence, or Gestapo car — path reset.");
      }
    });
  }

  // Stage 2 Gate
  bindStageLockCard(container, 6, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  // Stage 2: Lofting
  const loftS2 = container.querySelector("#btn-m6-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      state.loftSeries = container.querySelector("#m6-loft-series").value;
      state.loftDisguise = container.querySelector("#m6-loft-disguise").value;
      if (state.loftSeries === missionData.correctCover.series && state.loftDisguise === "FELT_PLAIN") {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Blanketserien eller det valgte foto-signalement stemmer ikke med værkstedet i Horsens."
          : "Form series or photo disguise does not match the Horsens workshop.");
      }
    });
  }

  // Stage 2: Siegumfeldt Interactive ID Card Builder
  const syncCardInputs = () => {
    const rSel = container.querySelector("#m6-sieg-role");
    const aInp = container.querySelector("#m6-sieg-alias");
    const sInp = container.querySelector("#m6-sieg-stamp");
    if (rSel) state.siegRole = rSel.value;
    if (aInp) state.siegAlias = aInp.value;
    if (sInp) state.siegStamp = sInp.value;
  };

  container.querySelectorAll("[data-hat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      syncCardInputs();
      state.siegHat = btn.getAttribute("data-hat");
      save();
    });
  });

  container.querySelectorAll("[data-gl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      syncCardInputs();
      state.siegGlasses = btn.getAttribute("data-gl");
      save();
    });
  });

  const siegS2 = container.querySelector("#btn-m6-sieg-s2");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      syncCardInputs();
      const cc = missionData.correctCover;
      const disguiseOk = state.siegHat === cc.hat && state.siegGlasses === cc.glasses;
      const roleOk = state.siegRole === cc.role;
      const aliasOk = matchesCode(state.siegAlias, [cc.alias]);
      const stampOk = (state.siegStamp || "").trim() === cc.stamp;

      if (disguiseOk && roleOk && aliasOk && stampOk) {
        state.myS2Solved = true;
        save();
      } else if (!disguiseOk) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Portrættets hovedbeklædning eller briller vil vække opsigt ved perronkontrollen!"
          : "Portrait headwear or glasses will trigger station inspection!");
      } else if (!roleOk || !aliasOk) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Stilling eller dæknavn på kortet passer ikke med aftalen i Ørum Præstegård."
          : "Occupation or surname on the card does not match the Ørum Parsonage arrangement.");
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Det 3-cifrede kontrolstempel passer ikke til blanketserien og stillingen i matricen."
          : "The 3-digit control stamp does not match form series and occupation in the matrix.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
