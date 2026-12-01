import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";
import {
  addPenaltySeconds,
  ensureCampaignStartTime,
  markCampaignFinished,
  getPurePlayElapsedMs,
  getWrongGuesses,
  getHintsUsed,
  getSolutionsUsed,
  getPenaltySeconds,
  formatDurationMs,
  restartFullCampaign
} from "../../game-timer.js";

let radioMp3 = null;
let radioSynthCtx = null;

export function stopLiberationAudio() {
  if (radioMp3) {
    try {
      radioMp3.pause();
      radioMp3.currentTime = 0;
    } catch {}
    radioMp3 = null;
  }
  if (radioSynthCtx) {
    try { radioSynthCtx.close(); } catch {}
    radioSynthCtx = null;
  }
}

// Plays ~1.35 sec of authentic shortwave static + German jamming heterodyne whine when frequency is wrong
function playShortwaveStaticBurst() {
  stopLiberationAudio();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  radioSynthCtx = new AudioCtx();
  const ctx = radioSynthCtx;
  const dur = 1.35;
  const now = ctx.currentTime;

  const bufSize = Math.floor(ctx.sampleRate * dur);
  const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const out = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    out[i] = (Math.random() * 2 - 1) * (0.65 + 0.35 * Math.sin(i / 180));
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = noiseBuf;

  const bandFilter = ctx.createBiquadFilter();
  bandFilter.type = "bandpass";
  bandFilter.frequency.setValueAtTime(1150, now);
  bandFilter.frequency.linearRampToValueAtTime(680, now + dur);
  bandFilter.Q.value = 1.8;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.01, now);
  noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.08);
  noiseGain.gain.exponentialRampToValueAtTime(0.005, now + dur);

  whiteNoise.connect(bandFilter);
  bandFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  whiteNoise.start(now);
  whiteNoise.stop(now + dur);

  // Heterodyne jammer whine
  const jamOsc = ctx.createOscillator();
  const jamGain = ctx.createGain();
  jamOsc.type = "sawtooth";
  jamOsc.frequency.setValueAtTime(520, now);
  jamOsc.frequency.linearRampToValueAtTime(890, now + 0.55);
  jamOsc.frequency.linearRampToValueAtTime(430, now + dur);
  jamGain.gain.setValueAtTime(0.001, now);
  jamGain.gain.linearRampToValueAtTime(0.055, now + 0.1);
  jamGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  jamOsc.connect(jamGain);
  jamGain.connect(ctx.destination);
  jamOsc.start(now);
  jamOsc.stop(now + dur);
}

// Plays ./frihedsbudskabet.mp3 (or ./audio/frihedsbudskabet.mp3), with clean fallback to BBC V-beats (...-)
function playLiberationBroadcast(candidates, onEnded) {
  stopLiberationAudio();
  const list = Array.isArray(candidates) ? candidates : [candidates];

  const tryIndex = (idx) => {
    if (idx >= list.length) {
      // Fallback: BBC 4 timpani V-for-Victory beats (...-)
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      radioSynthCtx = new AudioCtx();
      const beats = [
        { t: 0.06, f: 146.8, dur: 0.22 },
        { t: 0.34, f: 146.8, dur: 0.22 },
        { t: 0.62, f: 146.8, dur: 0.22 },
        { t: 0.94, f: 98.0, dur: 0.78 }
      ];
      beats.forEach((b) => {
        const now = radioSynthCtx.currentTime + b.t;
        const osc = radioSynthCtx.createOscillator();
        const gain = radioSynthCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(b.f, now);
        osc.frequency.exponentialRampToValueAtTime(b.f * 0.74, now + b.dur);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + b.dur);
        osc.connect(gain);
        gain.connect(radioSynthCtx.destination);
        osc.start(now);
        osc.stop(now + b.dur + 0.02);
      });
      if (onEnded) setTimeout(onEnded, 1850);
      return;
    }

    const audio = new Audio(list[idx]);
    radioMp3 = audio;
    audio.addEventListener("ended", () => {
      if (onEnded) onEnded();
    });
    audio.play().catch(() => {
      radioMp3 = null;
      tryIndex(idx + 1);
    });
  };

  tryIndex(0);
}

