import { updateState, renderLangSwitcher, bindLangSwitcher } from "../app.js";
import { t } from "../i18n.js";
import { renderQrSvg } from "../qr.js";

export function showPoster(container) {
  const baseUrl = window.location.origin + window.location.pathname;
  const joinUrl = `${baseUrl}${baseUrl.endsWith("/") || baseUrl.endsWith(".html") ? "" : "/"}?start=1`;
  const qrSvg = renderQrSvg(joinUrl);

  container.innerHTML = `<div class="scene-container poster-showcase fade-in">
    <div class="hero-bleed-wrap poster-bleed">
      <img src="./images/mission-7-liberation.jpg" alt="Befrielsen ved Den Jyske Idrætsskole" class="hero-bleed-img">
      <div class="hero-top-gradient"></div>
      <div class="hero-overlay-bar">
        <button type="button" id="btn-top-start" class="overlay-glass-pill">${t("posterTopStartBtn")}</button>
        <div class="overlay-lang-wrap">${renderLangSwitcher()}</div>
      </div>
      <div class="poster-hero-fade"></div>
      <div class="poster-title-overlay">
        <span class="poster-eyebrow">${t("heroEyebrow")}</span>
        <h1>${t("appTitle")}</h1>
      </div>
    </div>
    <div class="poster-intro-block">
      <p class="poster-lead"><strong>${t("posterTagline")}</strong></p>
      <p class="poster-about-text">${t("posterAboutText")}</p>
    </div>
    <div class="poster-invite-card">
      <div class="poster-qr-badge">${qrSvg}</div>
      <div class="poster-invite-copy">
        <p class="poster-scan-instrux">${t("posterScanText")}</p>
        <button type="button" id="btn-enter-intro" class="btn btn-primary poster-cta-btn">${t("posterStartBtn")}</button>
      </div>
    </div>
  </div>`;

  bindLangSwitcher(container);
  const goIntro = () => updateState({ chapter: 0 });
  container.querySelector("#btn-top-start").addEventListener("click", goIntro);
  container.querySelector("#btn-enter-intro").addEventListener("click", goIntro);
}
