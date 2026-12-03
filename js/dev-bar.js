import { gameState, updateState, resetGameStorage, render, showNotice } from "./app.js";
import { characters, missions } from "./data/index.js";
import { pick, getLang } from "./i18n.js";
import { deriveStageCode, splitStageCode } from "./stage-gate.js";
import { stopLiberationAudio } from "./views/missions/mission-7.js";

const DEV_SESSION_KEY = "svovlkridt_dev_mode";
const DEV_MINIMIZED_KEY = "svovlkridt_dev_min";

// Capture ?dev=1 or ?dev=0 immediately at module evaluation (before any URL cleanup)
(function detectDevParam() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("dev") === "1") {
      sessionStorage.setItem(DEV_SESSION_KEY, "1");
    } else if (params.get("dev") === "0") {
      sessionStorage.removeItem(DEV_SESSION_KEY);
    }
  } catch {}
})();

const STAGE_SALTS = {
  1: "FITTING",
  2: "SANDFILTER",
  3: "CULVERT40M",
  4: "HATTING_DARK",
  5: "MAILTRAIN",
  6: "OERUM_COVER",
  7: "DANNEBROG45"
};

const DEFAULT_STORAGE_KEYS = {
  1: (role) => `svovlkridt_m1_v41_${role}`,
  2: (role) => `svovlkridt_m2_v36_${role}`,
  3: (role) => `svovlkridt_m3_v36_${role}`,
  4: (role) => `svovlkridt_m4_v28_${role}`,
  5: (role) => `svovlkridt_m5_v29_${role}`,
  6: (role) => `svovlkridt_m6_v30_${role}`,
  7: (role) => `svovlkridt_m7_v32_${role}`
};

function findMissionStorageKeys(chapter, role) {
  const keys = new Set([DEFAULT_STORAGE_KEYS[chapter](role)]);
  const prefix = `svovlkridt_m${chapter}_`;
  const suffix = `_${role}`;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i) || "";
    if (k.startsWith(prefix) && k.endsWith(suffix)) {
      keys.add(k);
    }
  }
  return Array.from(keys);
}

const MISSION_BASE_STATE = {
  1: {
    hopperIds: [],
    selectedSackId: null,
    pickedTracks: [],
    myS1Solved: false,
    stage2Unlocked: false,
    dfPost: "A",
    loopAngleA: 25,
    loopAngleB: 65,
    bearingA: 55,
    bearingB: 90,
    gridInput: "",
    myS2Solved: false
  },
  2: {
    timeIdx: 0,
    siegTime: "17:30",
    coverInput: "",
    valves: { LEFT: "DEG0", MID: "DEG0", RIGHT: "DEG60" },
    pitDrained: false,
    crateAssign: {},
    selectedCrateId: null,
    myS1Solved: false,
    stage2Unlocked: false,
    activeTool: "RED",
    redFrom: "B1",
    redTo: "L14",
    greenFrom: "P2",
    greenTo: "L14",
    blackBlock: "T3",
    signalSeq: [],
    lastFlash: "",
    journalInput: "",
    myS2Solved: false
  },
  3: {
    slots: {},
    selectedPartId: null,
    sledMeters: 0,
    maneuvers: [],
    myS1Solved: false,
    stage2Unlocked: false,
    spoolChoice: "A",
    fuseCm: 45,
    mouthChoice: "SOUTH",
    myS2Solved: false
  },
  4: {
    aliasInput: "",
    wallChoice: "SOUTH_GATE",
    trainKwInput: "",
    routeOrder: ["R_BREDAL", "R_HATTING", "R_KORNING"],
    myS1Solved: false,
    stage2Unlocked: false,
    blindSteps: [],
    arrivalCode: "",
    myS2Solved: false
  },
  5: {
    mailPick: "P2",
    troopPick: "P1",
    lanternPick: "WHITE1",
    safePassage: "",
    blockCodeInput: "",
    playingId: "",
    myS1Solved: false,
    stage2Unlocked: false,
    ohms: 3.5,
    capType: "ALU_YELLOW",
    insertedPins: [],
    termA: "RED",
    termB: "BLACK",
    myS2Solved: false
  },
  6: {
    folderAssign: {},
    selectedFolderId: null,
    routeNodes: [],
    myS1Solved: false,
    stage2Unlocked: false,
    loftSeries: "H",
    loftDisguise: "CAP_DARK",
    siegHat: "NONE",
    siegGlasses: "NONE",
    siegRole: "FORESTER",
    siegAlias: "",
    siegStamp: "",
    myS2Solved: false
  },
  7: {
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
  }
};

