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
        <strong>${lang === "da" ? "TRIN 1 • LYSSIGNAL VED HATTING & KORNING KIRKEGÅRD" : "STAGE 1 • LIGHT SIGNAL AT HATTING & KORNING CHURCHYARD"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "KODEBOG & NATTEORDRE • HATTING-GRUPPEN" : "CODEBOOK & NIGHT ORDERS • HATTING GROUP"}</span>
          <ul class="intel-list">
            <li><strong>.--.</strong> (Kort–Lang–Lang–Kort) &rarr; Stikord: <strong>PØLSEPIND</strong></li>
            <li><strong>-...</strong> (Lang–Kort–Kort–Kort) &rarr; Stikord: <strong>BØGESKOV</strong></li>
            <li><strong>-.-.</strong> (Lang–Kort–Lang–Kort) &rarr; Stikord: <strong>CYKELLYGTEN</strong></li>
            <li>${lang === "da" ? "Forholdsordre ved tysk øvelse: Afblæs sprængningen ved Hatting-viadukten, gem de 50 kg ved Korning Kirkegård, og vær forbi Bredal inden braget kl. 00.30." : "Standing order on German drill: Abort at Hatting viaduct, cache the 50 kg at Korning Churchyard, and pass Bredal before the 00:30 blast."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Registrér kontaktmandens modtagne stikord og det ubelyste skjulested til sækkene ved Korning Kirkegård."
          : "Record the contact's flashed keyword and the unlit cache spot at Korning Churchyard."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m4-kw-inp" class="code-input" value="${state.keywordInput}" placeholder="${lang === "da" ? "Modtaget stikord..." : "Received keyword..."}">
          <select id="m4-wall-sel" class="room-select">
            <option value="SOUTH_GATE" ${state.wallChoice === "SOUTH_GATE" ? "selected" : ""}>${lang === "da" ? "Sydlågen ved landevejen" : "South gate by road"}</option>
            <option value="NORTH_WALL" ${state.wallChoice === "NORTH_WALL" ? "selected" : ""}>${lang === "da" ? "Gravstenen ved Nordmuren" : "Gravestone by North Wall"}</option>
            <option value="BELL_TOWER" ${state.wallChoice === "BELL_TOWER" ? "selected" : ""}>${lang === "da" ? "Åben plads foran våbenhus" : "Open porch square"}</option>
          </select>
          <button type="button" id="btn-m4-loft-s1" class="btn btn-primary">${lang === "da" ? "BEKRÆFT STIKORD & DEPOT" : "CONFIRM KEYWORD & CACHE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "OBSERVATION VED HATTING & KORNING KIRKEGÅRD" : "RECON AT HATTING & KORNING CHURCHYARD"}</span>
          <div style="margin:6px 0 10px 0;">
            <span id="m4-morse-lamp" class="morse-lamp"></span>
            <button type="button" id="btn-m4-flash" class="btn btn-sm btn-muted">${lang === "da" ? "Afspil lyssignal fra grøftekanten" : "Play roadside flash signal"}</button>
          </div>
          <ul class="intel-list">
            <li>${lang === "da" ? "Ved Korning Kirkegård fejer tyske billygter ind over Sydlågen og våbenhuset, mens den svære gravsten ved Nordmuren ligger i tæt skygge." : "At Korning Churchyard German headlights sweep the South Gate and porch, leaving only the heavy gravestone by the North Wall in deep shadow."}</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Fastlæg Søncksens cykelholds tre nat-etaper i den rette rækkefølge."
          : "Order Søncksen's cyclist team's three night stages in proper sequence."}</p>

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
        ? "Hatting-aktionen er afblæst i tide, og de 50 kg ligger skjult i mørket ved Nordmuren i Korning."
        : "The Hatting blast is aborted in time and the 50 kg lies hidden by the North Wall at Korning."}</p>`}
    </div>

    ${renderStageLockCard(4, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • STIGNINGEN I BÆLGMØRKET VED TIRSBAEK" : "STAGE 2 • CLIMB IN PITCH DARKNESS AT TIRSBAEK"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVRIDERKORT • SKRÆNTEN FRA NORDMUNDINGEN" : "FORESTER MAP • SLOPE FROM NORTH MOUTH"}</span>
          <p style="margin:0 0 8px 0;">${lang === "da"
            ? "Mod syd og vest falder terrænet stejlt ned i lavningen med brombærkrat og røgen fra den tændte lunte. Optræk gennem skoven:"
            : "South and West drop sharply into the bramble hollow toward the smoking fuse. Ascent route through the woods:"}</p>
          <ul class="intel-list">
            <li><strong>1. stræk:</strong> Stik <strong>NORD (N)</strong> op på bøgeryggen.</li>
            <li><strong>2. stræk:</strong> Drej mod <strong>ØST (E)</strong> uden om kløften.</li>
            <li><strong>3. stræk:</strong> Stik <strong>NORD (N)</strong> op til den høje skovsti.</li>
            <li><strong>4. stræk:</strong> Fortsæt <strong>NORDØST (NE)</strong> over skovdiget ud til vejen.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Registrér opsamlingsvejen oven for skovdiget, så snart folkene fra stenkisten er kommet fri af skrænten."
          : "Log the rendezvous road above the forest dike once the culvert team clears the slope."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m4-road-inp" class="code-input" value="${state.arrivalCode}" placeholder="${lang === "da" ? "Vejnavn oven for diget..." : "Road name above dike..."}">
          <button type="button" id="btn-m4-s2-loft" class="btn btn-primary">${lang === "da" ? "BEKRÆFT OPSAMLINGSVEJ" : "CONFIRM RENDEZVOUS ROAD"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Lunten syder i mørket bag jer, og trætoppene spærrer for ethvert stjerneskær. Bevæg jer gennem skovterrænet i fire stræk op til skovdiget."
          : "The fuse hisses in the darkness behind you beneath a pitch-black canopy. Move through the woodland in four legs up to the forest dike."}</p>

        <div class="compass-pad">
          <button type="button" class="compass-btn" data-dir-step="NW">NW</button>
          <button type="button" class="compass-btn" data-dir-step="N">N</button>
          <button type="button" class="compass-btn" data-dir-step="NE">NE</button>
          <button type="button" class="compass-btn" data-dir-step="W">W</button>
          <button type="button" class="compass-btn" data-dir-step="S">S</button>
          <button type="button" class="compass-btn" data-dir-step="E">E</button>
        </div>

        <div class="step-trail">
          ${lang === "da" ? "Tilbagelagte stræk:" : "Legs taken:"}
          <strong>${state.blindSteps.length ? state.blindSteps.join(" → ") : (lang === "da" ? "(ved Nordmundingen)" : "(at North Mouth)")}</strong>
        </div>

        <div style="margin-top:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <button type="button" id="btn-m4-lamp" class="btn btn-sm btn-muted">${lang === "da" ? "🔦 Tænd lommelygte" : "🔦 Switch on flashlight"}</button>
          <button type="button" id="btn-m4-rst" class="btn btn-sm btn-muted">${lang === "da" ? "Nulstil stræk" : "Reset legs"}</button>
          <button type="button" id="btn-m4-s2-sieg" class="btn btn-primary">${lang === "da" ? "KRYDS SKOVDIGET" : "CROSS FOREST DIKE"}</button>
        </div>
      `) : `<p class="solved-note">${lang === "da"
        ? "Kl. 00.30 flænger braget natten, og skærver og grene hagler gennem trætoppene, idet I kaster jer over skovdiget ud ved vejskiltet på Assendrupvejen."
        : "At 00:30 the blast rips through the night and stone debris rains through the canopy just as you vault the forest dike beside the road sign on Assendrupvej."}</p>`}
    </div>` : ""}
  </div>`;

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
          ? "Stikordet eller skjulestedet ved kirkegården er ikke sikkert."
          : "Keyword or churchyard cache location is unsafe.");
      }
    });
  }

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
          ? "Etapernes rækkefølge udsætter cykelholdet for tyskernes afspærring."
          : "Stage sequence exposes the cyclists to German roadblocks.");
      }
    });
  }

  bindStageLockCard(container, 4, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
  });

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
          ? "Vejnavnet stemmer ikke med udgangen oven for Tirsbæk Skov."
          : "Road name does not match the exit above Tirsbæk Woods.");
      }
    });
  }

  container.querySelectorAll("[data-dir-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = btn.getAttribute("data-dir-step");
      if (d === "S" || d === "W") {
        state.blindSteps = [];
        save();
        showNotice(lang === "da"
          ? "Skråningen gled under fødderne ned i brombærkrattet mod den osende lunte – tilbage ved Nordmundingen!"
          : "You slid downhill into the brambles toward the smoking fuse — back at North Mouth!");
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
        ? "Lyskeglen røbede jer mellem stammerne – tyske vagtskud smældede! Tilbage ved Nordmundingen."
        : "The flashlight beam gave you away among the trees — German shots rang out! Back at North Mouth.");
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
          ? "I ramte tæt underskov uden gennemslip i mørket – tilbage ved Nordmundingen."
          : "Blocked by dense undergrowth in the dark — back at North Mouth.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
