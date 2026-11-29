import { showNotice } from "../../app.js";
import { getLang, pick } from "../../i18n.js";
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

function playTrainCadence(track) {
  stopTrainAudio();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  activeAudioCtx = new AudioCtx();

  const pulse = () => {
    if (!activeAudioCtx) return;
    const now = activeAudioCtx.currentTime;
    const osc = activeAudioCtx.createOscillator();
    const gain = activeAudioCtx.createGain();
    osc.type = track.heavy ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(track.baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, track.baseFreq * 0.65), now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(track.heavy ? 0.17 : 0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

    osc.connect(gain);
    gain.connect(activeAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  };

  pulse();
  audioIntervalId = setInterval(pulse, track.cadenceMs);
}

export function initMission5(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(5, "MAILTRAIN");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m5_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    mailPick: "Y",
    troopPick: "X",
    disarmedTrack: "",
    myS1Solved: false,
    stage2Unlocked: false,
    springTons: 12,
    ohmStep: "1",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission5(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • AKSEL-FREKVENS I NATTEN & BANENS SKIFTELISTE" : "STAGE 1 • NIGHT AXLE FREQUENCY & RAIL YARD LOG"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "HEMMELIG SKIFTELISTE FRA BANEGÅRDEN (DEL MED SIEGUMFELDT)" : "COVERT YARD LOG (SHARE WITH SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li><strong>Civilt Nat-posttog (SKAL SKÅNES!):</strong> Høj skinne-tone (~210 Hz), hurtige lette akselslag (ca. 5 slag/sek.). Akseltryk: <strong>14 ton</strong>.</li>
            <li><strong>Ranger-lokomotiv (tomt):</strong> Mellemtone (~135 Hz), ca. 3 slag/sek.</li>
            <li><strong>Tysk Militærtransport (MÅLET!):</strong> Dyb rumlen (~72 Hz), tung langsom rytme (ca. 2 slag/sek.). Akseltryk: <strong>22 ton</strong>.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): Du har ingen lyd på kontoret! Bed Siegumfeldt afspille Lydspor X, Y og Z ved skinnerne og beskrive tempo og tonehøjde, så du kan udpege både posttoget og militærtransporten."
          : "Your task (Løfting): You have no audio at the office! Ask Siegumfeldt to play Audio Tracks X, Y and Z by the rails and describe tempo and pitch so you can classify both the mail train and troop transport."}</p>

        <div class="dial-grid">
          <div class="dial-card">
            <label>${lang === "da" ? "Hvilket spor er Nat-posttoget?" : "Which track is the Mail Train?"}</label>
            <select id="m5-mail-sel" class="room-select" style="width:100%;">
              <option value="X" ${state.mailPick === "X" ? "selected" : ""}>Lydspor X</option>
              <option value="Y" ${state.mailPick === "Y" ? "selected" : ""}>Lydspor Y</option>
              <option value="Z" ${state.mailPick === "Z" ? "selected" : ""}>Lydspor Z</option>
            </select>
          </div>
          <div class="dial-card">
            <label>${lang === "da" ? "Hvilket spor er Militærtoget?" : "Which track is the Troop Train?"}</label>
            <select id="m5-troop-sel" class="room-select" style="width:100%;">
              <option value="X" ${state.troopPick === "X" ? "selected" : ""}>Lydspor X</option>
              <option value="Y" ${state.troopPick === "Y" ? "selected" : ""}>Lydspor Y</option>
              <option value="Z" ${state.troopPick === "Z" ? "selected" : ""}>Lydspor Z</option>
            </select>
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m5-loft-s1" class="btn btn-primary">${lang === "da" ? "LÅS TOG-IDENTIFIKATION" : "LOCK TRAIN ID"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): Tryk på de tre lydspor fra skinnerne herunder og beskriv rytme og tonehøjde for Løfting. Spørg ham hvilket spor der er det civile nat-posttog, og slå afsikringen til på netop dét spor!"
          : "Your task (Siegumfeldt): Play the three rail audio tracks below and describe cadence and pitch to Løfting. Ask him which track is the civilian mail train, and engage safety-disarm on that exact track!"}</p>

        <div class="choice-stack">
          ${missionData.audioTracks.map((tr) => `<div class="audio-train-row">
            <button type="button" class="btn btn-sm btn-muted" data-play-tr="${tr.id}">🔊 ${pick(tr.label)}</button>
            <button type="button" class="btn btn-sm ${state.disarmedTrack === tr.id ? "btn-primary" : "btn-muted"}" data-safe-tr="${tr.id}">
              ${lang === "da" ? `Afsikr posttog (${tr.id})` : `Safety-disarm (${tr.id})`}
            </button>
          </div>`).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m5-sieg-s1" class="btn btn-primary">${lang === "da" ? "BEKRÆFT POSTTOGS-SIKRING" : "CONFIRM MAIL TRAIN SAFETY"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Posttoget (Spor X) passerede uskadt gennem mørket! Udveksl feltkode-cifre for at kalibrere trykladningen til Spor Z."
        : "The mail train (Track X) passed safely in the dark! Exchange field-code digits to calibrate the pressure charge."}</p>`}
    </div>

    ${renderStageLockCard(5, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • FJEDERTRYK & OHM-MODSTAND PÅ TÆNDKASSEN" : "STAGE 2 • SPRING THRESHOLD & OHM RESISTANCE"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "AKSELTRYK-KRAV (DEL MED SIEGUMFELDT)" : "AXLE LOAD SPECS (SHARE WITH SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Posttogets akseltryk er 14 ton – tærsklen SKAL ligge mindst 3 ton over posttoget!" : "Mail train axle load is 14 tons — threshold MUST be at least 3 tons higher!"}</li>
            <li>${lang === "da" ? "Militærtransportens lokomotiv trykker med 22 ton – tærsklen SKAL ligge mindst 3 ton under 22 ton for sikker udløsning!" : "Troop locomotive presses at 22 tons — threshold MUST sit at least 3 tons below 22 tons!"}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Spørg Siegumfeldt om kabellængden og kulde-modstanden ude ved skinnen, og indstil det rigtige Ohm-trin på kontrolskemaet, mens han sætter fjedertrykket."
          : "Ask Siegumfeldt for the wire length and frost resistance out by the rail, and select the matching Ohm step."}</p>

        <div class="dispatch-controls">
          <select id="m5-loft-ohm" class="room-select">
            <option value="1" ${state.ohmStep === "1" ? "selected" : ""}>Ohm-trin 1 (15 m tør tråd)</option>
            <option value="2" ${state.ohmStep === "2" ? "selected" : ""}>Ohm-trin 2 (30 m tør tråd)</option>
            <option value="3" ${state.ohmStep === "3" ? "selected" : ""}>Ohm-trin 3 (45 m fugtig nat-tråd)</option>
            <option value="4" ${state.ohmStep === "4" ? "selected" : ""}>Ohm-trin 4 (90 m dobbeltkabel)</option>
          </select>
          <button type="button" id="btn-m5-s2-loft" class="btn btn-primary">${lang === "da" ? "GODKEND KREDSLØB" : "APPROVE CIRCUIT"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "KABELMÅLING VED SKINNEN (LÆS OP FOR LØFTING)" : "RAIL WIRE MEASUREMENT (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Tændkablet ind i skovbrynet er rullet ud i 45 meters længde gennem dugvådt græs (fugtig nat-tråd)." : "Firing cable into the woods is unrolled to 45 meters through wet grass (damp night wire)."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Spørg Løfting om akseltrykket på både posttog og militærtog, så du kan indstille fjedertrykket (ton) præcis midt i sikkerhedsvinduet – og få Ohm-trinnet fra ham!"
          : "Ask Løfting for the axle loads of both trains to set the spring pressure (tons) right inside the safety window — and get the Ohm step from him!"}</p>

        <div class="slider-pair">
          <label>${lang === "da" ? "Trykkontaktens udløsertærskel:" : "Pressure switch threshold:"} <strong>${state.springTons} ton</strong>
            <input type="range" id="m5-tons-sl" min="10" max="26" step="2" value="${state.springTons}">
          </label>
        </div>

        <div class="dispatch-controls" style="margin-top:10px;">
          <select id="m5-sieg-ohm" class="room-select">
            <option value="1" ${state.ohmStep === "1" ? "selected" : ""}>Ohm-trin 1</option>
            <option value="2" ${state.ohmStep === "2" ? "selected" : ""}>Ohm-trin 2</option>
            <option value="3" ${state.ohmStep === "3" ? "selected" : ""}>Ohm-trin 3</option>
            <option value="4" ${state.ohmStep === "4" ? "selected" : ""}>Ohm-trin 4</option>
          </select>
          <button type="button" id="btn-m5-s2-sieg" class="btn btn-primary">${lang === "da" ? "ARMÉR TRYKLADNINGEN" : "ARM PRESSURE CHARGE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Trykladningen udløses præcis ved 18 ton på Ohm-trin 3, da det tunge tyske militærtog rammer skinnen!"
        : "The pressure charge fires cleanly at 18 tons on Ohm step 3 as the heavy German troop train hits the rail!"}</p>`}
    </div>` : ""}
  </div>`;

  // Audio buttons
  container.querySelectorAll("[data-play-tr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-play-tr");
      const tr = missionData.audioTracks.find((x) => x.id === id);
      if (tr) playTrainCadence(tr);
    });
  });

  container.querySelectorAll("[data-safe-tr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopTrainAudio();
      state.disarmedTrack = btn.getAttribute("data-safe-tr");
      save();
    });
  });

  const loftS1 = container.querySelector("#btn-m5-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      state.mailPick = container.querySelector("#m5-mail-sel").value;
      state.troopPick = container.querySelector("#m5-troop-sel").value;
      if (state.mailPick === missionData.correctMailTrack && state.troopPick === missionData.correctTroopTrack) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert lydspor-kobling – bed Siegumfeldt afspille X, Y og Z igen og sammenlign rytmen!"
          : "Wrong audio track match — ask Siegumfeldt to replay X, Y and Z!");
      }
    });
  }

  const siegS1 = container.querySelector("#btn-m5-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      stopTrainAudio();
      if (state.disarmedTrack === missionData.correctMailTrack) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Du skal afsikre netop dét spor, Løfting identificerer som det civile nat-posttog!"
          : "You must safety-disarm the exact track Løfting identifies as the mail train!");
      }
    });
  }

  bindStageLockCard(container, 5, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode." : "Wrong 4-digit field code.");
  });

  const loftS2 = container.querySelector("#btn-m5-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      state.ohmStep = container.querySelector("#m5-loft-ohm").value;
      if (state.ohmStep === missionData.correctOhmStep) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da" ? "Spørg Siegumfeldt hvor langt og fugtigt tændkablet ved skinnen er!" : "Ask Siegumfeldt for the rail cable length and dampness!");
      }
    });
  }

  const tonsSl = container.querySelector("#m5-tons-sl");
  if (tonsSl) tonsSl.addEventListener("input", () => { state.springTons = Number(tonsSl.value); save(); });

  const siegS2 = container.querySelector("#btn-m5-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      stopTrainAudio();
      state.ohmStep = container.querySelector("#m5-sieg-ohm").value;
      if (state.springTons === missionData.correctSpringTons && state.ohmStep === missionData.correctOhmStep) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert fjedertryk (ton) eller Ohm-trin – afstem begge værdier med Løfting!"
          : "Wrong spring load (tons) or Ohm step — check both values with Løfting!");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
