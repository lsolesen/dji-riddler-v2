const TIMER_START_KEY = "svovlkridt_campaign_start_ms";
const TIMER_END_KEY = "svovlkridt_campaign_end_ms";
const PENALTY_SEC_KEY = "svovlkridt_penalty_seconds";
const WRONG_GUESSES_KEY = "svovlkridt_wrong_guesses";
const HINTS_USED_KEY = "svovlkridt_hints_used";
const SOLUTIONS_USED_KEY = "svovlkridt_solutions_used";
const HINTS_OPEN_MAP_KEY = "svovlkridt_hints_open_map";

export function clearAllTimerStorage() {
  localStorage.removeItem(TIMER_START_KEY);
  localStorage.removeItem(TIMER_END_KEY);
  localStorage.removeItem(PENALTY_SEC_KEY);
  localStorage.removeItem(WRONG_GUESSES_KEY);
  localStorage.removeItem(HINTS_USED_KEY);
  localStorage.removeItem(SOLUTIONS_USED_KEY);
  localStorage.removeItem(HINTS_OPEN_MAP_KEY);
}

export function startCampaignClockNow() {
  clearAllTimerStorage();
  const now = Date.now();
  localStorage.setItem(TIMER_START_KEY, String(now));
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

export function getPenaltySeconds() {
  const val = Number(localStorage.getItem(PENALTY_SEC_KEY) || "0");
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function getWrongGuesses() {
  const val = Number(localStorage.getItem(WRONG_GUESSES_KEY) || "0");
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function getHintsUsed() {
  const val = Number(localStorage.getItem(HINTS_USED_KEY) || "0");
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function getSolutionsUsed() {
  const val = Number(localStorage.getItem(SOLUTIONS_USED_KEY) || "0");
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function isHintKeyOpen(key) {
  try {
    const map = JSON.parse(localStorage.getItem(HINTS_OPEN_MAP_KEY) || "{}");
    return Boolean(map && map[key]);
  } catch {
    return false;
  }
}

export function markHintKeyOpen(key) {
  try {
    const map = JSON.parse(localStorage.getItem(HINTS_OPEN_MAP_KEY) || "{}");
    map[key] = true;
    localStorage.setItem(HINTS_OPEN_MAP_KEY, JSON.stringify(map));
  } catch {}
}

function emitPenaltyFlash(secondsAdded, kind) {
  if (typeof window === "undefined") return;
  const sec = Math.floor(secondsAdded);
  window.__svovlkridtPenaltyFlash = {
    until: Date.now() + 2400,
    seconds: sec,
    kind
  };
  try {
    window.dispatchEvent(new CustomEvent("svovlkridt:penalty", {
      detail: { seconds: sec, kind }
    }));
  } catch {}
}

export function addPenaltySeconds(seconds = 60, kind = "wrong") {
  const add = Number(seconds);
  if (!Number.isFinite(add) || add <= 0) return getPenaltySeconds();
  const sec = Math.floor(add);
  const next = getPenaltySeconds() + sec;
  localStorage.setItem(PENALTY_SEC_KEY, String(next));
  if (kind === "wrong") {
    localStorage.setItem(WRONG_GUESSES_KEY, String(getWrongGuesses() + 1));
  }
  emitPenaltyFlash(sec, kind);
  return next;
}

export function recordHintUsed(penaltySeconds = 120) {
  const nextHints = getHintsUsed() + 1;
  localStorage.setItem(HINTS_USED_KEY, String(nextHints));
  if (penaltySeconds > 0) {
    addPenaltySeconds(penaltySeconds, "hint");
  }
  return nextHints;
}

export function recordSolutionUsed(penaltySeconds = 180) {
  const nextSols = getSolutionsUsed() + 1;
  localStorage.setItem(SOLUTIONS_USED_KEY, String(nextSols));
  if (penaltySeconds > 0) {
    addPenaltySeconds(penaltySeconds, "solution");
  }
  return nextSols;
}

export function getPurePlayElapsedMs() {
  const start = ensureCampaignStartTime();
  const savedEnd = Number(localStorage.getItem(TIMER_END_KEY));
  const end = savedEnd && !Number.isNaN(savedEnd) && savedEnd >= start ? savedEnd : Date.now();
  return Math.max(1000, end - start);
}

export function getLiveTotalElapsedMs() {
  return getPurePlayElapsedMs() + getPenaltySeconds() * 1000;
}

export function markCampaignFinished() {
  const start = ensureCampaignStartTime();
  let end = Number(localStorage.getItem(TIMER_END_KEY));
  if (!end || Number.isNaN(end) || end < start) {
    end = Date.now();
    localStorage.setItem(TIMER_END_KEY, String(end));
  }
  const rawElapsed = Math.max(1000, end - start);
  return rawElapsed + getPenaltySeconds() * 1000;
}

export function formatClockMmSs(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return hrs > 0
    ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
    : `${pad(mins)}:${pad(secs)}`;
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
  let keepLang = "da";
  try {
    const st = JSON.parse(localStorage.getItem("svovlkridt_game_state") || "{}");
    if (st.lang === "en") keepLang = "en";
  } catch {}
  localStorage.clear();
  localStorage.setItem("svovlkridt_game_state", JSON.stringify({
    chapter: 0,
    role: null,
    team: null,
    lang: keepLang
  }));
  window.location.hash = "";
  window.location.reload();
}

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

    if (t.closest(".calm-reset-link")) {
      clearAllTimerStorage();
      return;
    }

    if (t.closest(".asymmetric-playfield") || t.closest(".victory-fullpage-view")) {
      return;
    }

    const posterOrIntroBtn = t.closest(".poster-invite-card button, .poster-invite-card .btn, .intro-actions button, .intro-actions .btn");
    if (posterOrIntroBtn) {
      if (!hasRealPuzzleProgress()) {
        startCampaignClockNow();
      } else {
        ensureCampaignStartTime();
      }
      return;
    }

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
