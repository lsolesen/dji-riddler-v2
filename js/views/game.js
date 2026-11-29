import { updateState, resetGameStorage, showNotice, setLanguage, gameState } from "../app.js";
import { characters, missions } from "../data/index.js";
import { t, pick } from "../i18n.js";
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

export function showMission(container, chapter, role) {
  const char = characters[role] || characters.lofting;
  const mission = missions[chapter];
  const hintsList = pick(mission.hints) || [];
  const curLang = gameState.lang || "da";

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
        <span class="overlay-mission-pill">${chapter} / 7</span>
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
          <div class="hint-item">
            <button type="button" id="btn-reveal-hint-1" class="calm-sub-btn">${t("hintStep1Btn")}</button>
            <p id="hint-text-1" class="hint-revealed-text" style="display:none;">${hintsList[0] || ""}</p>
          </div>
          ${hintsList[1] ? `<div class="hint-item" style="margin-top:8px;">
            <button type="button" id="btn-reveal-hint-2" class="calm-sub-btn">${t("hintStep2Btn")}</button>
            <p id="hint-text-2" class="hint-revealed-text" style="display:none;">${hintsList[1]}</p>
          </div>` : ""}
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

  const modal = container.querySelector("#role-modal-overlay");
  container.querySelector("#avatar-badge-btn").addEventListener("click", () => { modal.style.display = "flex"; });
  container.querySelector("#close-modal-btn").addEventListener("click", () => { modal.style.display = "none"; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

  const toggleHintsBtn = container.querySelector("#btn-toggle-hints-drawer");
  const hintsDrawer = container.querySelector("#menu-hints-drawer");
  if (toggleHintsBtn && hintsDrawer) {
    toggleHintsBtn.addEventListener("click", () => {
      hintsDrawer.style.display = hintsDrawer.style.display === "block" ? "none" : "block";
    });
  }
  const h1Btn = container.querySelector("#btn-reveal-hint-1");
  const h1Txt = container.querySelector("#hint-text-1");
  if (h1Btn && h1Txt) h1Btn.addEventListener("click", () => { h1Txt.style.display = "block"; h1Btn.style.display = "none"; });
  const h2Btn = container.querySelector("#btn-reveal-hint-2");
  const h2Txt = container.querySelector("#hint-text-2");
  if (h2Btn && h2Txt) h2Btn.addEventListener("click", () => { h2Txt.style.display = "block"; h2Btn.style.display = "none"; });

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
