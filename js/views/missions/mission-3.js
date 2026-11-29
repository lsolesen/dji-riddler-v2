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
        <strong>${lang === "da" ? "TRIN 1 • STEFFENSENS SLÆDE & REBTRÆK I STENKISTEN" : "STAGE 1 • STEFFENSEN'S SLED & CULVERT ROPE HAUL"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OPMÅLINGSPROFIL • TIRSBAEKDÆMNINGENS STENKISTE" : "SURVEY PROFILE • TIRSBAEK EMBANKMENT CULVERT"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Gennemløbets fulde længde fra syd til nord: 40 meter." : "Total culvert length south-to-north: 40 meters."}</li>
            <li>${lang === "da" ? "12 meter inde krydser den tyske brovagts lyttepost over hvælvingen (kræver fuld stilstand under passagen)." : "At 12 meters the German sentry listening post crosses above the arch (requires a full halt)."}</li>
            <li>${lang === "da" ? "20 meter inde løber selve hovedsporet midt over den 7 meter høje dæmning." : "At 20 meters the main rail track runs directly above the 7-meter embankment."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Opbyg ladningsprofilen på slæden fra nederste bæreplan (1) til øverste tændingspunkt (4)."
          : "Arrange the charge profile on the sled from bottom base (1) to top ignition point (4)."}</p>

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
          <span class="intel-dossier-title">${lang === "da" ? "VÆRKSTEDSSKITSE • WILLY STEFFENSENS SLÆDE" : "WORKSHOP SKETCH • WILLY STEFFENSEN'S SLED"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Bundplan: Smurt hjul- og bundramme med 20 m trækreb i hver ende." : "Base level: Greased wheel & base frame with 20 m ropes at each end."}</li>
            <li>${lang === "da" ? "Hovedlag: 200 kg tæt pakkede hovedsække for lavt tyngdepunkt." : "Main tier: 200 kg tightly packed main sacks for low center of gravity."}</li>
            <li>${lang === "da" ? "Overlag: 150 kg tværsække presset op mod hvælvingen." : "Upper tier: 150 kg cross sacks wedged toward the arch."}</li>
            <li>${lang === "da" ? "Toppunkt: Slagkapsel-kile med bøjle til tændsnoren." : "Top cap: Detonator wedge & fuse clip."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Manøvrér slæden gennem det mørke gennemløb uden at blive hørt fra broen, og kil ladningen fast nøjagtigt under hovedsporet."
          : "Haul the sled through the dark passage without alerting the bridge sentry, and wedge the charge directly beneath the main rails."}</p>

        <div class="freq-tuner-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${lang === "da" ? "SLÆDENS DYBDE I RØRET:" : "SLED DEPTH IN CULVERT:"}</span>
            <span class="freq-readout">${state.sledMeters} / 40 m</span>
          </div>
          <div style="margin-top:6px;font-size:0.84rem;color:${state.pausedAt12 ? "#8ef09a" : "#e0d9c8"};">
            ${state.pausedAt12
              ? (lang === "da" ? "Lytteforhold: Brovagtens støvler passerede over hvælvingen uden alarm." : "Acoustics: Sentry footsteps passed overhead without alarm.")
              : (lang === "da" ? "Lytteforhold: Skridt fra vagtposten kan høres oppe på dæmningen." : "Acoustics: Sentry footsteps echo faintly atop the embankment.")}
          </div>
          <div class="dispatch-controls" style="margin-top:10px;">
            <button type="button" class="btn btn-sm btn-muted" data-haul="4">+4 m</button>
            <button type="button" class="btn btn-sm btn-muted" data-haul="2">+2 m</button>
            <button type="button" class="btn btn-sm btn-muted" data-haul="-2">-2 m</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-m3-pause">${lang === "da" ? "Hold fuld stilstand" : "Hold dead quiet"}</button>
            <button type="button" class="btn btn-sm btn-muted" id="btn-m3-reset-haul">${lang === "da" ? "Træk ud til 0 m" : "Pull back to 0 m"}</button>
          </div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m3-sieg-s1" class="btn btn-primary">${lang === "da" ? "KIL SLÆDEN FAST HER" : "WEDGE SLED IN PLACE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Slæden med de 350 kg står kilet fast i stenkisten lige under jernbanesporet."
        : "The 350 kg sled stands wedged inside the culvert directly beneath the railway track."}</p>`}
    </div>

    ${renderStageLockCard(3, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • LUNTETABEL, LÆNGDE & FLUGTMUNDING" : "STAGE 2 • FUSE BURN TABLE, LENGTH & EXIT MOUTH"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SPRÆNGNINGSTABEL • LUNTETYPER & SIKKERHEDSTID" : "DEMOLITION TABLE • FUSE RATES & SAFETY WINDOW"}</span>
          <ul class="intel-list">
            <li><strong>Rulle A (Tjæret vandlunte):</strong> 0,8 sek. pr. cm</li>
            <li><strong>Rulle B (Sortkrudtslunte m. hvid kendetråd):</strong> 1,5 sek. pr. cm</li>
            <li><strong>Rulle C (Hurtig forbindelseslunte):</strong> 0,3 sek. pr. cm</li>
            <li>${lang === "da" ? "Terrænkrav ved Tirsbæk: Skrænten kræver nøjagtigt 90 sekunders brændetid fra antænding." : "Terrain requirement at Tirsbæk: Slope climb requires exactly 90 seconds burn time."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Registrér den benyttede lunterulle og antændingsmunding i aktionsplanen."
          : "Record the active fuse spool and ignition mouth in the operation plan."}</p>

        <div class="dispatch-controls">
          <select id="m3-loft-spool" class="room-select">
            <option value="A" ${state.spoolChoice === "A" ? "selected" : ""}>Rulle A</option>
            <option value="B" ${state.spoolChoice === "B" ? "selected" : ""}>Rulle B</option>
            <option value="C" ${state.spoolChoice === "C" ? "selected" : ""}>Rulle C</option>
          </select>
          <select id="m3-loft-mouth" class="room-select">
            <option value="SOUTH" ${state.mouthChoice === "SOUTH" ? "selected" : ""}>${lang === "da" ? "Sydmundingen" : "South Mouth"}</option>
            <option value="NORTH" ${state.mouthChoice === "NORTH" ? "selected" : ""}>${lang === "da" ? "Nordmundingen" : "North Mouth"}</option>
          </select>
          <button type="button" id="btn-m3-s2-loft" class="btn btn-primary">${lang === "da" ? "GODKEND TÆNDINGSPLAN" : "APPROVE IGNITION PLAN"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FELTSTATUS VED STENKISTENS MUNDINGER" : "FIELD STATUS AT CULVERT MOUTHS"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "I sprængtasken ligger kun sortkrudtslunte med hvid kendetråd, bøjet på midten og skåret ind til krudtet." : "In the pack: black-powder fuse with white marker thread, folded at midpoint and slit to the powder."}</li>
            <li>${lang === "da" ? "Sydmundingen vender ud mod Strandvejen, hvor en tysk patrulje holder ved vejkanten." : "South Mouth faces Strandvejen where a German patrol stands by the roadside."}</li>
            <li>${lang === "da" ? "Nordmundingen fører direkte ind i Tirsbæk Skov, hvor møllelågen står ulåst." : "North Mouth leads directly into Tirsbæk Woods where the mill gate stands unlocked."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Afskær hver streng af den dobbelte lunte til den krævede brændetid, og antænd ved den frie rørmunding."
          : "Cut each leg of the doubled fuse for the required burn duration and ignite at the clear culvert mouth."}</p>

        <div class="slider-pair">
          <label>${lang === "da" ? "Afskåret luntelængde (fra midtersnit):" : "Cut fuse length (from center slit):"} <strong>${state.fuseCm} cm</strong>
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
        ? "Den skårne sortkrudtslunte på 60 cm syder i mørket ved Nordmundingen – 90 sekunder til sprængning."
        : "The slit 60 cm black-powder fuse hisses in the dark at the North Mouth — 90 seconds to detonation."}</p>`}
    </div>` : ""}
  </div>`;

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
          ? "Slædens opbygning er ustabil – lagene svarer ikke til konstruktionen."
          : "Sled stack is unstable — layers do not match the workshop design.");
      }
    });
  }

  container.querySelectorAll("[data-haul]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const delta = Number(btn.getAttribute("data-haul"));
      const next = Math.max(0, Math.min(40, state.sledMeters + delta));
      if (state.sledMeters < 12 && next > 12 && !state.pausedAt12) {
        state.sledMeters = 0;
        state.pausedAt12 = false;
        save();
        showNotice(lang === "da"
          ? "Hjulenes skurren gik gennem hvælvingen under lytteposten – slæden måtte trækkes tilbage til 0 m."
          : "Wheel noise echoed right beneath the listening post — sled pulled back to 0 m.");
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
        showNotice(lang === "da" ? "Stilstand på stedet – brovagtens støvler fjernede sig over dæmningen." : "Dead quiet — sentry footsteps faded across the embankment.", "success");
      } else {
        showNotice(lang === "da" ? "Ingen lyttepost over dette metermål i røret." : "No listening post directly above this meter mark.");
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
          ? "Ladningen står endnu ikke sikkert og uopdaget midt under hovedsporet."
          : "Charge is not yet positioned safely beneath the main track.");
      }
    });
  }

  bindStageLockCard(container, 3, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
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
        showNotice(lang === "da" ? "Lunterulle eller antændingsmunding stemmer ikke med forholdene ved dæmningen." : "Fuse spool or ignition mouth does not match field conditions.");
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
          ? "Luntelængden eller rørmundingen giver ikke sikker flugt fra dæmningen."
          : "Fuse length or culvert mouth compromises safe escape.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