function fallbackAvatarSvgDataUri(id) {
  const initials = id.slice(0, 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e6dfd0"/><circle cx="50" cy="38" r="18" fill="#8b7e6a"/><path d="M20 92 Q50 64 80 92" fill="#5a5345"/><text x="50" y="96" font-size="11" text-anchor="middle" fill="#fff">${initials}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

export function initMission7(container, char, missionData, onComplete) {
  ensureCampaignStartTime();
  const lang = getLang();
  const s2Code = deriveStageCode(7, "DANNEBROG45");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m7_v32_${char.id}`;

  // nameplateMap on Løfting: { comradeCardId: assignedNameId }
  // lineupSlots on Siegumfeldt: { "0".."4": comradeCardId }
  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    bandIdx: 0,
    fineMhz: 0.15,
    probeResult: "IDLE",
    isPlayingAudio: false,
    loftCodeInput: "",
    loftTimeChoice: "07:30",
    myS1Solved: false,
    stage2Unlocked: false,
    lineupSlots: {},
    selectedAvatarId: null,
    nameplateMap: {},
    selectedPlateId: null,
    myS2Solved: false,
    completionSent: false,
    confirmRestart: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission7(container, char, missionData, onComplete);
  };

  const saveQuiet = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  };

  const bothStagesDone = Boolean(state.myS1Solved && state.myS2Solved);
  const appRoot = document.getElementById("app");

  // Top banner blur handling for Siegumfeldt (clears cleanly when Mission 7 completes!)
  const heroImg = document.querySelector(".hero-bleed-img");
  const heroWrap = document.querySelector(".hero-bleed-wrap");
  if (heroImg && heroWrap) {
    const oldBadge = heroWrap.querySelector(".m7-mist-badge");
    if (oldBadge) oldBadge.remove();

    const shouldBlur = !isLofting && !bothStagesDone;
    heroWrap.classList.toggle("m7-mist-active", shouldBlur);
    heroImg.classList.toggle("m7-blurred-banner", shouldBlur);
    if (shouldBlur) {
      const badge = document.createElement("div");
      badge.className = "m7-mist-badge";
      badge.textContent = lang === "da"
        ? "Morgendisen dækker plænen – opstillingen ved flagstangen ses kun skarpt inde fra skolen"
        : "Morning mist veils the lawn — the flagpole lineup is only clear from inside the school";
      heroWrap.appendChild(badge);
    }
  }

  // === FULL-PAGE VICTORY / TILLYKKE VIEW (TAKES OVER THE ENTIRE PAGE) ===
  if (bothStagesDone) {
    const elapsedMs = markCampaignFinished();
    const formattedTime = formatDurationMs(elapsedMs);
    const pureTimeStr = formatDurationMs(getPurePlayElapsedMs());
    const wrongCount = getWrongGuesses();
    const hintCount = getHintsUsed();
    const solCount = getSolutionsUsed();
    const penSec = getPenaltySeconds();
    const spotlessRun = wrongCount === 0 && hintCount === 0 && solCount === 0;

    if (appRoot) {
      appRoot.classList.add("victory-page-mode");
    }

    if (!state.completionSent) {
      state.completionSent = true;
      saveQuiet();
      if (typeof onComplete === "function") {
        try { onComplete(); } catch {}
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    requestAnimationFrame(() => {
      document.querySelectorAll(".briefing-box, .banner-period-tag, .overlay-mission-pill, .overlay-timer-pill, .overlay-right-cluster, .epilogue-theatre-card, .sticky-mobile-next").forEach((el) => {
        if (!container.contains(el)) {
          el.style.display = "none";
        }
      });
    });

    container.innerHTML = `<div class="victory-fullpage-view fade-in">
      <span class="victory-banner-ribbon">${lang === "da" ? "5. MAJ 1945 • BEFRIELSEN PÅ DEN JYSKE IDRÆTSSKOLE" : "5 MAY 1945 • LIBERATION AT DEN JYSKE IDRÆTSSKOLE"}</span>
      <h1 class="victory-main-heading">
        ${lang === "da"
          ? "TILLYKKE – OPERATION &quot;SVOVLKRIDT&quot; ER GENNEMFØRT!"
          : "CONGRATULATIONS — OPERATION &quot;SULPHUR CHALK&quot; COMPLETE!"}
      </h1>
      <div class="victory-divider-rule"></div>

      <p class="victory-story-lead">
        ${lang === "da"
          ? "Fra de første forberedelser og hemmelige depoter til aktionerne ved Tirsbæk-jernbanen, livet under jorden og majdagene 1945: Dannebrog går til tops over Den Jyske Idrætsskole i Vejle, og krigens mørke er endelig forbi."
          : "From the first preparations and hidden caches to the Tirsbæk railway strikes, life underground, and the May days of 1945: Dannebrog flies high above Den Jyske Idrætsskole in Vejle once more, and the darkness of the occupation is finally over."}
      </p>

      <div class="victory-stats-panel">
        <span class="victory-time-label">${lang === "da" ? "SAMLET GENNEMFØRELSESTID (INKL. TILLÆG)" : "TOTAL COMPLETION TIME (INCL. PENALTIES)"}</span>
        <span class="victory-time-digits">⏱ ${formattedTime}</span>
        <div class="victory-breakdown-row">
          <span>${lang === "da" ? `Ren spilletid: ${pureTimeStr}` : `Pure play time: ${pureTimeStr}`}</span>
          <span>•</span>
          <span>${lang === "da" ? `Fejlgæt: ${wrongCount}` : `Wrong guesses: ${wrongCount}`}</span>
          <span>•</span>
          <span>${lang === "da" ? `Hints / løsninger: ${hintCount} / ${solCount}` : `Hints / solutions: ${hintCount} / ${solCount}`}</span>
          ${penSec > 0 ? `<span>•</span><span style="color:#ffb3b3;">+${formatDurationMs(penSec * 1000)}</span>` : ""}
        </div>
        ${spotlessRun ? `<div class="victory-clean-badge">★ ${lang === "da" ? "Fejlfrit gennemløb uden hjælp!" : "Flawless run without hints!"}</div>` : ""}
        <span class="victory-sub-meta" style="display:block;margin-top:8px;">${lang === "da" ? "Alle 7 missioner fuldført • 1943 – Maj 1945" : "All 7 missions completed • 1943 – May 1945"}</span>
      </div>

      ${!state.confirmRestart ? `
        <div style="margin-top:8px;">
          <button type="button" id="btn-victory-restart" class="btn btn-primary btn-large">
            ${lang === "da" ? "↻ START SPILLET FORFRA" : "↻ RESTART FULL GAME"}
          </button>
        </div>
      ` : `
        <div class="restart-confirm-box">
          <p style="margin:0 0 10px 0;font-family:'Special Elite',monospace;font-size:0.86rem;">
            ${lang === "da"
              ? "Vil I nulstille alle 7 missioner og starte uret på ny fra 00:00?"
              : "Reset all 7 missions and start a fresh timer from 00:00?"}
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" id="btn-confirm-restart-yes" class="btn btn-primary btn-sm">
              ${lang === "da" ? "JA, START FORFRA" : "YES, RESTART NOW"}
            </button>
            <button type="button" id="btn-confirm-restart-no" class="btn btn-muted btn-sm">
              ${lang === "da" ? "ANNULLÉR" : "CANCEL"}
            </button>
          </div>
        </div>
      `}
    </div>`;

    const rstBtn = container.querySelector("#btn-victory-restart");
    if (rstBtn) {
      rstBtn.addEventListener("click", () => {
        state.confirmRestart = true;
        save();
      });
    }
    const yesBtn = container.querySelector("#btn-confirm-restart-yes");
    if (yesBtn) {
      yesBtn.addEventListener("click", () => {
        stopLiberationAudio();
        restartFullCampaign();
      });
    }
    const noBtn = container.querySelector("#btn-confirm-restart-no");
    if (noBtn) {
      noBtn.addEventListener("click", () => {
        state.confirmRestart = false;
        save();
      });
    }
    return;
  }

  if (appRoot) {
    appRoot.classList.remove("victory-page-mode");
  }

  // === ACTIVE PLAYFIELD (STAGE 1 & STAGE 2) ===
  const curBand = missionData.waveBands[state.bandIdx] || missionData.waveBands[0];
  const totalMhz = Number((curBand.mhz + Number(state.fineMhz)).toFixed(2));
  const freqDiff = Math.abs(totalMhz - missionData.targetTotalMhz);
  const isRightFreq = curBand.id === missionData.targetBandId && freqDiff < 0.015;
  const lockedSuccess = state.probeResult === "SUCCESS" && isRightFreq;

  // Magic eye only closes completely once Probed onto 9.65 MHz
  const eyeGapDeg = lockedSuccess ? 4 : (state.probeResult === "STATIC" ? 78 : 54);
  const bandKnobDeg = -60 + state.bandIdx * 40;
  const fineKnobDeg = -110 + (Number(state.fineMhz) / 0.75) * 220;
  const dialNeedleX = 28 + ((totalMhz - 6.0) / 6.5) * 304;

  // Stage 2 pools
  const placedAvatarIds = Object.values(state.lineupSlots);
  const unplacedAvatars = missionData.comrades.filter((c) => !placedAvatarIds.includes(c.id));

  const usedPlateIds = Object.values(state.nameplateMap);
  // Display nameplates in alphabetical order so pool doesn't hint order
  const sortedPlates = [...missionData.comrades].sort((a, b) => a.name.localeCompare(b.name, "da"));
  const unplacedPlates = sortedPlates.filter((c) => !usedPlateIds.includes(c.id));

  container.innerHTML = `<div class="asymmetric-playfield ${!isLofting ? "m7-sieg-blur-marker" : ""}">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • 4. MAJ KL. 20.36: LONDON-RADIOEN & SÆRMELDINGEN" : "STAGE 1 • 4 MAY 20:36: LONDON RADIO & SPECIAL DISPATCH"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "BYLEDELSENS LYTTEPLAN • BBC LONDON (4. MAJ AFTEN)" : "RESISTANCE LISTENING SCHEDULE • BBC LONDON (4 MAY EVENING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "<strong>49-meter båndet:</strong> Blokeret af tysk støjsender ved Kalundborg." : "<strong>49-meter band:</strong> Blocked by German jammer near Kalundborg."}</li>
            <li>${lang === "da" ? "<strong>41-meter båndet:</strong> Overdøvet af tysk hyletone fra Hamborg." : "<strong>41-meter band:</strong> Jammed by German heterodyne tone from Hamburg."}</li>
            <li>${lang === "da" ? "<strong>31-meter båndet:</strong> Støjfri kanal fra London – bærebølgen ligger nøjagtigt <strong>+0,35 MHz over båndets grundfrekvens</strong>." : "<strong>31-meter band:</strong> Clear channel from London — carrier sits exactly <strong>+0.35 MHz above the band's base frequency</strong>."}</li>
            <li>${lang === "da" ? "Umiddelbart efter budskabet fra London følger en særmelding til Vejle-folkene med mødestedets navn og morgendagens klokkeslæt under Dannebrog." : "Immediately after London's announcement follows a special Vejle message naming the gathering place and tomorrow morning's assembly hour beneath Dannebrog."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Notér særmeldingens mødested og klokkeslæt, så snart udsendelsen går klart igennem på kortbølgemodtageren i Ørum."
          : "Record the special message's gathering place and assembly hour once the broadcast comes through on the Ørum receiver."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m7-loft-kw" class="code-input" value="${state.loftCodeInput}" placeholder="${lang === "da" ? "Samlingssted i særmeldingen..." : "Gathering place in message..."}">
          <select id="m7-loft-time" class="room-select">
            <option value="07:30" ${state.loftTimeChoice === "07:30" ? "selected" : ""}>Kl. 07:30</option>
            <option value="08:30" ${state.loftTimeChoice === "08:30" ? "selected" : ""}>Kl. 08:30</option>
            <option value="10:00" ${state.loftTimeChoice === "10:00" ? "selected" : ""}>Kl. 10:00</option>
          </select>
          <button type="button" id="btn-m7-loft-s1" class="btn btn-primary">${lang === "da" ? "UDSEND MORGENORDRE" : "ISSUE MORNING ORDER"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "PASTOR SCHOUSBOS KORTBØLGERADIO • ØRUM PRÆSTEGÅRD" : "PASTOR SCHOUSBO'S SHORTWAVE RECEIVER • ØRUM PARSONAGE"}</span>
          <p style="margin:0;">${lang === "da"
            ? "<strong>Bagpladens bølgelængde-skala:</strong> 49 m = <strong>6,00 MHz</strong> • 41 m = <strong>7,20 MHz</strong> • 31 m = <strong>9,30 MHz</strong> • 25 m = <strong>11,70 MHz</strong>."
            : "<strong>Backplate wavelength chart:</strong> 49 m = <strong>6.00 MHz</strong> • 41 m = <strong>7.20 MHz</strong> • 31 m = <strong>9.30 MHz</strong> • 25 m = <strong>11.70 MHz</strong>."}</p>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Indstil radioens to drejeknapper (Bølgebånd til venstre og Fin-indstilling til højre), og klik derefter på Prøv frekvens for at åbne højttaleren."
          : "Set both radio knobs (Waveband on the left and Fine-tuning on the right), then press Test Frequency to unmute the speaker."}</p>

        <div class="tube-radio-cabinet">
          <div class="radio-grille-row">
            <div class="radio-cloth-grille"></div>
            <div class="magic-eye-wrap">
              <span>EM34</span>
              <svg viewBox="0 0 44 44" style="width:38px;height:38px;">
                <circle cx="22" cy="22" r="19" fill="#0d2612" stroke="#5a4736" stroke-width="2.5"/>
                <circle cx="22" cy="22" r="16" fill="${lockedSuccess ? "#4ade80" : "#1f7a38"}"/>
                <path d="M 22 22 L ${22 - Math.sin((eyeGapDeg * Math.PI) / 360) * 16} ${22 - Math.cos((eyeGapDeg * Math.PI) / 360) * 16} A 16 16 0 0 1 ${22 + Math.sin((eyeGapDeg * Math.PI) / 360) * 16} ${22 - Math.cos((eyeGapDeg * Math.PI) / 360) * 16} Z" fill="#061308"/>
                <circle cx="22" cy="22" r="5" fill="#2c302d"/>
              </svg>
            </div>
          </div>

          <div class="radio-glass-dial">
            <div style="display:flex;justify-content:space-between;font-family:'Special Elite',monospace;font-size:0.76rem;color:#fce18b;margin-bottom:3px;">
              <span>KORTBØLGE • LONDON / KALUNDBORG</span>
              <span id="m7-mhz-readout">${totalMhz.toFixed(2)} MHz</span>
            </div>
            <svg viewBox="0 0 360 44" class="tactical-map-svg" style="background:#1a1912;border-radius:3px;">
              <line x1="24" y1="24" x2="336" y2="24" stroke="#c8b88a" stroke-width="1.5"/>
              ${[6, 7, 8, 9, 10, 11, 12].map((mhz) => {
                const tx = 28 + ((mhz - 6.0) / 6.5) * 304;
                return `<g>
                  <line x1="${tx}" y1="15" x2="${tx}" y2="29" stroke="#e9dcaf" stroke-width="1.5"/>
                  <text x="${tx}" y="39" text-anchor="middle" font-size="8.5" fill="#e9dcaf" font-family="monospace">${mhz}</text>
                </g>`;
              }).join("")}
              <line id="m7-dial-needle" x1="${dialNeedleX}" y1="4" x2="${dialNeedleX}" y2="34" stroke="#ff595e" stroke-width="2.5"/>
            </svg>
          </div>

          <div class="radio-knobs-grid">
            <div class="bakelite-knob-box">
              <div style="font-family:'Special Elite',monospace;font-size:0.75rem;margin-bottom:4px;color:#e8dcc6;">
                ${lang === "da" ? "1. BØLGEBÅND (KLIK FOR AT DREJE)" : "1. WAVEBAND (TAP TO TURN)"}
              </div>
              <button type="button" id="btn-m7-band-knob" class="bakelite-knob-btn" title="Drej bølgebånd">
                <svg viewBox="0 0 74 74" style="width:62px;height:62px;transition:transform 0.22s ease;transform:rotate(${bandKnobDeg}deg);">
                  <circle cx="37" cy="37" r="31" fill="#1e1714" stroke="#8a6d4f" stroke-width="2.5"/>
                  <circle cx="37" cy="37" r="23" fill="#2b211c" stroke="#47372f" stroke-width="1.5"/>
                  <line x1="37" y1="9" x2="37" y2="24" stroke="#fce18b" stroke-width="3" stroke-linecap="round"/>
                </svg>
              </button>
              <div style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#fce18b;">
                ${curBand.mhz.toFixed(2)} MHz
              </div>
            </div>

            <div class="bakelite-knob-box">
              <div style="font-family:'Special Elite',monospace;font-size:0.75rem;margin-bottom:4px;color:#e8dcc6;">
                ${lang === "da" ? "2. FIN-INDSTILLING (DREJ SKALA)" : "2. VERNIER FINE-TUNE"}
              </div>
              <div style="display:flex;align-items:center;gap:10px;justify-content:center;">
                <svg id="m7-fine-knob-svg" viewBox="0 0 74 74" style="width:52px;height:52px;flex-shrink:0;transform:rotate(${fineKnobDeg}deg);">
                  <circle cx="37" cy="37" r="31" fill="#1e1714" stroke="#8a6d4f" stroke-width="2.5"/>
                  <circle cx="37" cy="37" r="23" fill="#2b211c" stroke="#47372f" stroke-width="1.5"/>
                  <line x1="37" y1="9" x2="37" y2="24" stroke="#fce18b" stroke-width="3" stroke-linecap="round"/>
                </svg>
                <div style="flex:1;">
                  <input type="range" id="m7-fine-slider" class="culvert-range-slider" min="0" max="0.75" step="0.05" value="${state.fineMhz}">
                  <div id="m7-fine-readout" style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#fce18b;margin-top:4px;">
                    +${Number(state.fineMhz).toFixed(2)} MHz
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="radio-action-bar">
            <button type="button" id="btn-m7-probe-freq" class="btn btn-sm btn-primary">
              ${lockedSuccess && state.isPlayingAudio
                ? (lang === "da" ? "⏹ Stop lyd fra London" : "⏹ Stop London audio")
                : (lang === "da" ? "📻 Prøv frekvens" : "📻 Test frequency")}
            </button>
          </div>

          <!-- Låst fast højde (156px), så radioen ALDRIG ændrer højde -->
          <div class="radio-fixed-output ${lockedSuccess ? "broadcast-locked" : (state.probeResult === "STATIC" ? "static-burst" : "")}">
            ${lockedSuccess ? `
              <div style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#fce18b;">
                ✓ KLART SIGNAL FRA LONDON (9,65 MHz)
              </div>
              <p style="margin:3px 0;font-size:0.8rem;font-style:italic;line-height:1.34;">
                ${lang === "da"
                  ? `"I dette øjeblik meddeles det, at Montgomery har oplyst over for den britiske premierminister, at de tyske tropper i Holland, Nordvesttyskland og i Danmark har overgivet sig..."`
                  : `"At this moment it is announced that Field Marshal Montgomery has informed the Prime Minister that the German forces in Holland, Northwest Germany, and Denmark have surrendered..."`}
              </p>
              <div style="border-top:1px solid rgba(255,255,255,0.2);padding-top:4px;font-size:0.8rem;line-height:1.32;">
                ${lang === "da"
                  ? `<strong>Særmelding:</strong> "Hilsen til <strong>IDRÆTSSKOLEN</strong> i Nørreskoven – vi samles under Dannebrog kl. <strong>08:30</strong>."`
                  : `<strong>Special message:</strong> "Greetings to <strong>IDRÆTSSKOLEN</strong> in Nørreskoven — gather beneath Dannebrog at <strong>08:30</strong>."`}
              </div>
            ` : (state.probeResult === "STATIC" ? `
              <div class="radio-idle-status">
                ⚡ ${lang === "da"
                  ? "Skrattende radiostøj og tysk hyletone på denne frekvens! Juster bølgebånd og fin-indstilling og prøv igen."
                  : "Crackling static and German jamming whine on this frequency! Adjust waveband and fine-tuning and retry."}
              </div>
            ` : `
              <div class="radio-idle-status">
                ${lang === "da"
                  ? "Rørene gløder svagt... Indstil bølgebånd og fin-indstilling, og tryk på »Prøv frekvens«."
                  : "Vacuum tubes warming... Set waveband and fine-tuning, then press »Test frequency«."}
              </div>
            `)}
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m7-sieg-s1" class="btn btn-primary" ${!lockedSuccess ? "disabled" : ""}>
            ${lang === "da" ? "BEKRÆFT MODTAGET BUDSKAB" : "CONFIRM RECEIVED BROADCAST"}
          </button>
        </div>
      `) : `
        <div>
          <p class="solved-note">${isLofting
            ? (lang === "da"
              ? "Morgenordren er sendt ud – samling ved Den Jyske Idrætsskole kl. 08:30."
              : "Morning order issued — assembly at Den Jyske Idrætsskole at 08:30.")
            : (lang === "da"
              ? "På 9,65 MHz brød frihedsbudskabet og særmeldingen om samling ved Idrætsskolen kl. 08:30 klart igennem."
              : "At 9.65 MHz the liberation broadcast and 08:30 Idrætsskolen message rang clear through the night.")}</p>

          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? "<strong>London-lytteplan:</strong> 31-meter båndet + 0,35 MHz over grundfrekvensen (= 9,65 MHz)."
                : "<strong>London schedule:</strong> 31-meter band + 0.35 MHz above base (= 9.65 MHz).")
              : (lang === "da"
                ? `<strong>Særmelding fra 9,65 MHz:</strong> Mødested: <strong>IDRÆTSSKOLEN</strong> (Nørreskoven) • Klokkeslæt: <strong>08:30</strong>.`
                : `<strong>Message on 9.65 MHz:</strong> Place: <strong>IDRÆTSSKOLEN</strong> (Nørreskoven) • Time: <strong>08:30</strong>.`)}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m7-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1 igen" : "Reopen Stage 1"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
    </div>

    ${renderStageLockCard(7, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • 5. MAJ KL. 08.30: NAVNESKILTE & OPSTILLING VED FLAGSTANGEN" : "STAGE 2 • 5 MAY 08:30: NAMEPLATES & LINEUP BY THE FLAGPOLE"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${isLofting ? `
        <p class="small-instrux">${lang === "da"
          ? "Øverst på siden ses de fem kammerater i skarp morgensol fra venstre mod højre foran hovedbygningen, diskoskasteren og flagstangen. Træk messing-navneskiltene ind under hvert af de fem portrætter herunder."
          : "At the top of the page stand the five comrades in crisp morning sun from left to right before the main building, discus-thrower, and flagpole. Drag each brass nameplate beneath its matching portrait below."}</p>

        <div class="flagpole-lineup-board">
          <span style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#dce6dd;">
            ${lang === "da" ? "HØJSKOLENS MINDEPLADE (SÆT NAVNESKILT UNDER HVERT PORTRÆT):" : "HONOUR BOARD (DROP NAMEPLATE UNDER EACH PORTRAIT):"}
          </span>

          <div class="lineup-slots-grid">
            ${missionData.comrades.map((c) => {
              const assignedId = state.nameplateMap[c.id];
              const plateObj = missionData.comrades.find((x) => x.id === assignedId);
              return `<div class="honour-avatar-column">
                <div class="comrade-avatar-tile static-avatar-tile">
                  <img src="${c.img}" alt="${c.token}" class="comrade-avatar-img" onerror="this.onerror=null;this.src='${fallbackAvatarSvgDataUri(c.id)}';">
                  <span class="comrade-token-tag">${c.token}</span>
                </div>
                <div class="nameplate-dropzone ${plateObj ? "plate-filled" : ""}" data-plate-zone="${c.id}">
                  ${plateObj ? `
                    <div class="brass-nameplate-chip ${state.selectedPlateId === plateObj.id ? "selected-crate" : ""}" data-drag-plate="${plateObj.id}">
                      ${plateObj.name}
                    </div>
                  ` : `<span class="chamber-empty-hint" style="font-size:0.68rem;">${lang === "da" ? "Slip navneskilt" : "Drop plate"}</span>`}
                </div>
              </div>`;
            }).join("")}
          </div>
        </div>

        <div class="dnd-staging-pool" data-plate-zone="POOL">
          <span class="dnd-pool-title">${lang === "da" ? "MESSING-NAVNESKILTE (TRÆK ELLER KLIK UNDER PORTRÆTTERNE):" : "BRASS NAMEPLATES (DRAG OR TAP UNDER PORTRAITS):"}</span>
          <div class="nameplates-pool-wrap">
            ${unplacedPlates.map((p) => `
              <div class="brass-nameplate-chip ${state.selectedPlateId === p.id ? "selected-crate" : ""}" data-drag-plate="${p.id}">
                ${p.name}
              </div>
            `).join("")}
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-m7-clr-plates" class="btn btn-sm btn-muted">${lang === "da" ? "Ryd navneskilte" : "Clear plates"}</button>
          <button type="button" id="btn-m7-loft-s2" class="btn btn-primary">${lang === "da" ? "FASTGØR MINDEPLADEN" : "LOCK HONOUR BOARD"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "GRUPPENS PERSONBLAD • KENDE- & PÅKLÆDNINGSTEGN" : "GROUP ROSTER • APPEARANCE & ROLES"}</span>
          <ul class="intel-list">
            ${missionData.comrades.map((c) => `<li>${pick(c.bio)}</li>`).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Træk de fem portrætter ind på Plads 1 til Plads 5 (fra venstre mod højre), så rækkefølgen svarer nøjagtigt til opstillingen ved flagstangen foran hovedbygningen."
          : "Drag the five portraits into Position 1 through Position 5 (left to right) to match the exact standing order beside the flagpole."}</p>

        <div class="flagpole-lineup-board">
          <span style="font-family:'Special Elite',monospace;font-size:0.78rem;color:#dce6dd;">
            ${lang === "da" ? "OPSTILLING VED FLAGSTANGEN (VENSTRE → HØJRE):" : "LINEUP BY THE FLAGPOLE (LEFT → RIGHT):"}
          </span>

          <div class="lineup-slots-grid">
            ${[0, 1, 2, 3, 4].map((idx) => {
              const cid = state.lineupSlots[String(idx)];
              const cObj = missionData.comrades.find((x) => x.id === cid);
              return `<div class="avatar-drop-slot ${cObj ? "slot-has-avatar" : ""}" data-avatar-slot="${idx}">
                <span class="slot-num-badge">${lang === "da" ? `PLADS ${idx + 1}` : `POS ${idx + 1}`}</span>
                ${cObj ? `
                  <div class="comrade-avatar-tile ${state.selectedAvatarId === cObj.id ? "selected-crate" : ""}" data-drag-avatar="${cObj.id}">
                    <img src="${cObj.img}" alt="${cObj.token}" class="comrade-avatar-img" onerror="this.onerror=null;this.src='${fallbackAvatarSvgDataUri(cObj.id)}';">
                    <span class="comrade-token-tag">${cObj.token}</span>
                  </div>
                ` : `<span class="chamber-empty-hint">${lang === "da" ? "Slip portræt her" : "Drop portrait"}</span>`}
              </div>`;
            }).join("")}
          </div>
        </div>

        <div class="dnd-staging-pool" data-avatar-slot="POOL">
          <span class="dnd-pool-title">${lang === "da" ? "PORTRÆTTER KLAR TIL OPSTILLING (TRÆK ELLER KLIK PÅ PLADS):" : "PORTRAITS READY TO PLACE (DRAG OR TAP INTO POSITION):"}</span>
          <div class="avatar-pool-grid">
            ${unplacedAvatars.map((c) => `
              <div class="comrade-avatar-tile ${state.selectedAvatarId === c.id ? "selected-crate" : ""}" data-drag-avatar="${c.id}">
                <img src="${c.img}" alt="${c.token}" class="comrade-avatar-img" onerror="this.onerror=null;this.src='${fallbackAvatarSvgDataUri(c.id)}';">
                <span class="comrade-token-tag">${c.token}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-m7-clr-lineup" class="btn btn-sm btn-muted">${lang === "da" ? "Ryd pladser" : "Clear lineup"}</button>
          <button type="button" id="btn-m7-sieg-s2" class="btn btn-primary">${lang === "da" ? "TRÆD FREM UNDER DANNEBROG" : "STEP FORWARD BENEATH DANNEBROG"}</button>
        </div>
      `}
    </div>` : ""}
  </div>`;

  // Reopen Stage 1 button
  const reopenBtn = container.querySelector("#btn-m7-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
      stopLiberationAudio();
      state.isPlayingAudio = false;
      state.myS1Solved = false;
      save();
    });
  }

  // Stage 1: Lofting
  const loftS1 = container.querySelector("#btn-m7-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const kw = (container.querySelector("#m7-loft-kw").value || "").trim();
      const tm = container.querySelector("#m7-loft-time").value;
      state.loftCodeInput = kw;
      state.loftTimeChoice = tm;
      if (
        matchesCode(kw, missionData.acceptedKeywords) &&
        tm === missionData.specialRallyTime
      ) {
        state.myS1Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Mødestedet eller klokkeslættet stemmer ikke med særmeldingen fra London."
          : "Gathering place or assembly hour does not match London's special message.");
      }
    });
  }

  // Stage 1: Siegumfeldt Dual-Knob Radio + "Prøv frekvens" Trigger
  const bandBtn = container.querySelector("#btn-m7-band-knob");
  if (bandBtn) {
    bandBtn.addEventListener("click", () => {
      stopLiberationAudio();
      state.isPlayingAudio = false;
      state.probeResult = "IDLE";
      state.bandIdx = (state.bandIdx + 1) % missionData.waveBands.length;
      save();
    });
  }

  const fineSl = container.querySelector("#m7-fine-slider");
  const fineReadout = container.querySelector("#m7-fine-readout");
  const mhzReadout = container.querySelector("#m7-mhz-readout");
  const fineKnobSvg = container.querySelector("#m7-fine-knob-svg");
  const dialNeedle = container.querySelector("#m7-dial-needle");

  if (fineSl) {
    fineSl.addEventListener("input", () => {
      const val = Number(fineSl.value);
      state.fineMhz = val;
      const tot = Number((curBand.mhz + val).toFixed(2));
      if (fineReadout) fineReadout.textContent = `+${val.toFixed(2)} MHz`;
      if (mhzReadout) mhzReadout.textContent = `${tot.toFixed(2)} MHz`;
      if (fineKnobSvg) {
        const kDeg = -110 + (val / 0.75) * 220;
        fineKnobSvg.style.transform = `rotate(${kDeg}deg)`;
      }
      if (dialNeedle) {
        const nx = 28 + ((tot - 6.0) / 6.5) * 304;
        dialNeedle.setAttribute("x1", String(nx));
        dialNeedle.setAttribute("x2", String(nx));
      }
    });
    fineSl.addEventListener("change", () => {
      if (state.probeResult !== "IDLE") {
        stopLiberationAudio();
        state.isPlayingAudio = false;
        state.probeResult = "IDLE";
        save();
      } else {
        saveQuiet();
      }
    });
  }

  const probeBtn = container.querySelector("#btn-m7-probe-freq");
  if (probeBtn) {
    probeBtn.addEventListener("click", () => {
      if (lockedSuccess && state.isPlayingAudio) {
        stopLiberationAudio();
        state.isPlayingAudio = false;
        save();
        return;
      }

      const tot = Number((curBand.mhz + Number(state.fineMhz)).toFixed(2));
      const exact = curBand.id === missionData.targetBandId && Math.abs(tot - missionData.targetTotalMhz) < 0.015;

      if (exact) {
        state.probeResult = "SUCCESS";
        state.isPlayingAudio = true;
        save();
        playLiberationBroadcast(missionData.audioCandidates, () => {
          state.isPlayingAudio = false;
          saveQuiet();
        });
      } else {
        state.probeResult = "STATIC";
        state.isPlayingAudio = false;
        addPenaltySeconds(60);
        save();
        playShortwaveStaticBurst();
      }
    });
  }

  const siegS1 = container.querySelector("#btn-m7-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      if (lockedSuccess) {
        stopLiberationAudio();
        state.isPlayingAudio = false;
        state.myS1Solved = true;
        save();
      }
    });
  }

  // Stage 2 Gate
  bindStageLockCard(container, 7, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    stopLiberationAudio();
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  // Stage 2: Løfting Brass Nameplate Drag-and-Drop + Tap Fallback
  const placeNameplate = (plateId, targetCardId) => {
    if (!plateId || !targetCardId) return;
    Object.keys(state.nameplateMap).forEach((k) => {
      if (state.nameplateMap[k] === plateId) delete state.nameplateMap[k];
    });
    if (targetCardId !== "POOL") {
      state.nameplateMap[targetCardId] = plateId;
    }
    state.selectedPlateId = null;
    save();
  };

  container.querySelectorAll("[data-drag-plate]").forEach((chip) => {
    chip.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const pid = chip.getAttribute("data-drag-plate");
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const clearHovers = () => {
        container.querySelectorAll("[data-plate-zone]").forEach((z) => z.classList.remove("drag-hover"));
      };

      const findZoneAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest("[data-plate-zone]") : null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 7) {
          dragging = true;
          const pObj = missionData.comrades.find((x) => x.id === pid);
          ghost = document.createElement("div");
          ghost.className = "dnd-floating-ghost";
          ghost.textContent = `🏷 ${pObj ? pObj.name : pid}`;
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
            placeNameplate(pid, z.getAttribute("data-plate-zone"));
          }
        } else {
          state.selectedPlateId = state.selectedPlateId === pid ? null : pid;
          save();
        }
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  container.querySelectorAll("[data-plate-zone]").forEach((zEl) => {
    zEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-drag-plate]")) return;
      if (state.selectedPlateId) {
        placeNameplate(state.selectedPlateId, zEl.getAttribute("data-plate-zone"));
      }
    });
  });

  const clrPlates = container.querySelector("#btn-m7-clr-plates");
  if (clrPlates) {
    clrPlates.addEventListener("click", () => {
      state.nameplateMap = {};
      state.selectedPlateId = null;
      save();
    });
  }

  const loftS2 = container.querySelector("#btn-m7-loft-s2");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      const ok = missionData.comrades.every((c) => state.nameplateMap[c.id] === c.id);
      if (ok) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Et eller flere navneskilte sidder under et forkert portræt – tjek påklædning og kendetegn igen."
          : "One or more nameplates sit beneath the wrong portrait — check appearance clues again.");
      }
    });
  }

  // Stage 2: Siegumfeldt 5-Avatar Drag-and-Drop + Tap Fallback
  const placeAvatar = (cid, slotKey) => {
    if (!cid || slotKey === null || slotKey === undefined) return;
    Object.keys(state.lineupSlots).forEach((k) => {
      if (state.lineupSlots[k] === cid) delete state.lineupSlots[k];
    });
    if (slotKey !== "POOL") {
      state.lineupSlots[String(slotKey)] = cid;
    }
    state.selectedAvatarId = null;
    save();
  };

  container.querySelectorAll("[data-drag-avatar]").forEach((tile) => {
    tile.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      const cid = tile.getAttribute("data-drag-avatar");
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const clearHovers = () => {
        container.querySelectorAll("[data-avatar-slot]").forEach((z) => z.classList.remove("drag-hover"));
      };

      const findSlotAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest("[data-avatar-slot]") : null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 7) {
          dragging = true;
          const cObj = missionData.comrades.find((x) => x.id === cid);
          ghost = document.createElement("div");
          ghost.className = "dnd-floating-ghost";
          ghost.textContent = `👤 ${cObj ? cObj.token : cid}`;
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
            placeAvatar(cid, z.getAttribute("data-avatar-slot"));
          }
        } else {
          state.selectedAvatarId = state.selectedAvatarId === cid ? null : cid;
          save();
        }
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  container.querySelectorAll("[data-avatar-slot]").forEach((slotEl) => {
    slotEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-drag-avatar]")) return;
      if (state.selectedAvatarId) {
        placeAvatar(state.selectedAvatarId, slotEl.getAttribute("data-avatar-slot"));
      }
    });
  });

  const clrLineup = container.querySelector("#btn-m7-clr-lineup");
  if (clrLineup) {
    clrLineup.addEventListener("click", () => {
      state.lineupSlots = {};
      state.selectedAvatarId = null;
      save();
    });
  }

  const siegS2 = container.querySelector("#btn-m7-sieg-s2");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      const ok = missionData.correctLineupOrder.every((expectedId, idx) => state.lineupSlots[String(idx)] === expectedId);
      if (ok) {
        state.myS2Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "De fem portrætters rækkefølge fra venstre mod højre stemmer endnu ikke med opstillingen ved flagstangen."
          : "The five portraits' left-to-right order does not yet match the flagpole lineup.");
      }
    });
  }
}