function cloneMissionBase(chapter) {
  const b = MISSION_BASE_STATE[chapter] || {};
  try {
    return JSON.parse(JSON.stringify(b));
  } catch {
    return { ...b };
  }
}

function readMissionState(chapter, role) {
  const fallback = cloneMissionBase(chapter);
  const keys = findMissionStorageKeys(chapter, role);
  for (const k of keys) {
    const raw = localStorage.getItem(k);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return { ...fallback, ...parsed };
        }
      } catch {}
    }
  }
  return fallback;
}

function writeMissionState(chapter, role, patch, replaceAll = false) {
  const base = replaceAll ? cloneMissionBase(chapter) : readMissionState(chapter, role);
  const next = { ...base, ...patch };
  const keys = findMissionStorageKeys(chapter, role);
  keys.forEach((k) => localStorage.setItem(k, JSON.stringify(next)));
  return next;
}

function getPrefillPatch(chapter, role, stageNum) {
  const isLoft = role === "lofting";
  const mData = missions[chapter];

  if (chapter === 1) {
    if (stageNum === 1) {
      return isLoft
        ? { hopperIds: [...mData.correctSacks], selectedSackId: null }
        : { pickedTracks: [...mData.correctTracks] };
    }
    const azA = (mData.radarStations && mData.radarStations.A && mData.radarStations.A.azimuth) || 48;
    const azB = (mData.radarStations && mData.radarStations.B && mData.radarStations.B.azimuth) || 102;
    return isLoft
      ? { bearingA: mData.targetBearings.a, bearingB: mData.targetBearings.b, gridInput: mData.targetGridSector }
      : { dfPost: "B", loopAngleA: azA, loopAngleB: azB, gridInput: mData.targetGridSector };
  }

  if (chapter === 2) {
    if (stageNum === 1) {
      if (isLoft) {
        const winIdx = Math.max(0, mData.schoolSchedule.findIndex((s) => s.time === mData.correctWindowTime));
        return { timeIdx: winIdx, coverInput: mData.correctCoverCrate };
      }
      const crateAssign = {};
      mData.crates.forEach((cr) => { crateAssign[cr.id] = cr.target; });
      return {
        valves: { ...mData.correctValves },
        pitDrained: true,
        crateAssign,
        selectedCrateId: null,
        siegTime: mData.correctWindowTime
      };
    }
    const sp = mData.switchboardSpec;
    return isLoft
      ? { redFrom: sp.redFrom, redTo: sp.redTo, greenFrom: sp.greenFrom, greenTo: sp.greenTo, blackBlock: sp.blackBlock }
      : { signalSeq: [...mData.expectedSignalSeq], lastFlash: "WHITE2", journalInput: sp.journalNo };
  }

  if (chapter === 3) {
    if (stageNum === 1) {
      if (isLoft) {
        const slots = {};
        mData.correctBottomUpOrder.forEach((pid, idx) => { slots[String(idx)] = pid; });
        return { slots, selectedPartId: null };
      }
      const cps = mData.culvertCheckpoints;
      return {
        maneuvers: [
          { action: cps[0].action, meter: cps[0].meter },
          { action: cps[1].action, meter: cps[1].meter }
        ],
        sledMeters: cps[2].meter
      };
    }
    return isLoft
      ? { spoolChoice: mData.correctSpool, mouthChoice: mData.correctMouth }
      : { fuseCm: mData.correctCm, mouthChoice: mData.correctMouth };
  }

  if (chapter === 4) {
    if (stageNum === 1) {
      return isLoft
        ? { aliasInput: mData.expectedAlias, wallChoice: mData.correctCacheWall }
        : { trainKwInput: mData.expectedTrainKeyword, routeOrder: [...mData.correctRouteOrder] };
    }
    const roadCode = mData.arrivalPasscode ? `${mData.arrivalPasscode}VEJ` : "ASSENDRUPVEJ";
    return isLoft
      ? { arrivalCode: roadCode }
      : { blindSteps: [...mData.blindPathDirections] };
  }

  if (chapter === 5) {
    if (stageNum === 1) {
      return isLoft
        ? {
            mailPick: mData.correctMailPassage,
            troopPick: mData.correctTroopPassage,
            lanternPick: mData.correctTroopLantern
          }
        : {
            safePassage: mData.correctMailPassage,
            blockCodeInput: mData.troopBlockCode,
            playingId: ""
          };
    }
    return isLoft
      ? { ohms: mData.targetTotalOhms, capType: mData.correctCapType }
      : {
          insertedPins: [...mData.correctPins],
          termA: mData.correctTerminals.A,
          termB: mData.correctTerminals.B
        };
  }

  if (chapter === 6) {
    if (stageNum === 1) {
      if (isLoft) {
        const folderAssign = {};
        mData.folders.forEach((f) => { folderAssign[f.id] = f.target; });
        return { folderAssign, selectedFolderId: null };
      }
      return { routeNodes: [...mData.correctEscapeRoute] };
    }
    const cc = mData.correctCover;
    const hatPrefix = cc.hat === "FELT_HAT" ? "FELT" : (cc.hat === "CAP" ? "CAP" : "BARE");
    const glSuffix = cc.glasses === "PLAIN_GLASS" ? "PLAIN" : (cc.glasses === "DARK_GLASS" ? "DARK" : "NONE");
    return isLoft
      ? { loftSeries: cc.series, loftDisguise: `${hatPrefix}_${glSuffix}` }
      : {
          siegHat: cc.hat,
          siegGlasses: cc.glasses,
          siegRole: cc.role,
          siegAlias: cc.alias,
          siegStamp: cc.stamp
        };
  }

  if (chapter === 7) {
    if (stageNum === 1) {
      if (isLoft) {
        const kw = (Array.isArray(mData.acceptedKeywords) && mData.acceptedKeywords[0]) || "IDRÆTSSKOLEN";
        return { loftCodeInput: kw, loftTimeChoice: mData.specialRallyTime };
      }
      const bIdx = Math.max(0, mData.waveBands.findIndex((b) => b.id === mData.targetBandId));
      return {
        bandIdx: bIdx,
        fineMhz: mData.targetFineOffset,
        probeResult: "IDLE",
        isPlayingAudio: false
      };
    }
    if (isLoft) {
      const nameplateMap = {};
      mData.comrades.forEach((c) => { nameplateMap[c.id] = c.id; });
      return { nameplateMap, selectedPlateId: null };
    }
    const lineupSlots = {};
    mData.correctLineupOrder.forEach((cid, idx) => { lineupSlots[String(idx)] = cid; });
    return { lineupSlots, selectedAvatarId: null };
  }

  return {};
}

