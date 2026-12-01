import { updateState, resetGameStorage, showNotice, setLanguage, gameState } from "../app.js";
import { characters, missions } from "../data/index.js";
import { t, pick } from "../i18n.js";
import {
  ensureCampaignStartTime,
  getLiveTotalElapsedMs,
  formatClockMmSs,
  recordHintUsed,
  recordSolutionUsed,
  getWrongGuesses,
  getHintsUsed,
  getSolutionsUsed,
  getPenaltySeconds,
  isHintKeyOpen,
  markHintKeyOpen
} from "../game-timer.js";
import { initMission1 } from "./missions/mission-1.js";
import { initMission2 } from "./missions/mission-2.js";
import { initMission3 } from "./missions/mission-3.js";
import { initMission4 } from "./missions/mission-4.js";
import { initMission5 } from "./missions/mission-5.js";
import { initMission6 } from "./missions/mission-6.js";
import { initMission7 } from "./missions/mission-7.js";

const missionViews = {
  1: initMission1,
  2: initMission2,
  3: initMission3,
  4: initMission4,
  5: initMission5,
  6: initMission6,
  7: initMission7
};

function formatAddedTag(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `+${m}:${String(s).padStart(2, "0")}`;
}

export function showMission(container, chapter, role) {
  ensureCampaignStartTime();
  const char = characters[role] || characters.lofting;
  const mission = missions[chapter];
  const hintsList = pick(mission.hints) || [];
  const curLang = gameState.lang || "da";

  const s1HintKey = `m${chapter}_s1_hint`;
  const s1SolKey = `m${chapter}_s1_sol`;
  const s2HintKey = `m${chapter}_s2_hint`;
  const s2SolKey = `m${chapter}_s2_sol`;

  const s1HintOpen = isHintKeyOpen(s1HintKey);
  const s1SolOpen = isHintKeyOpen(s1SolKey);
  const s2HintOpen = isHintKeyOpen(s2HintKey);
  const s2SolOpen = isHintKeyOpen(s2SolKey);

  const initialClock = formatClockMmSs(getLiveTotalElapsedMs());

  container.innerHTML = `<div class="scene-container fade-in">
    <div class="hero-bleed-wrap">
      <img src="${mission.banner}" alt="${pick(mission.title)}" class="hero-bleed-img">
      <div class="hero-top-gradient"></div>
      <div class="hero-overlay-bar">
        <button type="button" class="overlay-player-chip" id="avatar-badge-btn">
          <span class="overlay-avatar"><img src="${char.avatar}" alt="${char.name}" class="avatar-crop ${char.id}"></span>
          <span class="overlay-player-name">${char.name}</span>
          <span class="overlay-caret">&#9662;</span>
        </button>
        <div class="overlay-right-cluster">
          <span class="overlay-timer-pill" id="live-mission-clock" title="${curLang === "da" ? "Samlet tid inkl. tillæg" : "Total time incl. penalties"}">
            <span class="timer-clock-icon">⏱</span>
            <span id="live-clock-digits">${initialClock}</span>
            <span id="live-clock-delta" class="timer-penalty-delta"></span>
          </span>
          <span class="overlay-mission-pill">${chapter} / 7</span>
        </div>
      </div>
      <span class="banner-period-tag">${pick(mission.period)}</span>
    </div>

    <div class="briefing-box compact-briefing">
      <h2>${pick(mission.title)}</h2>
      <p class="briefing-desc">${pick(mission.desc)}</p>
    </div>

    <div id="mission-content-mount"></div>

    <div class="action-bar sticky-mobile-next" id="next-action-bar" style="display:none;">
      <button type="button" id="next-mission-btn" class="btn btn-primary btn-large" style="width:100%;">
        ${chapter === 7 ? t("finishGameBtn") : t("nextMissionBtn")}
      </button>
    </div>
  </div>

  <div id="role-modal-overlay" class="modal-overlay" style="display:none;">
    <div class="modal-card calm-menu-card">
      <div class="calm-menu-header">
        <h3>${t("playerMenuTitle")}</h3>
        <button type="button" id="close-modal-btn" class="calm-close-btn">&times;</button>
      </div>
      <div class="calm-menu-section">
        <span class="calm-label">${t("switchRoleHeading")}</span>
        <div class="calm-roles-stack">
          <button type="button" class="calm-role-row ${char.id === "lofting" ? "is-active" : ""}" data-track-id="lofting">
            <span class="calm-role-avatar"><img src="${characters.lofting.avatar}" alt="Løfting" class="avatar-crop lofting"></span>
            <span class="calm-role-info"><strong>${characters.lofting.name}</strong><small>${pick(characters.lofting.title)}</small></span>
            <span class="${char.id === "lofting" ? "calm-active-pill" : "calm-switch-pill"}">${char.id === "lofting" ? t("activeNow") : t("selectRoleBtn")}</span>
          </button>
          <button type="button" class="calm-role-row ${char.id === "siegumfeldt" ? "is-active" : ""}" data-track-id="siegumfeldt">
            <span class="calm-role-avatar"><img src="${characters.siegumfeldt.avatar}" alt="Siegumfeldt" class="avatar-crop siegumfeldt"></span>
            <span class="calm-role-info"><strong>${characters.siegumfeldt.name}</strong><small>${pick(characters.siegumfeldt.title)}</small></span>
            <span class="${char.id === "siegumfeldt" ? "calm-active-pill" : "calm-switch-pill"}">${char.id === "siegumfeldt" ? t("activeNow") : t("selectRoleBtn")}</span>
          </button>
        </div>
      </div>
      <div class="calm-menu-section">
        <button type="button" id="btn-toggle-hints-drawer" class="calm-accordion-trigger">
          <span>${t("hintBtnLabel")}</span>
          <span id="hint-chevron">&#9662;</span>
        </button>
        <div id="menu-hints-drawer" class="calm-hints-drawer" style="display:none;">
          <div id="hints-usage-summary" style="font-family:'Special Elite',monospace;font-size:0.74rem;color:#6c6252;margin-bottom:8px;line-height:1.4;"></div>

          <div class="hint-item">
            <button type="button" id="btn-reveal-s1-hint" class="calm-sub-btn" style="display:${s1HintOpen ? "none" : "block"};">${t("hintStep1Btn")}</button>
            <p id="hint-text-s1-hint" class="hint-revealed-text" style="display:${s1HintOpen ? "block" : "none"};">${hintsList[0] || ""}</p>
          </div>
          <div class="hint-item" style="margin-top:6px;">
            <button type="button" id="btn-reveal-s1-sol" class="calm-sub-btn ${s1HintOpen ? "" : "is-locked-sol"}" style="display:${s1SolOpen ? "none" : "block"};" ${s1HintOpen ? "" : "disabled"}>
              ${s1HintOpen ? t("hintStep1SolBtn") : t("hintStep1SolLockedBtn")}
            </button>
            <p id="hint-text-s1-sol" class="hint-revealed-text" style="display:${s1SolOpen ? "block" : "none"};">${hintsList[1] || hintsList[0] || ""}</p>
          </div>

          <div class="hint-item" style="margin-top:10px;">
            <button type="button" id="btn-reveal-s2-hint" class="calm-sub-btn" style="display:${s2HintOpen ? "none" : "block"};">${t("hintStep2Btn")}</button>
            <p id="hint-text-s2-hint" class="hint-revealed-text" style="display:${s2HintOpen ? "block" : "none"};">${hintsList[2] || hintsList[1] || hintsList[0] || ""}</p>
          </div>
          <div class="hint-item" style="margin-top:6px;">
            <button type="button" id="btn-reveal-s2-sol" class="calm-sub-btn ${s2HintOpen ? "" : "is-locked-sol"}" style="display:${s2SolOpen ? "none" : "block"};" ${s2HintOpen ? "" : "disabled"}>
              ${s2HintOpen ? t("hintStep2SolBtn") : t("hintStep2SolLockedBtn")}
            </button>
            <p id="hint-text-s2-sol" class="hint-revealed-text" style="display:${s2SolOpen ? "block" : "none"};">${hintsList[3] || hintsList[1] || hintsList[0] || ""}</p>
          </div>
        </div>
      </div>
      <div class="calm-menu-footer">
        <div class="calm-lang-links">
          <button type="button" class="calm-text-link ${curLang === "da" ? "current" : ""}" data-menu-lang="da">Dansk</button>
          <span>/</span>
          <button type="button" class="calm-text-link ${curLang === "en" ? "current" : ""}" data-menu-lang="en">English</button>
        </div>
        <button type="button" id="btn-reset-game" class="calm-reset-link">${t("resetGameBtn")}</button>
      </div>
    </div>
  </div>`;

  // Live Clock Ticker & Red Penalty Flash Handler
  const clockPill = container.querySelector("#live-mission-clock");
  const clockDigits = container.querySelector("#live-clock-digits");
  const clockDelta = container.querySelector("#live-clock-delta");

  const updateClockDom = () => {
    if (clockDigits) {
      clockDigits.textContent = formatClockMmSs(getLiveTotalElapsedMs());
    }
  };

  const applyFlashOnClock = (secAdded) => {
    updateClockDom();
    if (!clockPill || !clockDelta) return;
    clockPill.classList.remove("penalty-flash");
    void clockPill.offsetWidth;
    clockPill.classList.add("penalty-flash");
    clockDelta.textContent = formatAddedTag(secAdded);

    if (window.__svovlkridtFlashTimeout) {
      clearTimeout(window.__svovlkridtFlashTimeout);
    }
    window.__svovlkridtFlashTimeout = setTimeout(() => {
      if (clockPill) clockPill.classList.remove("penalty-flash");
      if (clockDelta) clockDelta.textContent = "";
    }, 2400);
  };

  if (window.__svovlkridtClockInterval) {
    clearInterval(window.__svovlkridtClockInterval);
  }
  window.__svovlkridtClockInterval = setInterval(updateClockDom, 500);

  if (window.__svovlkridtPenaltyListener) {
    window.removeEventListener("svovlkridt:penalty", window.__svovlkridtPenaltyListener);
  }
  window.__svovlkridtPenaltyListener = (ev) => {
    const sec = ev && ev.detail && ev.detail.seconds ? ev.detail.seconds : 60;
    applyFlashOnClock(sec);
    refreshHintSummary();
  };
  window.addEventListener("svovlkridt:penalty", window.__svovlkridtPenaltyListener);

  if (window.__svovlkridtPenaltyFlash && window.__svovlkridtPenaltyFlash.until > Date.now()) {
    applyFlashOnClock(window.__svovlkridtPenaltyFlash.seconds || 60);
  }

  const refreshHintSummary = () => {
    const sumEl = container.querySelector("#hints-usage-summary");
    if (!sumEl) return;
    const wg = getWrongGuesses();
    const hu = getHintsUsed();
    const su = getSolutionsUsed();
    const penMin = Math.floor(getPenaltySeconds() / 60);
    const penRem = getPenaltySeconds() % 60;
    const penStr = `+${penMin}:${String(penRem).padStart(2, "0")}`;
    sumEl.innerHTML = curLang === "da"
      ? `Fejlgæt: <strong>${wg}</strong> (+1:00/stk) • Hints: <strong>${hu}</strong> • Løsninger: <strong>${su}</strong><br>Samlet tillægstid: <strong>${penStr}</strong>`
      : `Wrong guesses: <strong>${wg}</strong> (+1:00 ea) • Hints: <strong>${hu}</strong> • Solutions: <strong>${su}</strong><br>Total added time: <strong>${penStr}</strong>`;
  };
  refreshHintSummary();

  const modal = container.querySelector("#role-modal-overlay");
  container.querySelector("#avatar-badge-btn").addEventListener("click", () => {
    refreshHintSummary();
    modal.style.display = "flex";
  });
  container.querySelector("#close-modal-btn").addEventListener("click", () => { modal.style.display = "none"; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

  const toggleHintsBtn = container.querySelector("#btn-toggle-hints-drawer");
  const hintsDrawer = container.querySelector("#menu-hints-drawer");
  if (toggleHintsBtn && hintsDrawer) {
    toggleHintsBtn.addEventListener("click", () => {
      refreshHintSummary();
      hintsDrawer.style.display = hintsDrawer.style.display === "block" ? "none" : "block";
    });
  }

  // Stage 1 Hint (+2:00) -> Unlocks Stage 1 Solution (+3:00 extra)
  const s1HintBtn = container.querySelector("#btn-reveal-s1-hint");
  const s1HintTxt = container.querySelector("#hint-text-s1-hint");
  const s1SolBtn = container.querySelector("#btn-reveal-s1-sol");
  const s1SolTxt = container.querySelector("#hint-text-s1-sol");

  if (s1HintBtn && s1HintTxt) {
    s1HintBtn.addEventListener("click", () => {
      if (!isHintKeyOpen(s1HintKey)) {
        markHintKeyOpen(s1HintKey);
        recordHintUsed(120);
        showNotice(curLang === "da" ? "Trin 1 hint åbnet (+2:00 lagt til tiden)." : "Stage 1 hint opened (+2:00 added).");
      }
      s1HintTxt.style.display = "block";
      s1HintBtn.style.display = "none";
      if (s1SolBtn && !isHintKeyOpen(s1SolKey)) {
        s1SolBtn.disabled = false;
        s1SolBtn.classList.remove("is-locked-sol");
        s1SolBtn.textContent = t("hintStep1SolBtn");
      }
      refreshHintSummary();
    });
  }

  if (s1SolBtn && s1SolTxt) {
    s1SolBtn.addEventListener("click", () => {
      if (!isHintKeyOpen(s1HintKey)) return;
      if (!isHintKeyOpen(s1SolKey)) {
        markHintKeyOpen(s1SolKey);
        recordSolutionUsed(180);
        showNotice(curLang === "da" ? "Trin 1 løsning åbnet (+3:00 ekstra lagt til tiden)." : "Stage 1 solution opened (+3:00 extra added).");
      }
      s1SolTxt.style.display = "block";
      s1SolBtn.style.display = "none";
      refreshHintSummary();
    });
  }

  // Stage 2 Hint (+2:00) -> Unlocks Stage 2 Solution (+3:00 extra)
  const s2HintBtn = container.querySelector("#btn-reveal-s2-hint");
  const s2HintTxt = container.querySelector("#hint-text-s2-hint");
  const s2SolBtn = container.querySelector("#btn-reveal-s2-sol");
  const s2SolTxt = container.querySelector("#hint-text-s2-sol");

  if (s2HintBtn && s2HintTxt) {
    s2HintBtn.addEventListener("click", () => {
      if (!isHintKeyOpen(s2HintKey)) {
        markHintKeyOpen(s2HintKey);
        recordHintUsed(120);
        showNotice(curLang === "da" ? "Trin 2 hint åbnet (+2:00 lagt til tiden)." : "Stage 2 hint opened (+2:00 added).");
      }
      s2HintTxt.style.display = "block";
      s2HintBtn.style.display = "none";
      if (s2SolBtn && !isHintKeyOpen(s2SolKey)) {
        s2SolBtn.disabled = false;
        s2SolBtn.classList.remove("is-locked-sol");
        s2SolBtn.textContent = t("hintStep2SolBtn");
      }
      refreshHintSummary();
    });
  }

  if (s2SolBtn && s2SolTxt) {
    s2SolBtn.addEventListener("click", () => {
      if (!isHintKeyOpen(s2HintKey)) return;
      if (!isHintKeyOpen(s2SolKey)) {
        markHintKeyOpen(s2SolKey);
        recordSolutionUsed(180);
        showNotice(curLang === "da" ? "Trin 2 løsning åbnet (+3:00 ekstra lagt til tiden)." : "Stage 2 solution opened (+3:00 extra added).");
      }
      s2SolTxt.style.display = "block";
      s2SolBtn.style.display = "none";
      refreshHintSummary();
    });
  }

  container.querySelectorAll(".calm-role-row").forEach((row) => {
    row.addEventListener("click", () => {
      const tid = row.getAttribute("data-track-id");
      if (tid !== role) {
        const nc = characters[tid];
        updateState({ role: nc.id, team: nc.team });
      } else {
        modal.style.display = "none";
      }
    });
  });

  container.querySelectorAll("[data-menu-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.getAttribute("data-menu-lang")));
  });

  container.querySelector("#btn-reset-game").addEventListener("click", () => {
    modal.style.display = "none";
    resetGameStorage(0);
  });

  const mount = container.querySelector("#mission-content-mount");
  const nextBar = container.querySelector("#next-action-bar");
  const nextBtn = container.querySelector("#next-mission-btn");

  const onMissionComplete = () => {
    nextBar.style.display = "flex";
    nextBtn.onclick = () => {
      if (chapter === 7) {
        showNotice(t("victoryToast"), "success");
        resetGameStorage(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
        updateState({ chapter: chapter + 1 });
      }
    };
  };

  if (missionViews[chapter]) missionViews[chapter](mount, char, mission, onMissionComplete);
}
