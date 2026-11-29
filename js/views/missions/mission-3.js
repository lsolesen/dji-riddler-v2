import { showNotice } from "../../app.js";
import { getLang, pick } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission3(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(3, "CULVERT40M");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m3_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    stackOrder: ["S_TOP", "S_CROSS", "S_MAIN", "S_BASE"],
    sledMeters: 0,
    pausedAt12: false,
    myS1Solved: false,
    stage2Unlocked: false,
    spoolChoice: "A",
    fuseCm: 45,
    mouthChoice: "SOUTH",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission3(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • STEFFENSENS SLÆDE-OPBYGNING & REBTRÆK I RØRET" : "STAGE 1 • STEFFENSEN'S SLED STACK & ROPE HAUL"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "DÆMNINGENS LÆNGDESNIT (LÆS OP FOR SIEGUMFELDT)" : "EMBANKMENT PROFILE (READ TO SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Rørets fulde længde er 40 m fra syd til nord." : "Total culvert length is 40 m south-to-north."}</li>
            <li>${lang === "da" ? "Ved 12 meter krydser den tyske brovagts lyttepost – slæden SKAL holde stille på præcis 12 m først!" : "At 12 meters the German sentry listening post crosses overhead — sled MUST pause at exactly 12 m first!"}</li>
            <li>${lang === "da" ? "Selve hovedsporet ligger midt under den 7 m høje dæmning ved præcis 20 meter." : "The main rail track sits centered beneath the 7 m embankment at 20 meters."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): Spørg Siegumfeldt om Willy Steffensens bygge-notat fra værkstedet, og sortér de 4 lag på slæden fra NEDERST (1) til ØVERST (4)."
          : "Your task (Løfting): Ask Siegumfeldt for Willy Steffensen's workshop build note, and sort the 4 sled layers from BOTTOM (1) to TOP (4)."}</p>

        <div class="sortable-list">
          ${state.stackOrder.map((sid, idx) => {
            const item = missionData.stackItems.find((x) => x.id === sid);
            return `<div class="sortable-row">
              <span class="sortable-rank">${idx + 1}</span>
              <span class="sortable-label"><strong>${pick(item.label)}</strong></span>
              <div class="sortable-arrows">
                <button type="button" class="arrow-btn" data-move-st="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>&#9650;</button>
                <button type="button" class="arrow-btn" data-move-st="${idx}" data-dir="1" ${idx === state.stackOrder.length - 1 ? "disabled" : ""}>&#9660;</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m3-loft-s1" class="btn btn-primary">${lang === "da" ? "GODKEND SLÆDELADNING" : "CONFIRM SLED STACK"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "WILLY STEFFENSENS KONSTRUKTIONS-NOTAT (LÆS OP FOR LØFTING)" : "WILLY STEFFENSEN'S WORKSHOP NOTE (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Nederst (1): Smurt hjul- & bundramme med 20 m reb i hver ende." : "Bottom (1): Greased wheel & base frame with 20 m ropes."}</li>
            <li>${lang === "da" ? "Lag 2: 200 kg tæt pakkede hovedsække for lavt tyngdepunkt." : "Layer 2: 200 kg tightly packed main sacks."}</li>
            <li>${lang === "da" ? "Lag 3: 150 kg tværsække presset op mod stenkistens hvælving." : "Layer 3: 150 kg cross sacks wedged toward the arch."}</li>
            <li>${lang === "da" ? "Øverst (4): Slagkapsel-kile & tændsnor-bøjle." : "Top (4): Detonator wedge & fuse clip."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): Træk slæden ind gennem det bælgmørke rør! Spørg Løfting ved hvilket metermål du FØRST skal trykke 'Hold stille for patrulje', og ved hvilket metermål hovedsporet ligger."
          : "Your task (Siegumfeldt): Haul the sled into the dark culvert! Ask Løfting at what meter mark you must FIRST 'Hold quiet for patrol', and at what meter mark the main rails sit."}</p>

        <div class="freq-tuner-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${lang === "da" ? "SLÆDENS POSITION I STENKISTEN:" : "SLED POSITION IN CULVERT:"}</span>
            <span class="freq-readout">${state.sledMeters} / 40 m</span>
          </div>
          <div style="margin-top:6px;font-size:0.84rem;color:${state.pausedAt12 ? "#8ef09a" : "#fce18b"};">
            ${state.pausedAt12
              ? (lang === "da" ? "✓ Brovagten passerede over hovedet på jer uden at høre hjulene." : "✓ Sentry passed overhead without hearing the wheels.")
              : (lang === "da" ? "⚠ Du har endnu ikke holdt stille ved vagtens lyttepunkt!" : "⚠ You have not yet paused at the sentry listening point!")}
          </div>
          <div class="dispatch-controls" style="margin-top:10px;">
            <button type="button" class="btn btn-sm btn-muted" data-haul="4">+4 m</button>
            <button type="button" class="btn btn-sm btn-muted" data-haul="2">+2 m</button>
            <button type="button" class="btn btn-sm btn-muted" data-haul="-2">-2 m</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-m3-pause">${lang === "da" ? "Hold stille for patrulje" : "Hold quiet for patrol"}</button>
            <button type="button" class="btn btn-sm btn-muted" id="btn-m3-reset-haul">${lang === "da" ? "Træk ud til 0 m" : "Reset to 0 m"}</button>
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m3-sieg-s1" class="btn btn-primary">${lang === "da" ? "KIL SLÆDEN FAST HER" : "WEDGE SLED IN PLACE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Slæden med de 350 kg står kilet fast midt under skinnerne! Udveksl nu feltkode-cifrene."
        : "The 350 kg sled is wedged directly beneath the rails! Exchange your field-code digits."}</p>`}
    </div>

    ${renderStageLockCard(3, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • LUNTETABEL, LÆNGDE & FLUGTMUNDING" : "STAGE 2 • FUSE BURN TABLE, LENGTH & EXIT MOUTH"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "ENGLANDS-LUNTERNES BRÆNDETID (LÆS OP FOR SIEGUMFELDT)" : "SOE FUSE BURN RATES (READ TO SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li><strong>Rulle A (Tjæret vandlunte):</strong> 0,8 sek. pr. cm</li>
            <li><strong>Rulle B (Sortkrudtslunte m. hvid tråd):</strong> 1,5 sek. pr. cm</li>
            <li><strong>Rulle C (Hurtig forbindelseslunte):</strong> 0,3 sek. pr. cm</li>
            <li>${lang === "da" ? "Krav til sikker flugt op ad skrænten: Præcis 90 sekunders brændetid!" : "Required burn time for slope escape: Exactly 90 seconds!"}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Spørg Siegumfeldt hvilken lunterulle han har i tasken i røret, og hvilken rørmunding der har fri flugtvej ud til skoven. Indstil derefter rulle og munding her."
          : "Ask Siegumfeldt which fuse spool he has in his pack and which culvert mouth has an unlocked escape route. Set spool and mouth below."}</p>

        <div class="dispatch-controls">
          <select id="m3-loft-spool" class="room-select">
            <option value="A" ${state.spoolChoice === "A" ? "selected" : ""}>Rulle A (0,8 s/cm)</option>
            <option value="B" ${state.spoolChoice === "B" ? "selected" : ""}>Rulle B (1,5 s/cm)</option>
            <option value="C" ${state.spoolChoice === "C" ? "selected" : ""}>Rulle C (0,3 s/cm)</option>
          </select>
          <select id="m3-loft-mouth" class="room-select">
            <option value="SOUTH" ${state.mouthChoice === "SOUTH" ? "selected" : ""}>${lang === "da" ? "Sydmundingen" : "South Mouth"}</option>
            <option value="NORTH" ${state.mouthChoice === "NORTH" ? "selected" : ""}>${lang === "da" ? "Nordmundingen" : "North Mouth"}</option>
          </select>
          <button type="button" id="btn-m3-s2-loft" class="btn btn-primary">${lang === "da" ? "GODKEND TÆNDINGSPLAN" : "APPROVE IGNITION PLAN"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OBSERVATION VED RØRMUNDINGERNE (LÆS OP FOR LØFTING)" : "CULVERT MOUTH RECON (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "I sprængtasken ligger kun: Sortkrudtslunte med hvid tråd (Rulle B), som bøjes på midten og skæres ind til krudtet." : "In the demolition bag: Black-powder fuse with white thread (Spool B), folded at midpoint and slit to the powder."}</li>
            <li>${lang === "da" ? "Sydmundingen vender lige ud mod Strandvejen, hvor en tysk patrulje står ved bilen." : "South Mouth opens onto Strandvejen where a German patrol stands."}</li>
            <li>${lang === "da" ? "Nordmundingen fører direkte ind i Tirsbæk Skov, og møllelågen står ulåst!" : "North Mouth leads into Tirsbæk Woods and the mill gate is unlocked!"}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Spørg Løfting hvor mange sekunder pr. cm Rulle B brænder, og hvor mange sekunder flugten kræver. Skær derefter lunten i den præcise længde (cm) og vælg tændingsmundingen!"
          : "Ask Løfting for Spool B's burn rate and required escape seconds. Cut the exact fuse length (cm) and select the ignition mouth!"}</p>

        <div class="slider-pair">
          <label>${lang === "da" ? "Afskåret luntelængde (hver streng fra midtersnit):" : "Cut fuse length (each leg from center slit):"} <strong>${state.fuseCm} cm</strong>
            <input type="range" id="m3-cm-slider" min="30" max="120" step="5" value="${state.fuseCm}">
          </label>
        </div>

        <div class="dispatch-controls" style="margin-top:10px;">
          <select id="m3-sieg-mouth" class="room-select">
            <option value="SOUTH" ${state.mouthChoice === "SOUTH" ? "selected" : ""}>${lang === "da" ? "Tænd ved Sydmundingen" : "Ignite at South Mouth"}</option>
            <option value="NORTH" ${state.mouthChoice === "NORTH" ? "selected" : ""}>${lang === "da" ? "Tænd ved Nordmundingen" : "Ignite at North Mouth"}</option>
          </select>
          <button type="button" id="btn-m3-s2-sieg" class="btn btn-primary">${lang === "da" ? "STRYG TÆNDSTIKKEN" : "STRIKE MATCH"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Den skårne sortkrudtslunte på 60 cm (90 sek.) sydende tændt ved Nordmundingen!"
        : "The slit 60 cm black-powder fuse (90 sec) hisses alight at the North Mouth!"}</p>`}
    </div>` : ""}
  </div>`;

  // Bind Lofting stack sort
  container.querySelectorAll("[data-move-st]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-move-st"));
      const dir = Number(btn.getAttribute("data-dir"));
      const target = idx + dir;
      if (target >= 0 && target < state.stackOrder.length) {
        const copy = [...state.stackOrder];
        const tmp = copy[idx];
        copy[idx] = copy[target];
        copy[target] = tmp;
        state.stackOrder = copy;
        save();
      }
    });
  });

  const loftS1 = container.querySelector("#btn-m3-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const ok = missionData.correctStackOrder.every((id, i) => state.stackOrder[i] === id);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Lagene på slæden sidder forkert – tjek Willy Steffensens rækkefølge hos Siegumfeldt!"
          : "Sled layers are in the wrong order — check Willy Steffensen's note with Siegumfeldt!");
      }
    });
  }

  // Bind Siegumfeldt haul
  container.querySelectorAll("[data-haul]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const delta = Number(btn.getAttribute("data-haul"));
      const next = Math.max(0, Math.min(40, state.sledMeters + delta));
      if (state.sledMeters < 12 && next > 12 && !state.pausedAt12) {
        state.sledMeters = 0;
        state.pausedAt12 = false;
        save();
        showNotice(lang === "da"
          ? "Du trak lige forbi brovagtens lyttepunkt uden at stoppe! Slæden måtte trækkes tilbage til 0 m."
          : "You pulled right past the sentry listening post without pausing! Reset to 0 m.");
        return;
      }
      state.sledMeters = next;
      save();
    });
  });

  const pauseBtn = container.querySelector("#btn-m3-pause");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      if (state.sledMeters === missionData.pauseMeter) {
        state.pausedAt12 = true;
        save();
        showNotice(lang === "da" ? "Stille ved 12 m – vagtens støvler forsvandt over broen!" : "Silent at 12 m — sentry footsteps faded overhead!", "success");
      } else {
        showNotice(lang === "da" ? "Forkert metermål til vagt-stop – spørg Løfting hvor lytteposten står!" : "Wrong meter mark for patrol pause — ask Løfting!");
      }
    });
  }

  const rstHaul = container.querySelector("#btn-m3-reset-haul");
  if (rstHaul) rstHaul.addEventListener("click", () => { state.sledMeters = 0; state.pausedAt12 = false; save(); });

  const siegS1 = container.querySelector("#btn-m3-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      if (state.pausedAt12 && state.sledMeters === missionData.targetMeter) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Slæden skal både have holdt stille ved lytteposten og stå præcis under hovedsporet!"
          : "You must pause at the listening post first and stop directly under the main track!");
      }
    });
  }

  bindStageLockCard(container, 3, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode." : "Wrong 4-digit field code.");
  });

  const loftS2 = container.querySelector("#btn-m3-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      state.spoolChoice = container.querySelector("#m3-loft-spool").value;
      state.mouthChoice = container.querySelector("#m3-loft-mouth").value;
      if (state.spoolChoice === missionData.correctSpool && state.mouthChoice === missionData.correctMouth) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da" ? "Afstem lunterulle og fri rørmunding med Siegumfeldt!" : "Coordinate fuse spool and clear mouth with Siegumfeldt!");
      }
    });
  }

  const cmSl = container.querySelector("#m3-cm-slider");
  if (cmSl) cmSl.addEventListener("input", () => { state.fuseCm = Number(cmSl.value); save(); });

  const siegS2 = container.querySelector("#btn-m3-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      state.mouthChoice = container.querySelector("#m3-sieg-mouth").value;
      if (state.fuseCm === missionData.correctCm && state.mouthChoice === missionData.correctMouth) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert luntelængde (cm) eller forkert munding – regn 90 sek. ud fra Løftings brændetabel!"
          : "Wrong fuse length (cm) or mouth — calculate 90 sec from Løfting's burn table!");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