function injectDevStyles() {
  if (document.getElementById("svovlkridt-dev-styles")) return;
  const st = document.createElement("style");
  st.id = "svovlkridt-dev-styles";
  st.textContent = `
    body.has-svovl-devbar {
      padding-bottom: 108px !important;
    }
    .svovl-dev-wrap {
      position: fixed;
      left: 50%;
      bottom: 10px;
      transform: translateX(-50%);
      z-index: 99990;
      width: min(96vw, 880px);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      pointer-events: none;
    }
    .svovl-dev-wrap.is-minimized {
      left: auto;
      right: 12px;
      transform: none;
      width: auto;
    }
    .svovl-dev-bar {
      pointer-events: auto;
      background: rgba(16, 20, 27, 0.96);
      border: 1.5px solid #d4af37;
      border-radius: 12px;
      padding: 8px 12px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.65);
      color: #e5e7eb;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 6px;
      backdrop-filter: blur(8px);
    }
    .svovl-dev-badge {
      color: #facc15;
      font-weight: 800;
      font-size: 0.78rem;
      letter-spacing: 0.06em;
      margin-right: 2px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      user-select: none;
    }
    .svovl-dev-sep {
      width: 1px;
      height: 20px;
      background: rgba(255, 255, 255, 0.16);
      margin: 0 2px;
    }
    .svovl-dev-btn {
      background: #1f2733;
      color: #cbd5e1;
      border: 1px solid #3b4659;
      border-radius: 6px;
      padding: 4px 9px;
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      line-height: 1.25;
      transition: all 0.12s ease;
      white-space: nowrap;
    }
    .svovl-dev-btn:hover {
      background: #2b3648;
      color: #ffffff;
      border-color: #64748b;
    }
    .svovl-dev-btn.active-chapter {
      background: #eab308;
      color: #111827;
      border-color: #fde047;
      font-weight: 800;
    }
    .svovl-dev-btn.finale-btn {
      border-color: #d97706;
      color: #fcd34d;
    }
    .svovl-dev-btn.finale-btn.active-chapter {
      background: #f59e0b;
      color: #111827;
      border-color: #fde68a;
    }
    .svovl-dev-btn.stage-active {
      background: #10b981;
      color: #052e16;
      border-color: #6ee7b7;
      font-weight: 800;
    }
    .svovl-dev-btn.role-active {
      background: #3b82f6;
      color: #ffffff;
      border-color: #93c5fd;
      font-weight: 800;
    }
    .svovl-dev-btn.fill-btn {
      background: #1e3a2f;
      color: #86efac;
      border-color: #22c55e;
    }
    .svovl-dev-btn.fill-btn:hover {
      background: #166534;
      color: #ffffff;
    }
    .svovl-dev-btn.solve-btn {
      background: #1e293b;
      color: #bae6fd;
      border-color: #38bdf8;
    }
    .svovl-dev-btn.hints-btn {
      background: #312514;
      color: #fde68a;
      border-color: #eab308;
    }
    .svovl-dev-btn.hints-btn.panel-open {
      background: #eab308;
      color: #111827;
    }
    .svovl-dev-btn.reset-btn {
      background: #451a1a;
      color: #fca5a5;
      border-color: #b91c1c;
    }
    .svovl-dev-btn.reset-btn:hover {
      background: #7f1d1d;
      color: #ffffff;
    }
    .svovl-dev-icon-btn {
      background: transparent;
      color: #94a3b8;
      border: none;
      padding: 3px 6px;
      font-size: 0.92rem;
      cursor: pointer;
      line-height: 1;
      border-radius: 4px;
    }
    .svovl-dev-icon-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
    .svovl-dev-drawer {
      pointer-events: auto;
      background: rgba(15, 19, 26, 0.98);
      border: 1.5px solid #d4af37;
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 8px;
      color: #f1f5f9;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.7);
      max-height: 56vh;
      overflow-y: auto;
      font-size: 0.78rem;
      line-height: 1.45;
    }
    .svovl-dev-drawer-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.3);
      padding-bottom: 7px;
      margin-bottom: 9px;
    }
    .svovl-dev-code-pill {
      background: #1e293b;
      border: 1px solid #facc15;
      color: #fde047;
      padding: 2px 8px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 0.74rem;
    }
    .svovl-dev-hint-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .svovl-dev-hint-card {
      background: #18202c;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 8px 10px;
    }
    .svovl-dev-hint-card strong {
      display: block;
      color: #fbbf24;
      margin-bottom: 3px;
      font-size: 0.73rem;
      text-transform: uppercase;
    }
    .svovl-submit-pulse {
      outline: 3px solid #4ade80 !important;
      outline-offset: 2px !important;
      transition: outline 0.2s ease;
    }
    @media (max-width: 640px) {
      .svovl-dev-hint-grid {
        grid-template-columns: 1fr;
      }
      .svovl-dev-bar {
        padding: 7px 8px;
        gap: 4px;
      }
      .svovl-dev-btn {
        padding: 4px 7px;
        font-size: 0.71rem;
      }
    }
  `;
  document.head.appendChild(st);
}

