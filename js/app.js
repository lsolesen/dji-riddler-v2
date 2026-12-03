import { showPoster } from "./views/poster.js";
import { showIntro } from "./views/intro.js";
import { showRoleChooser } from "./views/roles.js";
import { showMission } from "./views/game.js";
import { clearAllTimerStorage } from "./game-timer.js";
import "./dev-bar.js";

window.addEventListener("error", (event) => {
  const app = document.getElementById("app");
  if (app && !app.innerHTML.trim()) {
    app.innerHTML = `<div style="padding:20px;font-family:monospace;color:#8a241c;background:#efebd8;">
      <h3>Fejl ved indlæsning</h3>
      <p>${event.message || "Ukendt fejl"}</p>
      <small>${event.filename || ""}:${event.lineno || ""}</small>
    </div>`;
  }
});

const defaultState = {
  chapter: -1,
  role: null,
  team: null,
  lang: "da"
};

export let gameState = { ...defaultState, ...JSON.parse(localStorage.getItem("svovlkridt_game_state") || "{}") };

const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("start") === "1") {
  if (gameState.chapter === -1) {
    gameState.chapter = 0;
    localStorage.setItem("svovlkridt_game_state", JSON.stringify(gameState));
  }
  const cleanUrl = window.location.origin + window.location.pathname;
  window.history.replaceState({}, "", cleanUrl);
}

export function updateState(newState) {
  gameState = { ...gameState, ...newState };
  localStorage.setItem("svovlkridt_game_state", JSON.stringify(gameState));
  document.documentElement.lang = gameState.lang || "da";
  render();
}

export function setLanguage(lang) {
  if (lang === "da" || lang === "en") {
    updateState({ lang });
  }
}

export function resetGameStorage(targetChapter = 0) {
  const currentLang = gameState.lang || "da";
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("svovlkridt_m")) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  clearAllTimerStorage();
  updateState({ ...defaultState, chapter: targetChapter, lang: currentLang });
}

export const resetGame = resetGameStorage;

export function render() {
  const app = document.getElementById("app");
  if (!app) return;
  document.documentElement.lang = gameState.lang || "da";

  if (gameState.chapter === -1) {
    showPoster(app);
    return;
  }
  if (gameState.chapter === 0) {
    showIntro(app);
    return;
  }
  if (!gameState.role) {
    showRoleChooser(app);
    return;
  }
  if (gameState.chapter >= 1 && gameState.chapter <= 7) {
    showMission(app, gameState.chapter, gameState.role);
    return;
  }
  resetGameStorage(0);
}

export function showNotice(message, type = "error") {
  const existing = document.getElementById("game-notice-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "game-notice-toast";
  toast.className = `game-notice-toast ${type} fade-in`;
  toast.innerHTML = `<span class="notice-text">${message}</span><button type="button" class="notice-close" aria-label="Close">&times;</button>`;
  document.body.appendChild(toast);

  const closeFn = () => toast.remove();
  toast.querySelector(".notice-close").addEventListener("click", closeFn);
  setTimeout(() => { if (toast.parentNode) closeFn(); }, 5000);
}

export function renderLangSwitcher() {
  const current = gameState.lang || "da";
  return `<div class="lang-switcher" role="group" aria-label="Language">
    <button type="button" class="lang-btn ${current === "da" ? "active" : ""}" data-lang-switch="da">DA</button>
    <button type="button" class="lang-btn ${current === "en" ? "active" : ""}" data-lang-switch="en">EN</button>
  </div>`;
}

export function bindLangSwitcher(container) {
  container.querySelectorAll("[data-lang-switch]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setLanguage(btn.getAttribute("data-lang-switch"));
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  render();
});
