import { updateState } from "../app.js";
import { t } from "../i18n.js";
import { renderQrSvg } from "../qr.js";

export function showPoster(container) {
  const baseUrl = window.location.origin + window.location.pathname;
  const joinUrl = `${baseUrl}${baseUrl.endsWith("/") || baseUrl.endsWith(".html") ? "" : "/"}?start=1`;
  const qrSvg = renderQrSvg(joinUrl);

  container.innerHTML = `<div class="scene-container poster-showcase fade-in">
    <div class="hero-bleed-wrap poster-bleed">
      <img src="./images/mission-7-liberation.jpg" alt="Befrielsen ved Den Jyske Idrætsskole" class="hero-bleed-img">
      <div class="poster-hero-fade"></div>
      <div class="poster-title-overlay">
        <span class="poster-eyebrow">VEJLE • TIRSBAEK • DEN JYSKE IDRÆTSSKOLE • 1943–1945</span>
        <h1>${t("appTitle")}</h1>
      </div>
    </div>
    <p class="poster-lead">${t("posterTagline")}</p>
    <div class="poster-invite-card">
      <div class="poster-qr-badge">${qrSvg}</div>
      <div class="poster-invite-copy">
        <p class="poster-scan-instrux">${t("posterScanText")}</p>
        <button type="button" id="btn-enter-intro" class="btn btn-primary poster-cta-btn">${t("posterStartBtn")}</button>
      </div>
    </div>
  </div>`;

  container.querySelector("#btn-enter-intro").addEventListener("click", () => updateState({ chapter: 0 }));
}