let hintsDrawerOpen = false;

function ensureRoleSelected() {
  if (!gameState.role) {
    const def = characters.lofting;
    updateState({ role: def.id, team: def.team });
    return "lofting";
  }
  return gameState.role;
}

function pulsePrimarySubmitButton() {
  requestAnimationFrame(() => {
    const app = document.getElementById("app");
    if (!app) return;
    const candidates = app.querySelectorAll(
      ".asymmetric-playfield .btn-primary, .stage-seal-box .btn-primary"
    );
    const target = candidates[candidates.length - 1];
    if (target) {
      target.classList.add("svovl-submit-pulse");
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setTimeout(() => target.classList.remove("svovl-submit-pulse"), 2400);
    }
  });
}

function handlePrefillCurrent() {
  const ch = gameState.chapter;
  if (ch < 1 || ch > 7) {
    showNotice("Vælg først en mission (M1–Finale) for at udfylde svar.", "success");
    return;
  }
  const role = ensureRoleSelected();
  const st = readMissionState(ch, role);

  // Case 1: Stage 1 is solved, waiting on the 4-digit Stage 2 gate code
  if (st.myS1Solved && !st.stage2Unlocked) {
    const fullCode = deriveStageCode(ch, STAGE_SALTS[ch]);
    const inp = document.getElementById(`stage2-code-input-${ch}`);
    if (inp) {
      inp.value = fullCode;
      inp.focus();
      pulsePrimarySubmitButton();
      showNotice(`Feltkode udfyldt (${fullCode}) – tryk på »ÅBN TRIN 2« for at teste.`, "success");
      return;
    }
  }

  // Case 2: Stage 1 active
  if (!st.myS1Solved) {
    const patch = getPrefillPatch(ch, role, 1);
    writeMissionState(ch, role, {
      ...patch,
      myS1Solved: false,
      stage2Unlocked: false,
      myS2Solved: false
    });
    render();
    pulsePrimarySubmitButton();
    const extraMsg = ch === 7 && role === "siegumfeldt"
      ? "9,65 MHz er indstillet – tryk »📻 Prøv frekvens« for at høre frihedsbudskabet!"
      : `Rette svar til M${ch} Trin 1 er sat ind – tryk på knappen for at se hvad der sker!`;
    showNotice(extraMsg, "success");
    return;
  }

  // Case 3: Stage 2 active (or re-testing Stage 2 if already solved)
  const patch = getPrefillPatch(ch, role, 2);
  writeMissionState(ch, role, {
    ...patch,
    myS1Solved: true,
    stage2Unlocked: true,
    myS2Solved: false,
    completionSent: false
  });
  render();
  pulsePrimarySubmitButton();
  showNotice(`Rette svar til M${ch} Trin 2 er sat ind – tryk på knappen for at teste overgangen!`, "success");
}

