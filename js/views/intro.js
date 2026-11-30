import { updateState, resetGame, gameState, renderLangSwitcher, bindLangSwitcher } from "../app.js";
import { missions } from "../data/index.js";
import { t, pick } from "../i18n.js";

export function showIntro(container) {
  const introData = missions[0];
  const hasSavedProgress = gameState.role && gameState.chapter >= 1 && gameState.chapter <= 7;

  container.innerHTML = `<div class="scene-container fade-in">
    <div class="hero-bleed-wrap poster-bleed">
      <img src="./images/lofting-siegumfeldt-chooser.jpg" alt="Ebbe Løfting og Erik Hoff Siegumfeldt" class="hero-bleed-img">
      <div class="hero-top-gradient"></div>
      <div class="hero-overlay-bar">
        <button type="button" id="btn-open-poster" class="overlay-glass-pill">${t("showPosterLink")}</button>
        <div class="overlay-lang-wrap">${renderLangSwitcher()}</div>
      </div>
      <div class="poster-hero-fade"></div>
      <div class="poster-title-overlay">
        <span class="poster-eyebrow">${t("appSubtitle")}</span>
        <h1>${t("appTitle")}</h1>
      </div>
    </div>
    <section class="briefing-box compact-briefing">
      <h2>${pick(introData.title)}</h2>
      <p>${pick(introData.desc)}</p>
      <p class="historical-credit">${pick(introData.subdesc)}</p>
      <div class="secret-box" style="margin-top:10px;"><strong>${t("coopRuleTitle")}</strong> ${t("coopRuleText")}</div>
    </section>
    <div class="action-bar intro-actions">
      ${hasSavedProgress ? `<button type="button" id="btn-continue-game" class="btn btn-primary btn-large">${t("continueBtn")}</button>` : ""}
      <button type="button" id="btn-start-game" class="btn ${hasSavedProgress ? "btn-muted" : "btn-primary"} btn-large">${t("startBtn")}</button>
    </div>
  </div>`;

  bindLangSwitcher(container);
  container.querySelector("#btn-open-poster").addEventListener("click", () => updateState({ chapter: -1 }));
  const contBtn = container.querySelector("#btn-continue-game");
  if (contBtn) contBtn.addEventListener("click", () => updateState({ chapter: gameState.chapter }));
  container.querySelector("#btn-start-game").addEventListener("click", () => resetGame(1));
}
