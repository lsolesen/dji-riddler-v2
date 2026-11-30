import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

const VALVE_STATES = ["OPEN", "SHUT", "DRAIN"];

function valveLabel(st, lang) {
  if (lang === "da") {
    return st === "OPEN" ? "ÅBEN" : (st === "SHUT" ? "SPÆRRET" : "DRÆN");
  }
  return st === "OPEN" ? "OPEN" : (st === "SHUT" ? "SHUT" : "DRAIN");
}

function valveAngle(st) {
  return st === "OPEN" ? 0 : (st === "SHUT" ? 60 : 120);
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
  const storageKey = `svovlkridt_m2_v24_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    timeIdx: 1,
    coverInput: "",
    valves: { A: "SHUT", B: "OPEN", C: "OPEN" },
    crateAssign: {},
    myS1Solved: false,
    stage2Unlocked: false,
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

  const slot = missionData.campusSchedule[state.timeIdx] || missionData.campusSchedule[0];

  const southKg = missionData.crates.reduce((sum, cr) => (
    state.crateAssign[cr.id] === "SOUTH" ? sum + cr.kg : sum
  ), 0);
  const eastKg = missionData.crates.reduce((sum, cr) => (
    state.crateAssign[cr.id] === "EAST" ? sum + cr.kg : sum
  ), 0);

  // Switchboard SVG coordinates for visual patch cords
  const leftY = { B1: 36, B2: 68, B3: 100, P2: 142, P4: 174 };
  const rightY = { L11: 48, L14: 96, L18: 144 };
  const rY1 = leftY[state.redFrom] || 36;
  const rY2 = rightY[state.redTo] || 96;
  const gY1 = leftY[state.greenFrom] || 142;
  const gY2 = rightY[state.greenTo] || 96;

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • IDRÆTSSKOLENS RENSNINGSANLÆG & SLUSEPULT" : "STAGE 1 • SPORTS SCHOOL FILTER PLANT & VALVE PIT"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="campus-time-bar">
          <div class="campus-time-head">
            <span>${lang === "da" ? "IDRÆTSSKOLENS VAGT- & AKTIVITETSKORT" : "CAMPUS MOVEMENT & SENTRY MAP"}</span>
            <span class="campus-clock-pill">KL. ${slot.time}</span>
          </div>
          <input type="range" id="m2-time-slider" min="0" max="${missionData.campusSchedule.length - 1}" step="1" value="${state.timeIdx}" style="width:100%;">
          <div class="campus-activity-note ${slot.clear ? "is-clear" : ""}">
            <strong>${slot.time}:</strong> ${pick(slot.note)}
          </div>
        </div>

        <div class="tactical-map-frame" style="margin-bottom:12px;">
          <svg viewBox="0 0 560 260" class="tactical-map-svg">
            <rect x="0" y="0" width="560" height="260" fill="#e9e2ce"/>
            <!-- Nørreskoven skovbryn -->
            <path d="M 380 0 L 560 0 L 560 260 L 310 260 Q 355 140 380 0 Z" fill="#cfd8c4"/>
            <!-- Nørreskovstien -->
            <path d="M 190 255 Q 340 235 545 160" stroke="#9b8b6e" stroke-width="8" fill="none" stroke-dasharray="10 4"/>
            <text x="415" y="248" font-size="11" fill="#4b463c" font-family="monospace">Nørreskovstien</text>

            <!-- Hovedbygning -->
            <rect x="36" y="34" width="150" height="68" rx="3" fill="#d9cbb0" stroke="#3b3a36" stroke-width="2"/>
            <text x="111" y="66" text-anchor="middle" font-size="11" font-weight="bold" fill="#23221f" font-family="monospace">${lang === "da" ? "HOVEDBYGNING" : "MAIN BUILDING"}</text>
            <text x="111" y="82" text-anchor="middle" font-size="9" fill="#4a463d" font-family="monospace">${lang === "da" ? "(Foredragssal)" : "(Lecture Hall)"}</text>

            <!-- Svømmebassin & Idrætsplads -->
            <rect x="195" y="96" width="118" height="58" rx="4" fill="#bcd2d8" stroke="#2b3d54" stroke-width="1.8"/>
            <text x="254" y="129" text-anchor="middle" font-size="10" fill="#1e3144" font-family="monospace">${lang === "da" ? "SVØMMEBASSIN" : "SWIMMING POOL"}</text>

            <!-- Materialeskur -->
            <rect x="315" y="172" width="66" height="36" rx="2" fill="#d5c6aa" stroke="#3b3a36" stroke-width="1.8"/>
            <text x="348" y="194" text-anchor="middle" font-size="9" fill="#23221f" font-family="monospace">${lang === "da" ? "SKUR" : "SHED"}</text>

            <!-- Rensningsanlæg / Sandfilter -->
            <rect x="405" y="168" width="118" height="54" rx="3" fill="${slot.clear ? "#d5ead7" : "#dfd9c8"}" stroke="${slot.clear ? "#2f4f30" : "#3b3a36"}" stroke-width="2.4"/>
            <text x="464" y="191" text-anchor="middle" font-size="10" font-weight="bold" fill="#23221f" font-family="monospace">${lang === "da" ? "SANDFILTER" : "SAND FILTER"}</text>
            <text x="464" y="207" text-anchor="middle" font-size="9" fill="#3a3832" font-family="monospace">${lang === "da" ? "Syd & Øst-brønd" : "South & East Pit"}</text>

            <!-- Dynamisk aktivitetsmarkør -->
            <circle cx="${slot.markerX}" cy="${slot.markerY}" r="12" fill="${slot.clear ? "#2f4f30" : "#8a241c"}" stroke="#fff" stroke-width="2"/>
            <rect x="${Math.min(410, Math.max(10, slot.markerX - 62))}" y="${Math.max(8, slot.markerY - 34)}" width="128" height="18" rx="3" fill="rgba(24,23,20,0.84)"/>
            <text x="${Math.min(474, Math.max(74, slot.markerX + 2))}" y="${Math.max(20, slot.markerY - 22)}" text-anchor="middle" font-size="9.5" fill="#fce18b" font-family="monospace">${pick(slot.tag)}</text>
          </svg>
        </div>

        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FORSTANDER THOMSENS RØRTEGNING • RENSNINGSANLÆGGET" : "PRINCIPAL THOMSEN'S PIPE DIAGRAM • FILTER PLANT"}</span>
          <ul class="intel-list">
            <li><strong>Sluse A (Hovedtilløb fra skolen):</strong> Holdes <strong>ÅBEN</strong> via omløbsrøret, så vandtrykket i hovedbygningen ikke falder.</li>
            <li><strong>Sluse B (Indløb til Syd-filteret):</strong> Sættes på <strong>SPÆRRET</strong>, så kammeret til Tirsbæk-sækkene forbliver tørlagt.</li>
            <li><strong>Sluse C (Bundventil under Syd-filter &amp; Øst-brønd):</strong> Sættes på <strong>DRÆN</strong> for at lede sivende bundvand bort.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Indstil kortets klokkeslæt på det eneste tidspunkt uden færdsel ved anlægget, og anfør banestemplet på den ufarlige kridtkasse, så skolen kan føre den på modtagerkvitteringen ved skuret."
          : "Set the map clock to the sole quiet window around the plant, and enter the stencil code of the harmless chalk crate for the school's shed receipt."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m2-cover-inp" class="code-input" value="${state.coverInput}" placeholder="${lang === "da" ? "Kridtkassens stempel (f.eks. VN-00)" : "Chalk crate code (e.g. VN-00)"}">
          <button type="button" id="btn-m2-loft-s1" class="btn btn-primary">${lang === "da" ? "UNDERSKRIV MODTAGELSESPLAN" : "SIGN RECEIVING PLAN"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Nede i brøndkammeret sidder tre umærkede messingsluser. Drej på ventilhjulene for at sætte vandføringen rigtigt, og fordel de fire jernbanekasser mellem Syd-filteret (350 kg til Tirsbæk), Øst-brønden (50 kg til Hatting) og dæk-oplaget ved skuret."
          : "Inside the pit sit three unmarked brass valves. Turn the wheels to set the water routing, and distribute the four railway crates between South Filter (350 kg for Tirsbæk), East Well (50 kg for Hatting), and the shed cover pile."}</p>

        <div class="valve-grid">
          ${["A", "B", "C"].map((vId) => {
            const curSt = state.valves[vId] || "OPEN";
            return `<button type="button" class="valve-card" data-valve-id="${vId}">
              <span class="valve-title">${lang === "da" ? `SLUSE ${vId}` : `VALVE ${vId}`}</span>
              <svg viewBox="0 0 80 80" class="valve-wheel-svg" style="transform:rotate(${valveAngle(curSt)}deg);">
                <circle cx="40" cy="40" r="30" fill="none" stroke="#c8bfa8" stroke-width="6"/>
                <line x1="40" y1="10" x2="40" y2="70" stroke="#c8bfa8" stroke-width="5"/>
                <line x1="14" y1="25" x2="66" y2="55" stroke="#c8bfa8" stroke-width="5"/>
                <line x1="66" y1="25" x2="14" y2="55" stroke="#c8bfa8" stroke-width="5"/>
                <circle cx="40" cy="40" r="9" fill="#8a241c" stroke="#f2ede0" stroke-width="2"/>
                <circle cx="40" cy="10" r="4" fill="#fce18b"/>
              </svg>
              <span class="valve-state-pill st-${curSt}">${valveLabel(curSt, lang)}</span>
            </button>`;
          }).join("")}
        </div>

        <div class="depot-meters-row">
          <div class="depot-meter-chip ${southKg === 350 ? "exact-match" : ""}">
            <span>${lang === "da" ? "Syd-filter (Tirsbæk):" : "South Filter (Tirsbæk):"}</span>
            <strong>${southKg} / 350 kg</strong>
          </div>
          <div class="depot-meter-chip ${eastKg === 50 ? "exact-match" : ""}">
            <span>${lang === "da" ? "Øst-brønd (Hatting):" : "East Well (Hatting):"}</span>
            <strong>${eastKg} / 50 kg</strong>
          </div>
        </div>

        <div>
          ${missionData.crates.map((cr) => {
            const cur = state.crateAssign[cr.id] || "";
            return `<div class="crate-alloc-row">
              <div class="crate-alloc-head">
                <strong>Kasse ${cr.id}</strong>
                <small>${pick(cr.inspect)}</small>
              </div>
              <div class="crate-alloc-btns">
                <button type="button" class="btn btn-sm ${cur === "SOUTH" ? "btn-primary" : "btn-muted"}" data-cr="${cr.id}" data-dest="SOUTH">${lang === "da" ? "Syd-filter" : "South Filter"}</button>
                <button type="button" class="btn btn-sm ${cur === "EAST" ? "btn-primary" : "btn-muted"}" data-cr="${cr.id}" data-dest="EAST">${lang === "da" ? "Øst-brønd" : "East Well"}</button>
                <button type="button" class="btn btn-sm ${cur === "SHED" ? "btn-primary" : "btn-muted"}" data-cr="${cr.id}" data-dest="SHED">${lang === "da" ? "Ved skuret" : "By Shed"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m2-sieg-s1" class="btn btn-primary">${lang === "da" ? "SÆNK DÆKSLERNE PÅ PLADS" : "SEAL FILTER HATCHES"}</button>
        </div>
      `) : `<p class="solved-note">${isLofting
        ? (lang === "da"
          ? "Aftensamlingen kl. 19:30 giver fri bane, og modtagerkvitteringen på kridtkasse VN-19 ligger klar (Sluse A: Åben • Sluse B: Spærret • Sluse C: Dræn)."
          : "The 19:30 assembly clears the grounds and the shed receipt for chalk crate VN-19 is logged (Valve A: Open • Valve B: Shut • Valve C: Drain).")
        : (lang === "da"
          ? "Sluserne holder kamrene tørre: 350 kg ligger i Syd-filteret, 50 kg i Øst-brønden, og kridtkasse VN-19 står ved materialeskuret."
          : "Valves keep the chambers dry: 350 kg stowed in South Filter, 50 kg in East Well, and chalk crate VN-19 placed by the shed.")}</p>`}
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
            <li>${lang === "da" ? "Når Vogn 3 ruller ind under bøgetræerne kl. 20.00, kvitteres fra skovbrynet med tre-trins signalet: Kort grøn → Mørklagt pause → Dobbelt hvid." : "When Van 3 enters the beech woods at 20:00, the forest team answers with the 3-step flash: Short green → Dark pause → Double white."}</li>
            <li>${lang === "da" ? "Udryknings-journalnummeret tildeles automatisk på omstillingsbordet, så snart både kaldesnor, afledningssnor og spærreprop sidder rigtigt." : "The 3-digit dispatch journal number lights up on the switchboard once call cord, decoy cord and blocking plug are patched."}</li>
          </ul>
        </div>

        <div class="switchboard-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-family:'Special Elite',monospace;font-size:0.84rem;">${lang === "da" ? "VEJLE POLITISTATION • OMSTILLINGSBORD" : "VEJLE POLICE • PATCH SWITCHBOARD"}</span>
            <span style="font-family:'Special Elite',monospace;font-size:0.8rem;color:#fce18b;">KL. 20:00</span>
          </div>

          <svg viewBox="0 0 460 198" class="tactical-map-svg" style="background:#141619;border-radius:4px;border:1px solid #3f434a;">
            <!-- Venstre bøsninger -->
            ${[
              ["B1", 36, "B1: Torvet"],
              ["B2", 68, "B2: Skovboks"],
              ["B3", 100, "B3: Havnen"],
              ["P2", 142, "P2: Tidssignal"],
              ["P4", 174, "P4: Optaget-tone"]
            ].map(([id, y, lbl]) => `<g>
              <circle cx="132" cy="${y}" r="7" fill="#2a2d32" stroke="#d4af37" stroke-width="2.2"/>
              <text x="12" y="${y + 4}" font-size="10.5" fill="#dcd6c6" font-family="monospace">${lbl}</text>
            </g>`).join("")}

            <!-- Højre bøsninger -->
            ${[
              ["L11", 48, "Lokal 11: Vagtchef"],
              ["L14", 96, "Lokal 14: Vogn 1"],
              ["L18", 144, "Lokal 18: Vogn 3"]
            ].map(([id, y, lbl]) => `<g>
              <circle cx="310" cy="${y}" r="7" fill="#2a2d32" stroke="#d4af37" stroke-width="2.2"/>
              <text x="326" y="${y + 4}" font-size="10.5" fill="#dcd6c6" font-family="monospace">${lbl}</text>
            </g>`).join("")}

            <!-- Medhørs-kredse nederst th -->
            <text x="310" y="182" font-size="10" fill="#f3c68f" font-family="monospace">${lang === "da" ? `Spærreprop sat i: ${state.blackBlock}` : `Blocking plug in: ${state.blackBlock}`}</text>

            <!-- Rød og grøn snor -->
            <path d="M 132 ${rY1} C 215 ${rY1 + 26}, 235 ${rY2 + 26}, 310 ${rY2}" stroke="#d94343" stroke-width="4.2" fill="none" stroke-linecap="round"/>
            <path d="M 132 ${gY1} C 210 ${gY1 - 22}, 240 ${gY2 + 22}, 310 ${gY2}" stroke="#43b567" stroke-width="4.2" fill="none" stroke-linecap="round"/>
          </svg>

          <div class="cord-row cord-red">
            <span class="cord-label">${lang === "da" ? "RØD KALDESNOR (Anmeldelse → Vognlinje)" : "RED CALL CORD (Incoming → Van Line)"}</span>
            <div class="cord-selects">
              <select id="m2-red-from" class="room-select">
                <option value="B1" ${state.redFrom === "B1" ? "selected" : ""}>Indgang B1 (Torvet)</option>
                <option value="B2" ${state.redFrom === "B2" ? "selected" : ""}>Indgang B2 (Skovtelefonboks)</option>
                <option value="B3" ${state.redFrom === "B3" ? "selected" : ""}>Indgang B3 (Havnen)</option>
              </select>
              <span>&rarr;</span>
              <select id="m2-red-to" class="room-select">
                <option value="L11" ${state.redTo === "L11" ? "selected" : ""}>Lokal 11 (Vagtchef)</option>
                <option value="L14" ${state.redTo === "L14" ? "selected" : ""}>Lokal 14 (Vogn 1)</option>
                <option value="L18" ${state.redTo === "L18" ? "selected" : ""}>Lokal 18 (Vogn 3 Garage)</option>
              </select>
            </div>
          </div>

          <div class="cord-row cord-green">
            <span class="cord-label">${lang === "da" ? "GRØN AFLEDNINGSSNOR (Prøvefelt → Vagtstue)" : "GREEN DECOY CORD (Test Jack → Duty Desk)"}</span>
            <div class="cord-selects">
              <select id="m2-green-from" class="room-select">
                <option value="P2" ${state.greenFrom === "P2" ? "selected" : ""}>Prøvefelt P2 (Tidssignal)</option>
                <option value="P4" ${state.greenFrom === "P4" ? "selected" : ""}>Prøvefelt P4 (Optaget-prøvetone)</option>
              </select>
              <span>&rarr;</span>
              <select id="m2-green-to" class="room-select">
                <option value="L11" ${state.greenTo === "L11" ? "selected" : ""}>Lokal 11 (Vagtchef)</option>
                <option value="L14" ${state.greenTo === "L14" ? "selected" : ""}>Lokal 14 (Vogn 1)</option>
                <option value="L18" ${state.greenTo === "L18" ? "selected" : ""}>Lokal 18 (Vogn 3 Garage)</option>
              </select>
            </div>
          </div>

          <div class="cord-row cord-black">
            <span class="cord-label">${lang === "da" ? "SORT SPÆRREPROP (Isolér tysk medhørs-relæ)" : "BLACK BLOCKING PLUG (Isolate German tap relay)"}</span>
            <div class="cord-selects">
              ${["T3", "T6", "T9", "T12"].map((kr) => `<button type="button" class="btn btn-sm ${state.blackBlock === kr ? "btn-primary" : "btn-muted"}" data-blk="${kr}">Kreds ${kr}</button>`).join("")}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m2-s2-loft" class="btn btn-primary">${lang === "da" ? "SLUT OMSTILLING & UDLØS JOURNALNR." : "LOCK PATCH & ISSUE JOURNAL NO."}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "AFTALEBLAD • FRANK LEO LARSEN & KAJ MORTENSEN" : "FIELD ARRANGEMENT • FRANK LEO LARSEN & KAJ MORTENSEN"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Frank Leo Larsen ringer anmeldelsen om berusede skovgæster ind fra skovtelefonboksen ved Nørreskovhus (Indgang B2)." : "Frank Leo Larsen dials in the rowdy woodsmen report from the Nørreskovhus forest booth (Trunk B2)."}</li>
            <li>${lang === "da" ? "Mortensen og Rødkjær-Jensen sidder klar ved salatfadet på Vogn 3's garagelinje (Lokal 18)." : "Mortensen and Rødkjær-Jensen wait beside the van on Van 3's garage extension (Ext 18)."}</li>
            <li>${lang === "da" ? "For at vagtchefen (Lokal 11) ikke bryder ind, lægges optaget-prøvetonen (Prøvefelt P4) over på Lokal 11, mens tyskernes medhørs-relæ sidder på Kreds T9." : "To keep the duty chief (Ext 11) occupied, patch busy test-tone (P4) into Ext 11, while the German tap relay sits on Circuit T9."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "En mørklagt politivogn drejer ind ad skovvejen kl. 20.00. Afgiv det tre-trins lygtesignal i rette rækkefølge, og kvittér med udryknings-journalnummeret fra omstillingsbordet."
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
          ? "På lygtesignalet bremser Vogn 3 (Journal #308) under bøgetræerne, og Mortensen og Rødkjær-Jensen læsser de 350 kg trotyl ind i salatfadet mod Tirsbæk."
          : "Answering the flash, Van 3 (Journal #308) halts beneath the beeches as Mortensen and Rødkjær-Jensen load the 350 kg TNT bound for Tirsbæk.")}</p>`}
    </div>` : ""}
  </div>`;

  // Stage 1: Lofting Time Slider & Submit
  const tSl = container.querySelector("#m2-time-slider");
  if (tSl) {
    tSl.addEventListener("input", () => {
      state.timeIdx = Number(tSl.value);
      save();
    });
  }

  const loftS1 = container.querySelector("#btn-m2-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const cov = (container.querySelector("#m2-cover-inp").value || "").trim().toUpperCase();
      state.coverInput = cov;
      const curSlot = missionData.campusSchedule[state.timeIdx];
      if (curSlot && curSlot.time === missionData.correctWindowTime && matchesCode(cov, ["VN-19", "VN19"])) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Enten er stierne ikke frie på det valgte klokkeslæt, eller også er den angivne kasse ikke ufarligt kridt."
          : "Either the paths are not clear at the chosen time or the entered crate code is not harmless chalk.");
      }
    });
  }

  // Stage 1: Siegumfeldt Rotating Valves & Crate Allocation
  container.querySelectorAll("[data-valve-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const vId = btn.getAttribute("data-valve-id");
      const cur = state.valves[vId] || "OPEN";
      const next = VALVE_STATES[(VALVE_STATES.indexOf(cur) + 1) % VALVE_STATES.length];
      state.valves[vId] = next;
      save();
    });
  });

  container.querySelectorAll("[data-cr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.crateAssign[btn.getAttribute("data-cr")] = btn.getAttribute("data-dest");
      save();
    });
  });

  const siegS1 = container.querySelector("#btn-m2-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const valvesOk = ["A", "B", "C"].every((k) => state.valves[k] === missionData.correctValves[k]);
      const cratesOk = missionData.crates.every((cr) => state.crateAssign[cr.id] === cr.target);
      if (valvesOk && cratesOk) {
        state.myS1Solved = true;
        save();
      } else if (!valvesOk) {
        showNotice(lang === "da"
          ? "Vandføringen gennem sluserne A, B og C stemmer ikke – risiko for vand i kamrene eller trykfald på skolen."
          : "Water routing across valves A, B and C is wrong — risk of flooding the pit or dropping school water pressure.");
      } else {
        showNotice(lang === "da"
          ? "Kassernes fordeling mellem Syd-filteret, Øst-brønden og skuret stemmer ikke med indhold og vægt."
          : "Crate distribution across South Filter, East Well and Shed does not match contents and weight.");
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

  // Stage 2: Lofting Switchboard
  ["red-from", "red-to", "green-from", "green-to"].forEach((key) => {
    const sel = container.querySelector(`#m2-${key}`);
    if (sel) {
      sel.addEventListener("change", () => {
        const prop = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        state[prop] = sel.value;
        save();
      });
    }
  });

  container.querySelectorAll("[data-blk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.blackBlock = btn.getAttribute("data-blk");
      save();
    });
  });

  const loftS2 = container.querySelector("#btn-m2-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      const sp = missionData.switchboardSpec;
      if (
        state.redFrom === sp.redFrom &&
        state.redTo === sp.redTo &&
        state.greenFrom === sp.greenFrom &&
        state.greenTo === sp.greenTo &&
        state.blackBlock === sp.blackBlock
      ) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Fejlkobling på omstillingsbordet – enten går opkaldet til forkert vogn, eller medhøret er åbent."
          : "Switchboard mispatch — either the call hits the wrong line or the German tap remains live.");
      }
    });
  }

  // Stage 2: Siegumfeldt Headlamp Signal
  container.querySelectorAll("[data-sig]").forEach((btn) => {
    btn.addEventListener("click", () => {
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
        showNotice(lang === "da"
          ? "Lygtesignalet eller udryknings-journalnummeret stemte ikke – blinkserien er nulstillet."
          : "Headlamp flash sequence or dispatch journal number did not match — sequence reset.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
