import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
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
        <strong>${lang === "da" ? "TRIN 1 • BBC-BØLGELÆNGDE & OPSTILLING VED HOVEDBYGNINGEN" : "STAGE 1 • BBC WAVELENGTH & MAIN BUILDING LINEUP"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FOTOGRAFI VED FLAGSTANGEN FRA VENSTRE MOD HØJRE (LÆS OP FOR SIEGUMFELDT)" : "FLAGPOLE PHOTOGRAPH LEFT-TO-RIGHT (READ TO SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li><strong>Plads 1 (yderst tv.):</strong> Forstander Svend Aage Thomsen</li>
            <li><strong>Plads 2:</strong> Ingrid Thomsen</li>
            <li><strong>Plads 3:</strong> Konstruktør &amp; sabotør Willy Steffensen</li>
            <li><strong>Plads 4 (yderst th.):</strong> Overbetjent Willy Eisfeldt i politiuniform og politihat</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): Fortæl Siegumfeldt rækkefølgen fra venstre mod højre foran hovedbygningen, og spørg ham hvilket kortbølge-meterbånd (m) den danske BBC-særmelding kom ind på!"
          : "Your task (Løfting): Tell Siegumfeldt the left-to-right lineup before the main building, and ask him what shortwave meter band (m) carried the Danish BBC liberation broadcast!"}</p>

        <div class="freq-tuner-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${lang === "da" ? "KORTBØLGE-SKALA (LONDON):" : "SHORTWAVE DIAL (LONDON):"}</span>
            <span class="freq-readout">${Number(state.bbcBand).toFixed(1)} m</span>
          </div>
          <input type="range" id="m7-bbc-sl" min="25.0" max="41.0" step="0.5" value="${state.bbcBand}" style="width:100%;margin-top:8px;">
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m7-loft-s1" class="btn btn-primary">${lang === "da" ? "STIL IND PÅ FRIHEDSBUDSKABET" : "LOCK LIBERATION BROADCAST"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "RADIOMODTAGER PÅ IDRÆTSSKOLEN (LÆS OP FOR LØFTING)" : "IDRÆTSSKOLEN RECEIVER NOTE (READ TO LØFTING)"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Johannes G. Sørensens budskab fra London gik klart igennem uden tysk støjsender på præcis 31,5 meterbåndet!" : "The London liberation broadcast came through clear of jamming on the exact 31.5 meter band!"}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): Giv BBC-meterbåndet til Løfting, og spørg ham hvordan de fire kammerater står placeret fra venstre (1) mod højre (4) ved flagstangen foran hovedbygningen!"
          : "Your task (Siegumfeldt): Give the BBC meter band to Løfting, and ask him how the four comrades stand from left (1) to right (4) by the flagpole!"}</p>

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
        ? "Frihedsbudskabet lyder, og kammeraterne står side om side foran hovedbygningen! Udveksl de sidste feltkode-cifre."
        : "The liberation broadcast rings out and the comrades stand side by side! Exchange the final digits."}</p>`}
    </div>

    ${renderStageLockCard(7, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • SYNKRONISERET FLAGHEJSNING I MAJ-SOLEN" : "STAGE 2 • SYNCHRONIZED FLAG HOIST IN THE MAY SUN"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? `
        <div class="intel-dossier ${isLofting ? "" : "field-dossier"}">
          <span class="intel-dossier-title">${lang === "da" ? "DELT FRIHEDSSEGL (SAMMENSTIL MED MAKKEREN)" : "SHARED LIBERATION SEAL (COMBINE WITH PARTNER)"}</span>
          <p style="margin:0;">${isLofting
            ? (lang === "da" ? "Første halvdel af løftet på din skærm: <strong>KRONBORG-</strong> (spørg Siegumfeldt om anden halvdel!)" : "First half of the seal on your screen: <strong>KRONBORG-</strong> (ask Siegumfeldt for the second half!)")
            : (lang === "da" ? "Anden halvdel af løftet på din skærm: <strong>-MAJ</strong> (spørg Løfting om første halvdel!)" : "Second half of the seal on your screen: <strong>-MAJ</strong> (ask Løfting for the first half!)")}</p>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Træk Dannebrog helt til tops (100 %) på begge telefoner og indtast det samlede frihedssegl (med bindestreg) for at fuldføre befrielsen!"
          : "Hoist the Danish flag all the way to the top (100%) on both phones and enter the combined liberation seal (with hyphen)!"}</p>

        <div class="slider-pair">
          <label>${lang === "da" ? "Dannebrogs højde på flagstangen:" : "Flag height on flagpole:"} <strong>${state.flagHeight} %</strong>
            <input type="range" id="m7-flag" min="0" max="100" step="5" value="${state.flagHeight}">
          </label>
        </div>

        <div class="dispatch-controls" style="margin-top:12px;">
          <input type="text" id="m7-seal-inp" class="code-input" value="${state.sealInput}" placeholder="${lang === "da" ? "Fælles segl..." : "Combined seal..."}">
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
          ? "Forkert meterbånd – spørg Siegumfeldt hvad modtageren på Idrætsskolen viser!"
          : "Wrong meter band — ask Siegumfeldt what the Idrætsskolen receiver shows!");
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
          ? "Rækkefølgen ved flagstangen stemmer ikke – spørg Løfting hvordan de fire står fra venstre mod højre!"
          : "Lineup order does not match — ask Løfting for left-to-right positions!");
      }
    });
  }

  bindStageLockCard(container, 7, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode." : "Wrong 4-digit field code.");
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
          ? "Hejs flaget helt op på 100 % og sammensæt begge halvdele af frihedsløftet med makkeren!"
          : "Hoist the flag to 100% and combine both halves of the liberation seal with your partner!");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
