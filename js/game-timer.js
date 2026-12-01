const TIMER_START_KEY = "svovlkridt_campaign_start_ms";
const TIMER_END_KEY = "svovlkridt_campaign_end_ms";

export function startCampaignClockNow() {
  const now = Date.now();
  localStorage.setItem(TIMER_START_KEY, String(now));
  localStorage.removeItem(TIMER_END_KEY);
  return now;
}

export function ensureCampaignStartTime() {
  let start = Number(localStorage.getItem(TIMER_START_KEY));
  if (!start || Number.isNaN(start) || start <= 0) {
    start = Date.now();
    localStorage.setItem(TIMER_START_KEY, String(start));
  }
  return start;
}

export function markCampaignFinished() {
  const start = ensureCampaignStartTime();
  let end = Number(localStorage.getItem(TIMER_END_KEY));
  if (!end || Number.isNaN(end) || end < start) {
    end = Date.now();
    localStorage.setItem(TIMER_END_KEY, String(end));
  }
  return Math.max(1000, end - start);
}

export function formatDurationMs(ms) {
  const totalSec = Math.max(1, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function restartFullCampaign() {
  const keepLang = localStorage.getItem("svovlkridt_lang");
  localStorage.clear();
  if (keepLang) {
    localStorage.setItem("svovlkridt_lang", keepLang);
  }
  window.location.hash = "";
  window.location.reload();
}

// Checks ONLY actual puzzle progress keys (svovlkridt_m1..m7), NOT app navigation keys!
function hasRealPuzzleProgress() {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i) || "";
    if (/^svovlkridt_m[1-7]_/.test(k)) {
      return true;
    }
  }
  return false;
}

if (typeof document !== "undefined" && !window.__svovlkridtTimerBound) {
  window.__svovlkridtTimerBound = true;
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;

    // 1. Top-left menu reset button clears timer keys too
    if (t.closest(".calm-reset-link")) {
      localStorage.removeItem(TIMER_START_KEY);
      localStorage.removeItem(TIMER_END_KEY);
      return;
    }

    // 2. Never touch the clock when clicking inside an active mission playfield!
    if (t.closest(".asymmetric-playfield") || t.closest(".victory-fullpage-view")) {
      return;
    }

    // 3. Clicking the Start button on the Poster screen or Intro screen starts the clock!
    const posterOrIntroBtn = t.closest(".poster-invite-card button, .poster-invite-card .btn, .intro-actions button, .intro-actions .btn");
    if (posterOrIntroBtn) {
      if (!hasRealPuzzleProgress()) {
        startCampaignClockNow();
      } else {
        ensureCampaignStartTime();
      }
      return;
    }

    // 4. Choosing a character role on the Role screen also ensures the clock is started if not yet running
    const rolePick = t.closest(".clean-role-card, .portrait-half-hotspot");
    if (rolePick) {
      if (!hasRealPuzzleProgress() && !localStorage.getItem(TIMER_START_KEY)) {
        startCampaignClockNow();
      } else {
        ensureCampaignStartTime();
      }
    }
  }, true);
}