function handleInstantSolveStep() {
  const ch = gameState.chapter;
  if (ch < 1 || ch > 7) return;
  const role = ensureRoleSelected();
  const st = readMissionState(ch, role);

  if (!st.myS1Solved) {
    const patch = getPrefillPatch(ch, role, 1);
    writeMissionState(ch, role, { ...patch, myS1Solved: true });
    render();
    showNotice(`M${ch} Trin 1 markeret som løst (feltkode-kort vises nu).`, "success");
    return;
  }

  if (!st.stage2Unlocked) {
    writeMissionState(ch, role, { myS1Solved: true, stage2Unlocked: true });
    render();
    showNotice(`M${ch} Trin 2 låst op.`, "success");
    return;
  }

  const patch2 = getPrefillPatch(ch, role, 2);
  writeMissionState(ch, role, {
    ...patch2,
    myS1Solved: true,
    stage2Unlocked: true,
    myS2Solved: true,
    completionSent: false
  });
  render();
  showNotice(ch === 7 ? "Finale fuldført – viser Tillykkesiden!" : `M${ch} Trin 2 markeret som løst!`, "success");
}

function setStageMode(stageNum) {
  const ch = gameState.chapter;
  if (ch < 1 || ch > 7) return;
  stopLiberationAudio();
  const role = ensureRoleSelected();
  if (stageNum === 1) {
    writeMissionState(ch, role, {
      myS1Solved: false,
      stage2Unlocked: false,
      myS2Solved: false,
      completionSent: false
    });
  } else {
    const s1Patch = getPrefillPatch(ch, role, 1);
    writeMissionState(ch, role, {
      ...s1Patch,
      myS1Solved: true,
      stage2Unlocked: true,
      myS2Solved: false,
      completionSent: false
    });
  }
  render();
}

