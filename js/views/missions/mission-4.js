import { showNotice } from "../../app.js";
import { getLang, pick, matchesCode } from "../../i18n.js";
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from "../../stage-gate.js";

let morseTimer = null;

function stopMorse() {
  if (morseTimer) {
    clearTimeout(morseTimer);
    morseTimer = null;
  }
}

export function initMission4(container, char, missionData, onComplete) {
  stopMorse();
  const lang = getLang();
  const s2Code = deriveStageCode(4, "HATTING_DARK");
  const isLofting = char.id === "lofting";
  const storageKey = `svovlkridt_m4_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    keywordInput: "",
    wallChoice: "SOUTH_GATE",
    routeOrder: ["R_BREDAL", "R_HATTING", "R_KORNING"],
    myS1Solved: false,
    stage2Unlocked: false,
    blindSteps: [],
    arrivalCode: "",
    myS2Solved: false
  }));

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    initMission4(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.myS1Solved ? "phase-solved" : ""}">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 1 • MORSE-BLINK VED HATTING & KORNING KIRKEGÅRD" : "STAGE 1 • MORSE FLASH AT HATTING & KORNING CHURCHYARD"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "DIN DEL LØST" : "YOUR PART SOLVED"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "STIKORDSBOG & TIDSPLAN (DEL MED SIEGUMFELDT)" : "CODEBOOK & NIGHT TIMETABLE (SHARE WITH SIEGUMFELDT)"}</span>
          <ul class="intel-list">
            <li><strong>.--.</strong> (Kort-Lang-Lang-Kort = P) &rarr; Kodeord: <strong>PØLSEPIND</strong></li>
            <li><strong>-...</strong> (Lang-Kort-Kort-Kort = B) &rarr; Kodeord: <strong>BØGESKOV</strong></li>
            <li><strong>-.-.</strong> (Lang-Kort-Lang-Kort = C) &rarr; Kodeord: <strong>CYKELLYGTEN</strong></li>
            <li>${lang === "da" ? "Ordre til Søncksens cykelhold: 1) Afblæs ved Hatting pga. tysk øvelse, 2) Skjul 50 kg ved Korning Kirkegård, 3) Pasér Bredal inden braget kl. 00.30!" : "Order for Søncksen's cyclists: 1) Abort at Hatting due to German drill, 2) Hide 50 kg at Korning Churchyard, 3) Pass Bredal before the 00:30 blast!"}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Løfting): Bed Siegumfeldt afspille Bøghs lommelampe-blink og beskrive rytmen + hvilket murhjørne på Korning Kirkegård der ligger i mørke. Tast stikordet og vælg skjulested!"
          : "Your task (Løfting): Ask Siegumfeldt to play Bøgh's lamp flash and describe the rhythm + which wall at Korning Churchyard lies in shadow. Enter the keyword and cache spot!"}</p>

        <div class="dispatch-controls">
          <input type="text" id="m4-kw-inp" class="code-input" value="${state.keywordInput}" placeholder="${lang === "da" ? "Stikord..." : "Keyword..."}">
          <select id="m4-wall-sel" class="room-select">
            <option value="SOUTH_GATE" ${state.wallChoice === "SOUTH_GATE" ? "selected" : ""}>${lang === "da" ? "Sydlågen ved landevejen" : "South gate by road"}</option>
            <option value="NORTH_WALL" ${state.wallChoice === "NORTH_WALL" ? "selected" : ""}>${lang === "da" ? "Gravstenen ved Nordmuren" : "Gravestone by North Wall"}</option>
            <option value="BELL_TOWER" ${state.wallChoice === "BELL_TOWER" ? "selected" : ""}>${lang === "da" ? "Åben plads foran våbenhus" : "Open porch square"}</option>
          </select>
          <button type="button" id="btn-m4-loft-s1" class="btn btn-primary">${lang === "da" ? "BEKRÆFT STIKORD & DEPOT" : "CONFIRM KEYWORD & CACHE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OBSERVATION VED HATTING & KORNING (DEL MED LØFTING)" : "FIELD RECON AT HATTING & KORNING (READ TO LØFTING)"}</span>
          <div style="margin:6px 0 10px 0;">
            <span id="m4-morse-lamp" class="morse-lamp"></span>
            <button type="button" id="btn-m4-flash" class="btn btn-sm btn-muted">${lang === "da" ? "Afspil Bøghs lyssignal" : "Play Bøgh's flash signal"}</button>
          </div>
          <ul class="intel-list">
            <li>${lang === "da" ? "Ved Korning Kirkegård lyser tyskernes køretøjer ind over Sydlågen og våbenhuset – kun den tunge gravsten ved Nordmuren ligger helt i mørke." : "At Korning Churchyard German headlights sweep the South Gate and porch — only the heavy gravestone by the North Wall lies in deep shadow."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Din opgave (Siegumfeldt): Beskriv blink-rytmen (kort/lang) for Løfting, og spørg ham i hvilken præcis rækkefølge cykelholdets 3 nat-etaper skal gennemføres!"
          : "Your task (Siegumfeldt): Describe the flash rhythm (short/long) to Løfting, and ask him for the exact sequence of the cyclists' 3 night stages!"}</p>

        <div class="sortable-list">
          ${state.routeOrder.map((rid, idx) => {
            const stp = missionData.routeStops.find((r) => r.id === rid);
            return `<div class="sortable-row">
              <span class="sortable-rank">${idx + 1}</span>
              <span class="sortable-label"><strong>${pick(stp.label)}</strong></span>
              <div class="sortable-arrows">
                <button type="button" class="arrow-btn" data-move-rt="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""}>&#9650;</button>
                <button type="button" class="arrow-btn" data-move-rt="${idx}" data-dir="1" ${idx === state.routeOrder.length - 1 ? "disabled" : ""}>&#9660;</button>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m4-sieg-s1" class="btn btn-primary">${lang === "da" ? "LÅS CYKELHOLDETS RUTE" : "LOCK CYCLIST ROUTE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Stikordet er bekræftet og de 50 kg ligger skjult ved Nordmuren i Korning! Udveksl feltkode-cifre."
        : "Keyword confirmed and 50 kg cached by the North Wall at Korning! Exchange field-code digits."}</p>`}
    </div>

    ${renderStageLockCard(4, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • BLIND KOMPAS-FLUGT OP AD TIRSBAEK-SKRÆNTEN" : "STAGE 2 • BLIND COMPASS ESCAPE UP TIRSBAEK SLOPE"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVRIDERKORT OVER SKRÆNTEN (GUIDE SIEGUMFELDT TRIN FOR TRIN)" : "FORESTER SLOPE MAP (GUIDE SIEGUMFELDT STEP BY STEP)"}</span>
          <p style="margin:0 0 8px 0;">${lang === "da"
            ? "Siegumfeldt og unge Otto står i bælgmørke ved Nordmundingen uden kort! Tænder han lygten, skyder vagterne. Guider du ham mod SYD eller VEST, falder de ned i lavningen til den osende lunte!"
            : "Siegumfeldt and young Otto stand in pitch darkness at the North Mouth with no map! Guide him clear of the hollow and smoking fuse:"}</p>
          <ul class="intel-list">
            <li><strong>Trin 1:</strong> Fra Nordmundingen stik <strong>NORD (N)</strong> op på bøgeryggen.</li>
            <li><strong>Trin 2:</strong> Drej mod <strong>ØST (E)</strong> uden om brombærkløften.</li>
            <li><strong>Trin 3:</strong> Stik <strong>NORD (N)</strong> op til den høje skovsti.</li>
            <li><strong>Trin 4:</strong> Gå <strong>NORDØST (NE)</strong> ud gennem lågen til målet.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Læs de 4 kompasretninger højt for Siegumfeldt. Når han når ud på vejen i mørket, dukker et vejnavn op på hans skærm – få vejnavnet fra ham og tast det ind her!"
          : "Read the 4 compass steps to Siegumfeldt. Once he reaches the road, a road name appears on his screen — enter that road name below!"}</p>

        <div class="dispatch-controls">
          <input type="text" id="m4-road-inp" class="code-input" value="${state.arrivalCode}" placeholder="${lang === "da" ? "Vejnavn på toppen..." : "Road name at top..."}">
          <button type="button" id="btn-m4-s2-loft" class="btn btn-primary">${lang === "da" ? "BEKRÆFT OPSAMLINGSPUNKT" : "CONFIRM RENDEZVOUS ROAD"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Lunten syder bag jer i bælgmørke! Du kan intet se og må IKKE tænde lommelygten. Spørg Løfting om de 4 kompasretninger op ad skrænten i præcis rækkefølge!"
          : "The fuse hisses behind you in pitch darkness! Do NOT switch on the flashlight. Ask Løfting for the exact 4 compass steps up the slope!"}</p>

        <div class="compass-pad">
          <button type="button" class="compass-btn" data-dir-step="NW">NW</button>
          <button type="button" class="compass-btn" data-dir-step="N">N</button>
          <button type="button" class="compass-btn" data-dir-step="NE">NE</button>
          <button type="button" class="compass-btn" data-dir-step="W">W</button>
          <button type="button" class="compass-btn" data-dir-step="S">S</button>
          <button type="button" class="compass-btn" data-dir-step="E">E</button>
        </div>

        <div class="step-trail">
          ${lang === "da" ? "Valgte skridt i mørket:" : "Steps taken in the dark:"}
          <strong>${state.blindSteps.length ? state.blindSteps.join(" → ") : (lang === "da" ? "(står ved Nordmundingen)" : "(at North Mouth)")}</strong>
        </div>

        <div style="margin-top:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <button type="button" id="btn-m4-lamp" class="btn btn-sm btn-muted">${lang === "da" ? "🔦 Tænd lommelygte" : "🔦 Switch on flashlight"}</button>
          <button type="button" id="btn-m4-rst" class="btn btn-sm btn-muted">${lang === "da" ? "Nulstil skridt" : "Reset steps"}</button>
          <button type="button" id="btn-m4-s2-sieg" class="btn btn-primary">${lang === "da" ? "KRYDS SKOVDIGET" : "CROSS FOREST DIKE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Braget flænger natten kl. 00.30 og skærverne hagler gennem trætoppene – I nåede uskadt op på ASSENDRUPVEJEN! (Siegumfeldt: Sig ordet ASSENDRUP til Løfting!)"
        : "The blast rips through the night at 00:30 as stone debris rains through the canopy — you reached ASSENDRUPVEJ safely! (Tell Løfting: ASSENDRUP)"}</p>`}
    </div>` : ""}
  </div>`;

  // Morse flash animation on Siegumfeldt screen: . - - .
  const flashBtn = container.querySelector("#btn-m4-flash");
  const lampEl = container.querySelector("#m4-morse-lamp");
  if (flashBtn && lampEl) {
    flashBtn.addEventListener("click", () => {
      stopMorse();
      const seq = [
        [220, true], [220, false],
        [680, true], [220, false],
        [680, true], [220, false],
        [220, true], [300, false]
      ];
      let idx = 0;
      const stepFn = () => {
        if (idx >= seq.length) {
          lampEl.classList.remove("lit");
          return;
        }
        const [dur, on] = seq[idx++];
        lampEl.classList.toggle("lit", on);
        morseTimer = setTimeout(stepFn, dur);
      };
      stepFn();
    });
  }

  // Lofting Stage 1
  const loftS1 = container.querySelector("#btn-m4-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const kw = (container.querySelector("#m4-kw-inp").value || "").trim();
      const wall = container.querySelector("#m4-wall-sel").value;
      state.keywordInput = kw;
      state.wallChoice = wall;
      if (matchesCode(kw, ["PØLSEPIND", "POELSEPIND"]) && wall === missionData.correctCacheWall) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert stikord eller belyst mur – få morse-rytmen og skygge-observationen fra Siegumfeldt!"
          : "Wrong keyword or illuminated wall — get the Morse rhythm and shadow spot from Siegumfeldt!");
      }
    });
  }

  // Siegumfeldt Stage 1 sort
  container.querySelectorAll("[data-move-rt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-move-rt"));
      const dir = Number(btn.getAttribute("data-dir"));
      const target = idx + dir;
      if (target >= 0 && target < state.routeOrder.length) {
        const copy = [...state.routeOrder];
        const tmp = copy[idx];
        copy[idx] = copy[target];
        copy[target] = tmp;
        state.routeOrder = copy;
        save();
      }
    });
  });

  const siegS1 = container.querySelector("#btn-m4-sieg-s1");
  if (siegS1) {
    siegS1.addEventListener("click", () => {
      const ok = missionData.correctRouteOrder.every((id, i) => state.routeOrder[i] === id);
      if (ok) {
        state.myS1Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Forkert rækkefølge på nat-etaperne – spørg Løfting om tidsplanen!"
          : "Wrong sequence of night stages — check the timetable with Løfting!");
      }
    });
  }

  bindStageLockCard(container, 4, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Forkert 4-cifret feltkode." : "Wrong 4-digit field code.");
  });

  // Lofting Stage 2
  const loftS2 = container.querySelector("#btn-m4-s2-loft");
  if (loftS2) {
    loftS2.addEventListener("click", () => {
      const rd = (container.querySelector("#m4-road-inp").value || "").trim();
      state.arrivalCode = rd;
      if (matchesCode(rd, ["ASSENDRUP", "ASSENDRUPVEJ", "ASSENDRUPVEJEN"])) {
        state.myS2Solved = true;
        save();
      } else {
        showNotice(lang === "da"
          ? "Guide først Siegumfeldt sikkert op ad skrænten, så han kan fortælle dig vejnavnet på toppen!"
          : "Guide Siegumfeldt safely up the slope first so he can read you the road name at the top!");
      }
    });
  }

  // Siegumfeldt Stage 2 blind compass
  container.querySelectorAll("[data-dir-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = btn.getAttribute("data-dir-step");
      if (d === "S" || d === "W") {
        state.blindSteps = [];
        save();
        showNotice(lang === "da"
          ? "Du gled ned i lavningen mod brombærkrattet og den osende lunte! Tilbage ved Nordmundingen."
          : "You slipped downhill into the brambles toward the smoking fuse! Back at North Mouth.");
        return;
      }
      if (state.blindSteps.length < 4) {
        state.blindSteps = [...state.blindSteps, d];
        save();
      }
    });
  });

  const lampBtn = container.querySelector("#btn-m4-lamp");
  if (lampBtn) {
    lampBtn.addEventListener("click", () => {
      state.blindSteps = [];
      save();
      showNotice(lang === "da"
        ? "Lyskeglen afslørede jer i natten – tyske vagtskud smældede! Tilbage ved Nordmundingen."
        : "The beam exposed you in the dark — German shots rang out! Back at North Mouth.");
    });
  }

  const rstBtn = container.querySelector("#btn-m4-rst");
  if (rstBtn) rstBtn.addEventListener("click", () => { state.blindSteps = []; save(); });

  const siegS2 = container.querySelector("#btn-m4-s2-sieg");
  if (siegS2) {
    siegS2.addEventListener("click", () => {
      const ok = state.blindSteps.length === 4 &&
        missionData.blindPathDirections.every((d, i) => state.blindSteps[i] === d);
      if (ok) {
        state.myS2Solved = true;
        save();
      } else {
        state.blindSteps = [];
        save();
        showNotice(lang === "da"
          ? "Vildspor i mørket! Spørg Løfting om alle 4 kompasretninger i præcis rækkefølge."
          : "Lost in the dark! Ask Løfting for all 4 compass steps in exact sequence.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
