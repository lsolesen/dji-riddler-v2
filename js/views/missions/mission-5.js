import { showNotice } from "../../app.js";
import { addPenaltySeconds } from "../../game-timer.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

let activeAudioCtx = null;
let audioIntervalId = null;

function stopTrainAudio() {
  if (audioIntervalId) {
    clearInterval(audioIntervalId);
    audioIntervalId = null;
  }
  if (activeAudioCtx) {
    try { activeAudioCtx.close(); } catch {}
    activeAudioCtx = null;
  }
}

function playTrainCadence(passage) {
  stopTrainAudio();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  activeAudioCtx = new AudioCtx();

  const pulse = () => {
    if (!activeAudioCtx) return;
    const now = activeAudioCtx.currentTime;
    const osc = activeAudioCtx.createOscillator();
    const gain = activeAudioCtx.createGain();
    osc.type = passage.heavy ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(passage.baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, passage.baseFreq * 0.65), now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(passage.heavy ? 0.18 : 0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

    osc.connect(gain);
    gain.connect(activeAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  };

  pulse();
  audioIntervalId = setInterval(pulse, passage.cadenceMs);
}

export function initMission5(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(5, "MAILTRAIN");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m5_v29_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    mailPick: "P2",
    troopPick: "P1",
    lanternPick: "WHITE1",
    safePassage: "",
    blockCodeInput: "",
    playingId: "",
    myS1Solved: false,
    stage2Unlocked: false,
    ohms: 3.5,
    capType: "ALU_YELLOW",
    insertedPins: [],
    termA: "RED",
    termB: "BLACK",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission5(container, char, missionData, onComplete);
  };

  const saveQuiet = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  };

  // Galvanometer needle angle (-52 deg at 1.0 Ohm to +52 deg at 9.0 Ohm)
  const needleDeg = ((Number(state.ohms) - 5.0) / 4.0) * 52;

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • SKINNEKLANG I MØRKET & JERNBANENS BLOKPOST-LISTE" : "STAGE 1 • RAIL CADENCE IN THE DARK & SIGNAL-BOX LOG"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FORTROLIGT NOTAT FRA UNDERORDNET BANEPERSONALE • VEJLE" : "CONFIDENTIAL NOTE FROM JUNIOR RAIL STAFF • VEJLE"}</span>
          <p style="margin:0 0 6px 0;">${lang === "da"
            ? "Stationsforstanderen tør ikke opgive værnemagtens særtog direkte, og engelsk overflyvning har rykket tiderne. Følgende tre tog befinder sig på enkeltsporet mod Tirsbæk:"
            : "The stationmaster dares not state Wehrmacht train times directly, and RAF activity has shifted the schedule. Three trains are on the single track toward Tirsbæk:"}</p>
          <ul class="intel-list">
            <li><strong>Civilt nat-posttog:</strong> Lys skinneklang (~210 Hz), hurtige og lette akselslag (~5 slag/sek.). Akseltryk: <strong>14 ton</strong>.</li>
            <li><strong>Tomt arbejdslokomotiv:</strong> Mellemtone (~135 Hz), jævn rytme (~3 slag/sek.).</li>
            <li><strong>Tysk militærtransport (Blokpost-kode: M-44):</strong> Dyb rumlen (~72 Hz), tung og langsom akselrytme (~2 slag/sek.). Akseltryk: <strong>22 ton</strong>.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Fastlæg ud fra observationerne ved nødsporet, hvilken passage der er nat-posttoget, hvilken der er militærtransporten, samt hvilken frontlanterne militærlokomotivet fører."
          : "Determine from the trackside observations which passage is the night mail train, which is the troop transport, and what headlamp signal the troop locomotive carries."}</p>

        <div class="dial-grid">
          <div class="dial-card">
            <label>${lang === "da" ? "Civilt nat-posttog:" : "Civilian Mail Train:"}</label>
            <select id="m5-mail-sel" class="room-select" style="width:100%;">
              <option value="P1" ${state.mailPick === "P1" ? "selected" : ""}>Passage I (22.18)</option>
              <option value="P2" ${state.mailPick === "P2" ? "selected" : ""}>Passage II (22.41)</option>
              <option value="P3" ${state.mailPick === "P3" ? "selected" : ""}>Passage III (23.05)</option>
            </select>
          </div>
          <div class="dial-card">
            <label>${lang === "da" ? "Tysk militærtransport:" : "German Troop Train:"}</label>
            <select id="m5-troop-sel" class="room-select" style="width:100%;">
              <option value="P1" ${state.troopPick === "P1" ? "selected" : ""}>Passage I (22.18)</option>
              <option value="P2" ${state.troopPick === "P2" ? "selected" : ""}>Passage II (22.41)</option>
              <option value="P3" ${state.troopPick === "P3" ? "selected" : ""}>Passage III (23.05)</option>
            </select>
          </div>
          <div class="dial-card">
            <label>${lang === "da" ? "Militærtogets lanterne:" : "Troop Train Headlamp:"}</label>
            <select id="m5-lantern-sel" class="room-select" style="width:100%;">
              <option value="WHITE1" ${state.lanternPick === "WHITE1" ? "selected" : ""}>${lang === "da" ? "Enkelt hvidt kørelys" : "Single white light"}</option>
              <option value="YELLOW1" ${state.lanternPick === "YELLOW1" ? "selected" : ""}>${lang === "da" ? "Gul ranger-lanterne" : "Yellow shunting light"}</option>
              <option value="WAR2" ${state.lanternPick === "WAR2" ? "selected" : ""}>${lang === "da" ? "Blændet dobbelt krigslys" : "Slit double war-light"}</option>
            </select>
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m5-loft-s1" class="btn btn-primary">${lang === "da" ? "REGISTRÉR TOGFØLGE" : "LOG TRAIN SEQUENCE"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Læg øret mod stålskinnen i mørket ved Tirsbæk. Lyt til akselslagene fra de tre togpassager, sæt sikringskilen i spærring for det civile nat-posttog, og anfør militærtransportens blokpost-kode."
          : "Press your ear near the steel rail in the dark by Tirsbæk. Listen to the three train passages, engage the safety wedge for the civilian mail train, and enter the troop transport's signal-box block code."}</p>

        <div class="rail-listen-card">
          ${missionData.passages.map((p) => `
            <div class="rail-passage-row ${state.playingId === p.id ? "is-playing" : ""}">
              <div class="rail-passage-head">
                <strong>${pick(p.label)}</strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm btn-muted" data-play-pas="${p.id}">
                    ${state.playingId === p.id ? (lang === "da" ? "⏹ Stop lyd" : "⏹ Stop") : `🔊 ${lang === "da" ? "Lyt til skinnen" : "Listen to rail"}`}
                  </button>
                  <button type="button" class="btn btn-sm ${state.safePassage === p.id ? "btn-primary" : "btn-muted"}" data-safe-pas="${p.id}">
                    ${lang === "da" ? "Sæt sikringskile her" : "Set safety wedge"}
                  </button>
                </div>
              </div>
              <span class="rail-signal-note">${pick(p.lantern)}</span>
            </div>
          `).join("")}
        </div>

        <div class="dispatch-controls">
          <input type="text" id="m5-blk-inp" maxlength="6" class="code-input" value="${state.blockCodeInput}" placeholder="${lang === "da" ? "Militærtogets blokkode..." : "Troop block code..."}">
          <button type="button" id="btn-m5-sieg-s1" class="btn btn-primary">${lang === "da" ? "LÅS SIKRINGSKILE & BLOKKODE" : "LOCK WEDGE & BLOCK CODE"}</button>
        </div>
      `) : `
        <div>
          <p class="solved-note">${isLofting
            ? (lang === "da"
              ? "Togfølgen er fastlagt: Passage I er det civile posttog (14 t), og Passage III med blændet krigslys er militærtransporten (Blokkode M-44, 22 t)."
              : "Sequence logged: Passage I is the civilian mail train (14 t) and Passage III with war-lights is the troop train (Block M-44, 22 t).")
            : (lang === "da"
              ? "Sikringskilen skånede nat-posttoget på Passage I, og mål-blokkoden M-44 er sat for Passage III."
              : "The safety wedge spared the night mail train on Passage I, and block code M-44 is locked for Passage III.")}</p>

          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? "<strong>Banedata:</strong> Posttog = Passage I (14 ton akseltryk) • Militærtransport = Passage III, Blokkode <strong>M-44</strong> (22 ton akseltryk)."
                : "<strong>Rail data:</strong> Mail train = Passage I (14 t axle load) • Troop transport = Passage III, Block <strong>M-44</strong> (22 t axle load).")
              : (lang === "da"
                ? "<strong>Observation ved sporet:</strong> Passage I (22.18): Hurtig lys klang, enkelt hvidt lys • Passage III (23.05): Dyb langsom rumlen, <strong>blændet dobbelt krigslys</strong>."
                : "<strong>Trackside recon:</strong> Passage I (22:18): Fast high cadence, single white light • Passage III (23:05): Deep slow rumble, <strong>slit double war-light</strong>.")}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m5-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1-detaljer igen" : "Reopen Stage 1 view"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
    </div>

    ${renderStageLockCard(5, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • RHEOSTAT-MÅLEREN & STÅLSPLITTERNE UNDER SKINNEN" : "STAGE 2 • THE RHEOSTAT METER & STEEL PINS UNDER THE RAIL"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SOE-SPRÆNGNINGSFORSKRIFT • TRYKSKO, MODSTAND & POLARITET" : "SOE DEMOLITION MANUAL • PRESSURE SHOE, OHMS & POLARITY"}</span>
          <ul class="intel-list">
            <li>${lang === "da"
              ? "<strong>Trykskoens stålsplitter:</strong> Uden splitter udløses skoen ved <strong>6 ton</strong>. For at skåne posttoget (14 t) og udløse sikkert under militærlokomotivet (22 t) skal tærsklen sættes til nøjagtigt <strong>18 ton</strong>. Kærv-værdier: <strong>1 kærv (|)</strong> = +3 ton • <strong>2 kærve (||)</strong> = +4 ton • <strong>3 kærve (|||)</strong> = +6 ton • <strong>4 kærve (||||)</strong> = +8 ton."
              : "<strong>Pressure shoe steel pins:</strong> Unpinned base load is <strong>6 tons</strong>. To clear the mail train (14 t) and fire beneath the troop locomotive (22 t), set total load to <strong>18 tons</strong>. Notch values: <strong>1 notch (|)</strong> = +3 t • <strong>2 notches (||)</strong> = +4 t • <strong>3 notches (|||)</strong> = +6 t • <strong>4 notches (||||)</strong> = +8 t."}</li>
            <li>${lang === "da"
              ? "<strong>Ledningsmodstand:</strong> 30 m tør kobbertråd = 1,5 Ω • 45 m jern-feltledning i dugvådt græs = <strong>4,5 Ω</strong> • 60 m svær dobbeltkabel = 3,0 Ω."
              : "<strong>Line resistance:</strong> 30 m dry copper = 1.5 Ω • 45 m iron field-wire in wet grass = <strong>4.5 Ω</strong> • 60 m heavy twin cable = 3.0 Ω."}</li>
            <li>${lang === "da"
              ? "<strong>Sprængkapsel &amp; klemmer:</strong> Aluminiumskapsel (gul lak) = +1,5 Ω (Rød på A, Sort på B) • Messingkapsel (rød lak) = <strong>+2,0 Ω</strong> og kræver krydspolaritet: <strong>Sort tråd på Klemme A, Rød tråd på Klemme B</strong>."
              : "<strong>Detonator &amp; terminals:</strong> Aluminum cap (yellow lacquer) = +1.5 Ω (Red on A, Black on B) • Brass cap (red lacquer) = <strong>+2.0 Ω</strong> and requires cross-polarity: <strong>Black wire on Terminal A, Red wire on Terminal B</strong>."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Drej prøvebordets rheostat til summen af feltledningens og sprængkapslens modstand (Ω), og registrér den benyttede kapseltype."
          : "Turn the test-bench rheostat to the combined resistance (Ω) of the field wire and detonator cap, and log the active cap type."}</p>

        <div class="ohm-meter-console">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-family:'Special Elite',monospace;font-size:0.82rem;">${lang === "da" ? "KREDSLØBS-PRØVEBORD (RHEOSTAT):" : "CIRCUIT TEST BENCH (RHEOSTAT):"}</span>
            <span id="m5-ohm-readout" class="freq-readout">${Number(state.ohms).toFixed(1)} Ω</span>
          </div>

          <svg viewBox="0 0 360 112" class="tactical-map-svg" style="background:#111317;border-radius:4px;border:1px solid #353941;max-height:125px;">
            <path d="M 70 96 A 110 110 0 0 1 290 96" fill="none" stroke="#6c675b" stroke-width="3"/>
            ${[-52, -26, 0, 26, 52].map((ang, idx) => {
              const rad = (ang - 90) * Math.PI / 180;
              const x1 = 180 + Math.cos(rad) * 92;
              const y1 = 98 + Math.sin(rad) * 92;
              const x2 = 180 + Math.cos(rad) * 104;
              const y2 = 98 + Math.sin(rad) * 104;
              const lbl = (1 + idx * 2).toFixed(0) + "Ω";
              const lx = 180 + Math.cos(rad) * 78;
              const ly = 98 + Math.sin(rad) * 78;
              return `<g>
                <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b8b0a0" stroke-width="2"/>
                <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="9" fill="#d8d0c0" font-family="monospace">${lbl}</text>
              </g>`;
            }).join("")}
            <g id="m5-galvo-needle" transform="rotate(${needleDeg}, 180, 98)">
              <line x1="180" y1="98" x2="180" y2="18" stroke="#e05347" stroke-width="2.6" stroke-linecap="round"/>
            </g>
            <circle cx="180" cy="98" r="7" fill="#d4af37" stroke="#111317" stroke-width="2"/>
          </svg>

          <div class="culvert-slider-wrap">
            <input type="range" id="m5-ohm-slider" class="culvert-range-slider" min="1.0" max="9.0" step="0.5" value="${state.ohms}">
          </div>
        </div>

        <div class="dispatch-controls">
          <select id="m5-cap-sel" class="room-select">
            <option value="ALU_YELLOW" ${state.capType === "ALU_YELLOW" ? "selected" : ""}>${lang === "da" ? "Aluminiumskapsel (gul lakring)" : "Aluminum cap (yellow lacquer)"}</option>
            <option value="BRASS_RED" ${state.capType === "BRASS_RED" ? "selected" : ""}>${lang === "da" ? "Messingkapsel (rød lakring)" : "Brass cap (red lacquer)"}</option>
          </select>
          <button type="button" id="btn-m5-s2-loft" class="btn btn-primary">${lang === "da" ? "LÅS RHEOSTAT & KREDSLØB" : "LOCK RHEOSTAT & CIRCUIT"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OPMÅLING VED NØDSPORET I SKOVBRYNET" : "TRACKSIDE INSPECTION AT EMERGENCY RAIL"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>Udrullet ledning:</strong> 45 meter jern-feltledning trukket gennem dugvådt græs op i skovkanten." : "<strong>Unrolled wire:</strong> 45 meters of iron field-wire laid through dew-wet grass into the trees."}</li>
            <li>${lang === "da" ? "<strong>Udleveret sprængkapsel:</strong> Messinghylster med rød lakring ved tændtråds-indgangen." : "<strong>Issued detonator:</strong> Brass casing marked with a red lacquer band."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Tryk de rette kærvede stålsplitter ind i trykskoen under skinnefoden, og spænd tændtrådene på Klemme A og Klemme B."
          : "Press the proper notched steel pins into the pressure shoe beneath the rail foot, and clamp the leads onto Terminal A and Terminal B."}</p>

        <div class="pressure-shoe-board">
          <span style="font-family:'Special Elite',monospace;font-size:0.8rem;color:#e6dec8;">
            ${lang === "da" ? "TRYKSKOENS STÅLSPLITTER (KLIK FOR AT ISÆTTE / TAGE UD):" : "PRESSURE SHOE STEEL PINS (TAP TO INSERT / REMOVE):"}
          </span>
          <div class="pin-slots-grid">
            ${missionData.steelPins.map((pin) => {
              const active = state.insertedPins.includes(pin.id);
              return `<button type="button" class="steel-pin-btn ${active ? "pin-inserted" : ""}" data-pin-id="${pin.id}">
                <span class="pin-notches">${pin.notches}</span>
                <span class="pin-state-lbl">${pick(pin.label)}</span>
                <span class="pin-state-lbl" style="margin-top:3px;color:${active ? "#8ef09a" : "#9c9584"};">
                  ${active ? (lang === "da" ? "ISAT I SKO" : "INSERTED") : (lang === "da" ? "UDE" : "OUT")}
                </span>
              </button>`;
            }).join("")}
          </div>

          <div class="terminal-wiring-box">
            <span style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#dcd5c4;">
              ${lang === "da" ? "TÆNDKASSENS POLKLEMMER:" : "FIRING BOX TERMINALS:"}
            </span>
            <div class="terminal-pair-grid">
              <div class="terminal-post-card">
                <span class="terminal-post-title">🔩 KLEMME A</span>
                <select id="m5-term-a" class="room-select" style="width:100%;">
                  <option value="RED" ${state.termA === "RED" ? "selected" : ""}>${lang === "da" ? "Rød tændtråd" : "Red lead"}</option>
                  <option value="BLACK" ${state.termA === "BLACK" ? "selected" : ""}>${lang === "da" ? "Sort tændtråd" : "Black lead"}</option>
                </select>
              </div>
              <div class="terminal-post-card">
                <span class="terminal-post-title">🔩 KLEMME B</span>
                <select id="m5-term-b" class="room-select" style="width:100%;">
                  <option value="RED" ${state.termB === "RED" ? "selected" : ""}>${lang === "da" ? "Rød tændtråd" : "Red lead"}</option>
                  <option value="BLACK" ${state.termB === "BLACK" ? "selected" : ""}>${lang === "da" ? "Sort tændtråd" : "Black lead"}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m5-sieg-s2" class="btn btn-primary">${lang === "da" ? "ARMÉR TRYKSKOEN UNDER SKINNEN" : "ARM RAIL PRESSURE SHOE"}</button>
        </div>
      `) : `<p class="solved-note">${isLofting
        ? (lang === "da"
          ? "Kredsløbet er afbalanceret på 6,5 Ω for de 45 m våd feltledning og messingkapslen med rød lakring."
          : "Circuit balanced at 6.5 Ω for the 45 m wet field-wire and red-lacquered brass detonator.")
        : (lang === "da"
          ? "Med splitterne på 2 og 4 kærve isat trykker militærlokomotivet skoen i bund ved 18 ton og udløser ladningen under nødsporet!"
          : "With the 2-notch and 4-notch pins set, the heavy troop locomotive trips the shoe at 18 tons and shatters the emergency track!")}</p>`}
    </div>` : ""}
  </div>`;

  // Reopen Stage 1 button
  const reopenBtn = container.querySelector("#btn-m5-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
      stopTrainAudio();
      state.myS1Solved = false;
      state.playingId = "";
      save();
    });
  }

  // Stage 1: Siegumfeldt Audio & Safety Wedge
  container.querySelectorAll("[data-play-pas]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-play-pas");
      const blkInp = container.querySelector("#m5-blk-inp");
      if (blkInp) state.blockCodeInput = blkInp.value;

      if (state.playingId === pid) {
        stopTrainAudio();
        state.playingId = "";
        save();
        return;
      }
      const pas = missionData.passages.find((x) => x.id === pid);
      if (pas) {
        state.playingId = pid;
        save();
        playTrainCadence(pas);
      }
    });
  });

  container.querySelectorAll("[data-safe-pas]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopTrainAudio();
      state.playingId = "";
      const blkInp = container.querySelector("#m5-blk-inp");
      if (blkInp) state.blockCodeInput = blkInp.value;
      state.safePassage = btn.getAttribute("data-safe-pas");
      save();
    });
  });

  const loftS1 = container.querySelector("#btn-m5-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      state.mailPick = container.querySelector("#m5-mail-sel").value;
      state.troopPick = container.querySelector("#m5-troop-sel").value;
      state.lanternPick = container.querySelector("#m5-lantern-sel").value;
      if (
        state.mailPick === missionData.correctMailPassage &&
        state.troopPick === missionData.correctTroopPassage &&
        state.lanternPick === missionData.correctTroopLantern
      ) {
        state.myS1Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Togfølgen eller lokomotivets lanterneføring stemmer ikke med observationerne ved nødsporet."
          : "Train sequence or headlamp aspect does not match the trackside observations.");
      }
    });
  }

  const siegS1 = container.querySelector("#btn-m5-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      stopTrainAudio();
      state.playingId = "";
      const blk = (container.querySelector("#m5-blk-inp").value || "").trim();
      state.blockCodeInput = blk;
      if (
        state.safePassage === missionData.correctMailPassage &&
        matchesCode(blk, ["M-44", "M44"])
      ) {
        state.myS1Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Sikringskilen sidder på en forkert passage, eller militærtogets blokkode er ukorrekt."
          : "Safety wedge is on the wrong passage or the troop train block code is invalid.");
      }
    });
  }

  // Stage 2 Gate
  bindStageLockCard(container, 5, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    stopTrainAudio();
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  // Stage 2: Lofting Smooth Analog Galvanometer / Rheostat (zero DOM rebuild on slide!)
  const ohmSl = container.querySelector("#m5-ohm-slider");
  const ohmReadout = container.querySelector("#m5-ohm-readout");
  const galvoNeedle = container.querySelector("#m5-galvo-needle");

  if (ohmSl) {
    ohmSl.addEventListener("input", () => {
      const val = Number(ohmSl.value);
      state.ohms = val;
      if (ohmReadout) ohmReadout.textContent = `${val.toFixed(1)} Ω`;
      const deg = ((val - 5.0) / 4.0) * 52;
      if (galvoNeedle) galvoNeedle.setAttribute("transform", `rotate(${deg}, 180, 98)`);
    });
    ohmSl.addEventListener("change", () => {
      saveQuiet();
    });
  }

  const loftS2 = container.querySelector("#btn-m5-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      state.capType = container.querySelector("#m5-cap-sel").value;
      if (
        Math.abs(Number(state.ohms) - missionData.targetTotalOhms) < 0.05 &&
        state.capType === missionData.correctCapType
      ) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Den samlede modstand på rheostaten eller den valgte sprængkapsel passer ikke til opstillingen ved sporet."
          : "Total rheostat Ohms or selected detonator type does not match the trackside rig.");
      }
    });
  }

  // Stage 2: Siegumfeldt Mechanical Steel Pins + Polarity Terminals (NO SLIDERS!)
  container.querySelectorAll("[data-pin-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ta = container.querySelector("#m5-term-a");
      const tb = container.querySelector("#m5-term-b");
      if (ta) state.termA = ta.value;
      if (tb) state.termB = tb.value;

      const pid = btn.getAttribute("data-pin-id");
      state.insertedPins = state.insertedPins.includes(pid)
        ? state.insertedPins.filter((x) => x !== pid)
        : [...state.insertedPins, pid];
      save();
    });
  });

  const termASel = container.querySelector("#m5-term-a");
  const termBSel = container.querySelector("#m5-term-b");
  if (termASel) termASel.addEventListener("change", () => { state.termA = termASel.value; saveQuiet(); });
  if (termBSel) termBSel.addEventListener("change", () => { state.termB = termBSel.value; saveQuiet(); });

  const siegS2 = container.querySelector("#btn-m5-sieg-s2");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      stopTrainAudio();
      if (termASel) state.termA = termASel.value;
      if (termBSel) state.termB = termBSel.value;

      const pinsOk = state.insertedPins.length === missionData.correctPins.length &&
        missionData.correctPins.every((id) => state.insertedPins.includes(id));
      const termsOk = state.termA === missionData.correctTerminals.A &&
        state.termB === missionData.correctTerminals.B;

      if (pinsOk && termsOk) {
        state.myS2Solved = true;
        save();
      } else if (!pinsOk) {
        state.insertedPins = [];
        save();
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Forkert kombination af stålsplitter i trykskoen – enten udløses den under posttoget, eller også er den for stiv til lokomotivet. Splitterne er taget ud igen."
          : "Wrong combination of steel pins in the pressure shoe — pins reset.");
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Polklemmerne A og B har forkert tråd-polaritet til denne sprængkapsel."
          : "Terminals A and B have wrong lead polarity for this detonator.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