function renderDevBar() {
  if (sessionStorage.getItem(DEV_SESSION_KEY) !== "1") {
    document.body.classList.remove("has-svovl-devbar");
    const existing = document.getElementById("svovlkridt-dev-root");
    if (existing) existing.remove();
    return;
  }

  injectDevStyles();
  const minimized = sessionStorage.getItem(DEV_MINIMIZED_KEY) === "1";
  document.body.classList.toggle("has-svovl-devbar", !minimized);

  let root = document.getElementById("svovlkridt-dev-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "svovlkridt-dev-root";
    document.body.appendChild(root);
  }
  root.className = `svovl-dev-wrap ${minimized ? "is-minimized" : ""}`;

  if (minimized) {
    root.innerHTML = `
      <div class="svovl-dev-bar" style="padding:6px 10px;">
        <button type="button" class="svovl-dev-btn active-chapter" id="svovl-dev-expand" title="Åbn udviklerbar">🛠 DEV ▲</button>
      </div>
    `;
    root.querySelector("#svovl-dev-expand").addEventListener("click", () => {
      sessionStorage.removeItem(DEV_MINIMIZED_KEY);
      renderDevBar();
    });
    return;
  }

  const ch = gameState.chapter;
  const role = gameState.role || "lofting";
  const inMission = ch >= 1 && ch <= 7;
  const mState = inMission ? readMissionState(ch, role) : {};
  const isStage2Active = Boolean(inMission && mState.myS1Solved && mState.stage2Unlocked);
  const isStage1Active = Boolean(inMission && !isStage2Active);

  let drawerHtml = "";
  if (hintsDrawerOpen && inMission) {
    const mObj = missions[ch];
    const hArr = pick(mObj.hints) || [];
    const code = deriveStageCode(ch, STAGE_SALTS[ch]);
    const fragL = splitStageCode(code, "lofting");
    const fragS = splitStageCode(code, "siegumfeldt");
    drawerHtml = `
      <div class="svovl-dev-drawer">
        <div class="svovl-dev-drawer-head">
          <strong>${pick(mObj.title)}</strong>
          <span class="svovl-dev-code-pill">Feltkode Trin 2: ${code} (Løfting: ${fragL} • Siegumfeldt: ${fragS})</span>
        </div>
        <div class="svovl-dev-hint-grid">
          <div class="svovl-dev-hint-card">
            <strong>Trin 1 • Hint (uden tidsstraf)</strong>
            <div>${hArr[0] || "—"}</div>
          </div>
          <div class="svovl-dev-hint-card">
            <strong>Trin 1 • Løsning</strong>
            <div>${hArr[1] || hArr[0] || "—"}</div>
          </div>
          <div class="svovl-dev-hint-card">
            <strong>Trin 2 • Hint (uden tidsstraf)</strong>
            <div>${hArr[2] || "—"}</div>
          </div>
          <div class="svovl-dev-hint-card">
            <strong>Trin 2 • Løsning</strong>
            <div>${hArr[3] || hArr[1] || "—"}</div>
          </div>
        </div>
      </div>
    `;
  }

  root.innerHTML = `
    ${drawerHtml}
    <div class="svovl-dev-bar">
      <span class="svovl-dev-badge">🛠 DEV</span>
      <button type="button" class="svovl-dev-btn ${ch === -1 ? "active-chapter" : ""}" data-dev-chap="-1">Plakat</button>
      <button type="button" class="svovl-dev-btn ${ch === 0 ? "active-chapter" : ""}" data-dev-chap="0">Intro</button>
      ${[1, 2, 3, 4, 5, 6].map((m) => `
        <button type="button" class="svovl-dev-btn ${ch === m ? "active-chapter" : ""}" data-dev-chap="${m}">M${m}</button>
      `).join("")}
      <button type="button" class="svovl-dev-btn finale-btn ${ch === 7 ? "active-chapter" : ""}" data-dev-chap="7">Finale</button>

      ${inMission ? `
        <span class="svovl-dev-sep"></span>
        <button type="button" class="svovl-dev-btn ${isStage1Active ? "stage-active" : ""}" id="svovl-dev-s1">Trin 1</button>
        <button type="button" class="svovl-dev-btn ${isStage2Active ? "stage-active" : ""}" id="svovl-dev-s2">⚡ Trin 2</button>
        <button type="button" class="svovl-dev-btn fill-btn" id="svovl-dev-fill" title="Sæt de rette svar ind på skærmen uden at sende endnu">🎯 Udfyld svar</button>
        <button type="button" class="svovl-dev-btn solve-btn" id="svovl-dev-solve" title="Gennemfør aktuelt trin direkte">✓ Løs trin</button>
        <button type="button" class="svovl-dev-btn hints-btn ${hintsDrawerOpen ? "panel-open" : ""}" id="svovl-dev-hints" title="Vis alle hints, løsninger og feltkode uden tidsstraf">💡 Hints</button>
      ` : ""}

      <span class="svovl-dev-sep"></span>
      <button type="button" class="svovl-dev-btn ${gameState.role === "lofting" ? "role-active" : ""}" data-dev-role="lofting">🌲 Løfting</button>
      <button type="button" class="svovl-dev-btn ${gameState.role === "siegumfeldt" ? "role-active" : ""}" data-dev-role="siegumfeldt">🧭 Siegumfeldt</button>

      <span class="svovl-dev-sep"></span>
      <button type="button" class="svovl-dev-btn reset-btn" id="svovl-dev-reset">↺ Nulstil</button>
      <button type="button" class="svovl-dev-icon-btn" id="svovl-dev-min" title="Minimér udviklerbar">–</button>
      <button type="button" class="svovl-dev-icon-btn" id="svovl-dev-close" title="Luk udviklerbar">×</button>
    </div>
  `;

  root.querySelectorAll("[data-dev-chap]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopLiberationAudio();
      const targetChap = Number(btn.getAttribute("data-dev-chap"));
      if (targetChap >= 1 && !gameState.role) {
        const def = characters.lofting;
        updateState({ chapter: targetChap, role: def.id, team: def.team });
      } else {
        updateState({ chapter: targetChap });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  root.querySelectorAll("[data-dev-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopLiberationAudio();
      const rId = btn.getAttribute("data-dev-role");
      const chObj = characters[rId];
      if (!chObj) return;
      const nextChap = gameState.chapter >= 1 && gameState.chapter <= 7 ? gameState.chapter : 1;
      updateState({ role: chObj.id, team: chObj.team, chapter: nextChap });
    });
  });

  const s1Btn = root.querySelector("#svovl-dev-s1");
  if (s1Btn) s1Btn.addEventListener("click", () => setStageMode(1));

  const s2Btn = root.querySelector("#svovl-dev-s2");
  if (s2Btn) s2Btn.addEventListener("click", () => setStageMode(2));

  const fillBtn = root.querySelector("#svovl-dev-fill");
  if (fillBtn) fillBtn.addEventListener("click", handlePrefillCurrent);

  const solveBtn = root.querySelector("#svovl-dev-solve");
  if (solveBtn) solveBtn.addEventListener("click", handleInstantSolveStep);

  const hintsBtn = root.querySelector("#svovl-dev-hints");
  if (hintsBtn) {
    hintsBtn.addEventListener("click", () => {
      hintsDrawerOpen = !hintsDrawerOpen;
      renderDevBar();
    });
  }

  const rstBtn = root.querySelector("#svovl-dev-reset");
  if (rstBtn) {
    rstBtn.addEventListener("click", () => {
      stopLiberationAudio();
      hintsDrawerOpen = false;
      resetGameStorage(0);
      showNotice("Hele spillet og uret er nulstillet (DEV).", "success");
    });
  }

  const minBtn = root.querySelector("#svovl-dev-min");
  if (minBtn) {
    minBtn.addEventListener("click", () => {
      sessionStorage.setItem(DEV_MINIMIZED_KEY, "1");
      renderDevBar();
    });
  }

  const closeBtn = root.querySelector("#svovl-dev-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      sessionStorage.removeItem(DEV_SESSION_KEY);
      sessionStorage.removeItem(DEV_MINIMIZED_KEY);
      renderDevBar();
    });
  }
}

function initDevBarObserver() {
  if (sessionStorage.getItem(DEV_SESSION_KEY) !== "1") return;
  renderDevBar();

  const appEl = document.getElementById("app");
  if (appEl && !window.__svovlDevObserverBound) {
    window.__svovlDevObserverBound = true;
    const obs = new MutationObserver(() => {
      renderDevBar();
    });
    obs.observe(appEl, { childList: true });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initDevBarObserver);
} else {
  setTimeout(initDevBarObserver, 0);
}
