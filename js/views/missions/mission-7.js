import { showNotice } from "../../app.js";
import { getLang, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

export function initMission7(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(7, "MAJ1945_FLAG");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m7_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    bbcBand: 29.0,
    lineupOrder: ["STEFFENSEN", "EISFELDT", "THOMSEN", "INGRID"],
    myS1Solved: false,
    stage2Unlocked: false,
    flagHeight: 40,
    sealInput: "",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission7(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • LONDON-BØLGELÆNGDEN & OPSTILLINGEN VED HOVEDBYGNINGEN" : "STAGE 1 • LONDON WAVELENGTH & MAIN BUILDING LINEUP"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FOTOGRAFI FORAN HOVEDBYGNINGEN (VENSTRE MOD HØJRE)" : "MAIN BUILDING PHOTOGRAPH (LEFT TO RIGHT)"}</span>
          <ul class="intel-list">
            <li><strong>1. plads (yderst tv.):</strong> Forstander Svend Aage Thomsen</li>
            <li><strong>2. plads:</strong> Ingrid Thomsen</li>
            <li><strong>3. plads:</strong> Konstruktør &amp; sabotør Willy Steffensen</li>
            <li><strong>4. plads (yderst th.):</strong> Overbetjent Willy Eisfeldt i politiuniform og politihat</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Stil kortbølgemodtageren ind på det meterbånd, hvor frihedsbudskabet fra London går klart igennem uden støjsender."
          : "Tune the shortwave dial to the meter band where the London liberation broadcast comes through clear of jamming."}</p>

        <div class="freq-tuner-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${lang === "da" ? "KORTBØLGESKALA (BBC LONDON):" : "SHORTWAVE DIAL (BBC LONDON):"}</span>
            <span class="freq-readout">${Number(state.bbcBand).toFixed(1)} m</span>
          </div>
          <input type="range" id="m7-bbc-sl" min="25.0" max="41.0" step="0.5" value="${state.bbcBand}" style="width:100%;margin-top:8px;">
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m7-loft-s1" class="btn btn-primary">${lang === "da" ? "LÅS KORTBØLGEBÅND" : "LOCK SHORTWAVE BAND"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "MODTAGERNOTAT • DEN JYSKE IDRÆTSSKOLE" : "RECEIVER LOG • DEN JYSKE IDRÆTSSKOLE"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Særmeldingen fra London går krystalklart igennem uden tysk støjsender på 31,5 meterbåndet." : "The special broadcast from London comes through crystal clear on the 31.5 meter band."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Opstil de fire kammerater fra venstre (1) mod højre (4) ved flagstangen foran hovedbygningen."
          : "Arrange the four comrades from left (1) to right (4) by the flagpole before the main building."}</p>

        <div class="sortable-list">
          ${state.lineupOrder.map((pid, idx) => {
            const p = missionData.lineup.find((x) => x.id === pid);
            return `<div class="sortable-row">
              <span class="sortable-rank">${idx + 1}</span>
              <span class="sortable-label"><strong>${p.name}</strong></span>
              <div class="sortable-arrows">
                <button type="button" class="arrow-btn" data-move-lp="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>&#9650;</button>
                <button type="button" class="arrow-btn" data-move-lp="${idx}" data-dir="1" ${idx === state.lineupOrder.length - 1 ? "disabled" : ""}>&#9660;</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m7-sieg-s1" class="btn btn-primary">${lang === "da" ? "SAML KAMMERATERNE VED FLAGET" : "GATHER COMRADES AT FLAGPOLE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Frihedsbudskabet har lydt, og kammeraterne står samlet foran hovedbygningen i maj-solen."
        : "The liberation broadcast has sounded and the comrades stand gathered before the main building in the May sun."}</p>`}
    </div>

    ${renderStageLockCard(7, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • FLAGHEJSNINGEN I MAJ-SOLEN" : "STAGE 2 • RAISING THE FLAG IN THE MAY SUN"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? `
        <div class="intel-dossier ${isLofting ? "" : "field-dossier"}">
          <span class="intel-dossier-title">${lang === "da" ? "INSKRIPTION • BEFRIELSENS SEGL" : "INSCRIPTION • SEAL OF LIBERATION"}</span>
          <p style="margin:0;">${isLofting
            ? (lang === "da" ? "Første led: <strong>KRONBORG-</strong>" : "First part: <strong>KRONBORG-</strong>")
            : (lang === "da" ? "Andet led: <strong>-MAJ</strong>" : "Second part: <strong>-MAJ</strong>")}</p>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Hejs Dannebrog helt til tops på flagstangen, og indskriv hele befrielsens segl."
          : "Hoist the Danish flag all the way to the top of the flagpole and enter the full seal of liberation."}</p>

        <div class="slider-pair">
          <label>${lang === "da" ? "Dannebrogs højde på flagstangen:" : "Flag height on flagpole:"} <strong>${state.flagHeight} %</strong>
            <input type="range" id="m7-flag" min="0" max="100" step="5" value="${state.flagHeight}">
          </label>
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="text" id="m7-seal-inp" class="code-input" value="${state.sealInput}" placeholder="${lang === "da" ? "Fuldt segl..." : "Complete seal..."}">
          <button type="button" id="btn-m7-s2" class="btn btn-primary">${lang === "da" ? "HEJS DANNEBROG TIL TOPS" : "HOIST FLAG TO THE TOP"}</button>
        </div>
      ` : `<div class="epilogue-theatre-card fade-in">
        <div class="film-flicker-header">MAJ 1945 • DEN JYSKE IDRÆTSSKOLE • FRIHEDENS MORGEN</div>
        <div class="epilogue-body">
          <h3>${lang === "da" ? "Dannebrog til tops foran hovedbygningen" : "The Flag Raised High Before the Main Building"}</h3>
          <p>${lang === "da"
            ? "Ved flagstangen foran hovedbygningen står Svend Aage Thomsen, Ingrid Thomsen, Willy Steffensen og Willy Eisfeldt i politiuniform og politihat samlet i forårssolen – mens Ebbe Løfting og Erik Hoff Siegumfeldt atter kan træde frem i lyset i et frit Danmark."
            : "By the flagpole in front of the main building, Svend Aage Thomsen, Ingrid Thomsen, Willy Steffensen and Willy Eisfeldt in police uniform and cap stand together in the spring sun — as Ebbe Løfting and Erik Hoff Siegumfeldt step back into the light in a free Denmark."}</p>
        </div>
      </div>`}
    </div>` : ""}
  </div>`;

  const bbcSl = container.querySelector("#m7-bbc-sl");
  if (bbcSl) bbcSl.addEventListener("input", () => { state.bbcBand = Number(bbcSl.value); save(); });

  const loftS1 = container.querySelector("#btn-m7-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      if (Math.abs(state.bbcBand - missionData.targetBbcBand) < 0.05) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Kun støjsendere på dette meterbånd."
          : "Only jamming static on this meter band.");
      }
    });
  }

  container.querySelectorAll("[data-move-lp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-move-lp"));
      const dir = Number(btn.getAttribute("data-dir"));
      const target = idx + dir;
      if (target >= 0 && target < state.lineupOrder.length) {
        const copy = [...state.lineupOrder];
        const tmp = copy[idx];
        copy[idx] = copy[target];
        copy[target] = tmp;
        state.lineupOrder = copy;
        save();
      }
    });
  });

  const siegS1 = container.querySelector("#btn-m7-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const ok = missionData.correctLineupOrder.every((id, i) => state.lineupOrder[i] === id);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Opstillingen ved flagstangen svarer ikke til fotografiet foran hovedbygningen."
          : "Lineup order does not match the photograph before the main building.");
      }
    });
  }

  bindStageLockCard(container, 7, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

  const flSl = container.querySelector("#m7-flag");
  if (flSl) flSl.addEventListener("input", () => { state.flagHeight = Number(flSl.value); save(); });

  const s2Btn = container.querySelector("#btn-m7-s2");
  if (s2Btn) {
    s2Btn.addEventListener("click", () => {
      const sl = (container.querySelector("#m7-seal-inp").value || "").trim();
      state.sealInput = sl;
      if (state.flagHeight === 100 && matchesCode(sl, ["KRONBORG-MAJ", "KRONBORG MAJ"])) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Flaget er ikke hejst helt i top, eller befrielsens segl er ufuldstændigt."
          : "Flag is not hoisted all the way up or the seal of liberation is incomplete.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
