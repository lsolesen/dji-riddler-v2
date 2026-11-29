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
        <strong>${lang === "da" ? "TRIN 1 • SKINNEKLANG I MØRKET & BANENS SKIFTELISTE" : "STAGE 1 • RAIL CADENCE IN THE DARK & YARD LOG"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "BANE-NOTAT FRA UNDERORDNET PERSONALE • VEJLE" : "JUNIOR RAIL STAFF NOTE • VEJLE"}</span>
          <ul class="intel-list">
            <li><strong>Civilt nat-posttog:</strong> Lys skinneklang (~210 Hz), hurtige og lette akselslag (ca. 5 slag/sek.). Akseltryk: <strong>14 ton</strong>.</li>
            <li><strong>Tomt ranger-lokomotiv:</strong> Mellemtone (~135 Hz), jævn rytme (ca. 3 slag/sek.).</li>
            <li><strong>Tysk militærtransport:</strong> Dyb rumlen (~72 Hz), tung og langsom akselrytme (ca. 2 slag/sek.). Akseltryk: <strong>22 ton</strong>.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Fastlæg ud fra nattens skinnelyde, hvilket tog på linjen der er det civile nat-posttog, og hvilket der er den tyske militærtransport."
          : "Identify from the night rail sounds which approaching train is the civilian mail train and which is the German troop transport."}</p>

        <div class="dial-grid">
          <div class="dial-card">
            <label>${lang === "da" ? "Civilt nat-posttog:" : "Civilian Mail Train:"}</label>
            <select id="m5-mail-sel" class="room-select" style="width:100%;">
              <option value="X" ${state.mailPick === "X" ? "selected" : ""}>Lydspor X</option>
              <option value="Y" ${state.mailPick === "Y" ? "selected" : ""}>Lydspor Y</option>
              <option value="Z" ${state.mailPick === "Z" ? "selected" : ""}>Lydspor Z</option>
            </select>
          </div>
          <div class="dial-card">
            <label>${lang === "da" ? "Tysk militærtransport:" : "German Troop Train:"}</label>
            <select id="m5-troop-sel" class="room-select" style="width:100%;">
              <option value="X" ${state.troopPick === "X" ? "selected" : ""}>Lydspor X</option>
              <option value="Y" ${state.troopPick === "Y" ? "selected" : ""}>Lydspor Y</option>
              <option value="Z" ${state.troopPick === "Z" ? "selected" : ""}>Lydspor Z</option>
            </select>
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m5-loft-s1" class="btn btn-primary">${lang === "da" ? "FASTLÆG TOGPROFILER" : "LOCK TRAIN PROFILES"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Lyt til vibrationerne i skinnerne fra de tre tog i mørket, og slå sikringspalens spærring til for det civile nat-posttog."
          : "Listen to the rail vibrations from the three approaching trains in the dark and engage safety-disarm for the civilian mail train."}</p>

        <div class="choice-stack">
          ${missionData.audioTracks.map((tr) => `<div class="audio-train-row">
            <button type="button" class="btn btn-sm btn-muted" data-play-tr="${tr.id}">🔊 ${pick(tr.label)}</button>
            <button type="button" class="btn btn-sm ${state.disarmedTrack === tr.id ? "btn-primary" : "btn-muted"}" data-safe-tr="${tr.id}">
              ${lang === "da" ? `Spær tænding på ${tr.id}` : `Engage safety on ${tr.id}`}
            </button>
          </div>`).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m5-sieg-s1" class="btn btn-primary">${lang === "da" ? "LÅS SIKRINGSPAL" : "LOCK SAFETY LATCH"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Sikringspalen holdt, og det lette nat-posttog rullede uskadt forbi skovbrynet."
        : "The safety latch held and the light night mail train rolled safely past the woods."}</p>`}
    </div>

    ${renderStageLockCard(5, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • FJEDERTRYK & OHM-MODSTAND PÅ TÆNDKASSEN" : "STAGE 2 • SPRING THRESHOLD & OHM RESISTANCE"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "TEKNISK FORSKRIFT • TRYKKONTAKT & TÆNDKREDSLØB" : "TECHNICAL SPEC • PRESSURE SWITCH & FIRING CIRCUIT"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Trykkontaktens udløsertærskel skal ligge mindst 3 ton over posttogets akseltryk (14 ton) og mindst 3 ton under militærlokomotivets akseltryk (22 ton)." : "Switch threshold must sit at least 3 tons above mail train axle load (14 t) and at least 3 tons below troop locomotive axle load (22 t)."}</li>
            <li><strong>Ohm-trin 1:</strong> 15 m tør kobbertråd • <strong>Ohm-trin 2:</strong> 30 m tør kobbertråd</li>
            <li><strong>Ohm-trin 3:</strong> 45 m fugtig nat-tråd • <strong>Ohm-trin 4:</strong> 90 m svær dobbeltledning</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Indstil det tilsvarende Ohm-trin i kontrolskemaet efter kabelføringen ved skinnerne."
          : "Set the matching Ohm step on the control log based on the cable run by the rails."}</p>

        <div class="dispatch-controls">
          <select id="m5-loft-ohm" class="room-select">
            <option value="1" ${state.ohmStep === "1" ? "selected" : ""}>Ohm-trin 1</option>
            <option value="2" ${state.ohmStep === "2" ? "selected" : ""}>Ohm-trin 2</option>
            <option value="3" ${state.ohmStep === "3" ? "selected" : ""}>Ohm-trin 3</option>
            <option value="4" ${state.ohmStep === "4" ? "selected" : ""}>Ohm-trin 4</option>
          </select>
          <button type="button" id="btn-m5-s2-loft" class="btn btn-primary">${lang === "da" ? "GODKEND KREDSLØB" : "APPROVE CIRCUIT"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FELTMÅLING VED SKINNEFODEN" : "FIELD MEASUREMENT AT RAIL FOOT"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Tændtråden fra skinnekontakten ind til dækningen i skovbrynet måler 45 meter gennem dugvådt græs." : "Firing wire from the rail switch into woodland cover measures 45 meters through dew-soaked grass."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Indstil trykkontaktens fjedertærskel og tændkassens modstandstrin, før militærtransporten når frem."
          : "Calibrate the pressure switch threshold and firing-box Ohm step before the troop transport arrives."}</p>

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
        ? "Trykladningen slutter kredsløbet ved 18 ton på Ohm-trin 3, netop som det tunge militærlokomotiv trykker skinnen ned."
        : "The pressure charge closes the circuit at 18 tons on Ohm step 3 just as the heavy troop locomotive depresses the rail."}</p>`}
    </div>` : ""}
  </div>`;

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
          ? "Togidentifikationen stemmer ikke med akselrytme og klang."
          : "Train identification does not match axle cadence and pitch.");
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
          ? "Sikringspalen er sat på det forkerte togspor."
          : "Safety latch is set on the wrong train track.");
      }
    });
  }

  bindStageLockCard(container, 5, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  const loftS2 = container.querySelector("#btn-m5-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      state.ohmStep = container.querySelector("#m5-loft-ohm").value;
      if (state.ohmStep === missionData.correctOhmStep) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da" ? "Modstandstrinnet svarer ikke til tændtråden ude ved sporet." : "Resistance step does not match the firing wire at the track.");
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
          ? "Fjedertærskel eller modstandstrin ligger uden for sikkerhedsforskriften."
          : "Spring threshold or Ohm step falls outside safety specifications.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
