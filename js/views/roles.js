import { updateState, renderLangSwitcher, bindLangSwitcher } from "../app.js";
import { characters } from "../data/characters.js";
import { t, pick, getLang } from "../i18n.js";

export function showRoleChooser(container) {
  const lang = getLang();
  const prompt = lang === "da"
    ? "Aftal roller på hver sin telefon. Tryk direkte på illustrationen eller vælg nedenfor:"
    : "Agree on roles across two phones. Tap the illustration or select below:";

  container.innerHTML = `<div class="scene-container fade-in">
    <div class="hero-bleed-wrap interactive-role-bleed">
      <img src="./images/lofting-siegumfeldt-chooser.jpg" alt="Ebbe Løfting & Erik Hoff Siegumfeldt" class="hero-bleed-img">
      <div class="hero-top-gradient"></div>
      <div class="hero-overlay-bar">
        <button type="button" id="back-btn" class="overlay-glass-pill">${t("backToStart")}</button>
        <div class="overlay-lang-wrap">${renderLangSwitcher()}</div>
      </div>
      <div class="role-split-hotspots">
        <button type="button" class="portrait-half-hotspot left-half" data-choose-role="lofting">
          <span class="hotspot-name-pill skole-pill">Ebbe Løfting</span>
        </button>
        <button type="button" class="portrait-half-hotspot right-half" data-choose-role="siegumfeldt">
          <span class="hotspot-name-pill modstand-pill">Erik Siegumfeldt</span>
        </button>
      </div>
    </div>
    <header class="clean-page-title">
      <h2>${t("choosePerspective")}</h2>
      <p>${prompt}</p>
    </header>
    <div class="clean-roles-grid">
      <div class="clean-role-card skole-track" data-choose-role="lofting">
        <div class="clean-role-head">
          <h3>${characters.lofting.name}</h3>
          <span class="clean-role-sub">${pick(characters.lofting.title)}</span>
        </div>
        <p class="clean-role-text">${pick(characters.lofting.description)}</p>
        <button type="button" class="btn btn-primary btn-choose-track" data-choose-role="lofting">${t("playAsLofting")}</button>
      </div>
      <div class="clean-role-card modstand-track" data-choose-role="siegumfeldt">
        <div class="clean-role-head">
          <h3>${characters.siegumfeldt.name}</h3>
          <span class="clean-role-sub">${pick(characters.siegumfeldt.title)}</span>
        </div>
        <p class="clean-role-text">${pick(characters.siegumfeldt.description)}</p>
        <button type="button" class="btn btn-primary btn-choose-track" data-choose-role="siegumfeldt">${t("playAsSiegumfeldt")}</button>
      </div>
    </div>
  </div>`;

  bindLangSwitcher(container);

  const choose = (id) => {
    const ch = characters[id];
    if (ch) updateState({ role: ch.id, team: ch.team, chapter: 1 });
  };

  container.querySelectorAll("[data-choose-role]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      choose(el.getAttribute("data-choose-role"));
    });
  });

  container.querySelector("#back-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    updateState({ chapter: 0, role: null, team: null });
  });
}
