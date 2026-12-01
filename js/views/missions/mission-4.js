import { showNotice } from "../../app.js";
import { addPenaltySeconds } from "../../game-timer.js";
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
  const storageKey = `svovlkridt_m4_v28_${char.id}`;

  const state = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify({
    aliasInput: "",
    wallChoice: "SOUTH_GATE",
    trainKwInput: "",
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
        <strong>${lang === "da" ? "TRIN 1 • HATTING-KONTAKTEN, MORSESIGNALET & DE 50 KG" : "STAGE 1 • THE HATTING CONTACT, MORSE SIGNAL & THE 50 KG"}</strong>
        ${state.myS1Solved ? `<span class="badge-ok">${lang === "da" ? "KLAR" : "READY"}</span>` : ""}
      </div>

      ${!state.myS1Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "TELEGRAF-NØGLE • MORSEALFABET (UDDRAG)" : "TELEGRAPH KEY • MORSE ALPHABET (EXCERPT)"}</span>
          <p style="margin:0 0 6px 0;font-size:0.82rem;color:#4a463d;">${lang === "da"
            ? "Kort blink = prik (.) • Langt blink = streg (-)"
            : "Short flash = dot (.) • Long flash = dash (-)"}</p>
          <div class="morse-key-grid">
            ${missionData.morseAlphabetRef.map((m) => `
              <div class="morse-key-cell"><strong>${m.ch}</strong><span>${m.code}</span></div>
            `).join("")}
          </div>
        </div>

        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "BYLEDELSENS KONTAKTLISTE • TOGANKOMST VED HATTING" : "RESISTANCE CONTACT SHEET • TRAIN ARRIVAL AT HATTING"}</span>
          <ul class="intel-list">
            ${missionData.contactLedger.map((c) => `
              <li><strong>Dæknavn ${c.alias}:</strong> ${lang === "da" ? `Stikord fra toget: <strong>"${c.trainPass}"</strong>` : `Spoken train password: <strong>"${c.trainPass}"</strong>`} — ${pick(c.protocol)}</li>
            `).join("")}
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Afkod kontaktmandens morsesignal på fire bogstaver fra grøftekanten ved Hatting, og registrér både hans dæknavn og det ubelyste skjulested på Korning Kirkegård."
          : "Decode the four-letter Morse signal flashed from the ditch at Hatting, and log both the contact's alias and the unlit cache spot at Korning Churchyard."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m4-alias-inp" class="code-input" value="${state.aliasInput}" placeholder="${lang === "da" ? "Afkodet dæknavn (4 bogst.)" : "Decoded alias (4 letters)"}">
          <select id="m4-wall-sel" class="room-select">
            <option value="SOUTH_GATE" ${state.wallChoice === "SOUTH_GATE" ? "selected" : ""}>${lang === "da" ? "Sydlågen ved landevejen" : "South gate by road"}</option>
            <option value="NORTH_WALL" ${state.wallChoice === "NORTH_WALL" ? "selected" : ""}>${lang === "da" ? "Gravstenen ved Nordmuren" : "Gravestone by North Wall"}</option>
            <option value="BELL_TOWER" ${state.wallChoice === "BELL_TOWER" ? "selected" : ""}>${lang === "da" ? "Åben plads foran våbenhus" : "Open porch square"}</option>
          </select>
          <button type="button" id="btn-m4-loft-s1" class="btn btn-primary">${lang === "da" ? "BEKRÆFT KONTAKT & DEPOT" : "CONFIRM CONTACT & CACHE"}</button>
        </div>
      ` : `
        <div class="intel-dossier field-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "FELTRAPPORT • HATTING LANDEVEJ & KORNING KIRKEGÅRD" : "FIELD REPORT • HATTING ROAD & KORNING CHURCHYARD"}</span>
          <ul class="intel-list">
            <li>${lang === "da" ? "Tyske soldater på natøvelse visiterer pludselig vejfarende ved Hatting. Fra grøftekanten afgiver kontaktmanden fra toget sit dæknavn på 4 bogstaver med afskærmet lommelampe, før han mødes kort med Søncksen til stikordet." : "German troops on night maneuvers suddenly search travelers near Hatting. From the ditch, the train contact flashes his 4-letter alias with a hooded lamp before exchanging the spoken password with Søncksen."}</li>
            <li>${lang === "da" ? "Ved Korning Kirkegård fejer tyske billygter hen over Sydlågen og våbenhuset, mens den svære gravsten ved Nordmuren ligger i tæt skygge." : "At Korning Churchyard German headlights sweep the South Gate and porch, leaving only the heavy gravestone by the North Wall in deep shadow."}</li>
          </ul>

          <div class="morse-box">
            <div class="morse-stage-row">
              <div class="morse-lamp-housing">
                <span id="m4-morse-lamp" class="morse-lamp-big"></span>
                <span id="m4-morse-status" class="morse-progress-pill">${lang === "da" ? "Lygte slukket (4 bogstaver)" : "Lamp off (4 letters)"}</span>
              </div>
              <button type="button" id="btn-m4-flash-all" class="btn btn-sm btn-primary">${lang === "da" ? "Afspil hele morsesignalet" : "Play full Morse signal"}</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
              ${[0, 1, 2, 3].map((idx) => `
                <button type="button" class="btn btn-sm btn-muted" data-flash-letter="${idx}">
                  ${lang === "da" ? `Blink bogstav ${idx + 1}` : `Flash letter ${idx + 1}`}
                </button>
              `).join("")}
            </div>
          </div>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Anfør stikordet, som manden fra toget skal sige ved mødet, hvis aktionen skal gennemføres, og læg cykelholdets tre nat-etaper i den rette rækkefølge inden dobbeltsprængningens klokkeslæt."
          : "Enter the spoken password required from the train contact, and order the cyclist team's three night stages ahead of the coordinated blast hour."}</p>

        <div class="sortable-list" style="margin-bottom:12px;">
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

        <div class="dispatch-controls">
          <input type="text" id="m4-trainkw-inp" class="code-input" value="${state.trainKwInput}" placeholder="${lang === "da" ? "Stikord fra toget..." : "Spoken train password..."}">
          <button type="button" id="btn-m4-sieg-s1" class="btn btn-primary">${lang === "da" ? "STIKORD & CYKELRUTE" : "LOCK PASSWORD & ROUTE"}</button>
        </div>
      `) : `
        <div>
          <p class="solved-note">${isLofting
            ? (lang === "da"
              ? "Kontaktmanden 'Bøgh' er identificeret, og de 50 kg er registreret skjult bag gravstenen ved Nordmuren på Korning Kirkegård."
              : "Contact 'Bøgh' identified and the 50 kg logged hidden behind the North Wall gravestone at Korning Churchyard.")
            : (lang === "da"
              ? "Uden stikordet 'pølsepind' er Hatting afblæst, sækkene gemt ved Korning Kirkegård, og cykelholdet passerer Bredal før braget ved Tirsbæk kl. 00.30."
              : "On password 'pølsepind', Hatting is aborted, sacks hidden at Korning Churchyard, and the cyclists pass Bredal ahead of the 00:30 Tirsbæk blast.")}</p>

          <div class="solved-dossier-recap">
            ${isLofting
              ? (lang === "da"
                ? `<strong>Kontakt "BØGH" (Hatting):</strong> Stikord fra toget: <strong>PØLSEPIND</strong> • Rækkefølge: 1. Afblæs ved Hatting-viadukten → 2. Skjul 50 kg ved Korning Kirkegård → 3. Cykl forbi Bredal før kl. 00.30.`
                : `<strong>Contact "BØGH" (Hatting):</strong> Spoken password: <strong>PØLSEPIND</strong> • Sequence: 1. Abort Hatting → 2. Hide 50 kg at Korning → 3. Pass Bredal before 00:30.`)
              : (lang === "da"
                ? `<strong>Observation fra Hatting &amp; Korning:</strong> Morsesignal på 4 bogstaver (B-Ø-G-H) • Kun <strong>Gravstenen ved Nordmuren</strong> på Korning Kirkegård ligger i mørke.`
                : `<strong>Hatting &amp; Korning Recon:</strong> 4-letter Morse flash (B-Ø-G-H) • Only <strong>Gravestone by North Wall</strong> at Korning lies in shadow.`)}
            ${!state.stage2Unlocked ? `<div style="margin-top:6px;">
              <button type="button" id="btn-m4-reopen-s1" class="reopen-link-btn">${lang === "da" ? "Åbn Trin 1-detaljer igen" : "Reopen Stage 1 view"}</button>
            </div>` : ""}
          </div>
        </div>
      `}
    </div>

    ${renderStageLockCard(4, state.myS1Solved, state.stage2Unlocked, s2Code, char.id, lang)}

    ${state.myS1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.myS2Solved ? "phase-solved" : ""}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === "da" ? "TRIN 2 • KL. 00.30 VED TIRSBAEK: FLUGTEN I BÆLGMØRKE" : "STAGE 2 • 00:30 AT TIRSBAEK: ESCAPE IN PITCH DARKNESS"}</strong>
        ${state.myS2Solved ? `<span class="badge-ok">${lang === "da" ? "LØST" : "SOLVED"}</span>` : ""}
      </div>

      ${!state.myS2Solved ? (isLofting ? `
        <div class="intel-dossier">
          <span class="intel-dossier-title">${lang === "da" ? "SKOVRIDERKORT • SKRÆNTEN FRA NORDMUNDINGEN VED TIRSBAEK" : "FORESTER MAP • SLOPE FROM TIRSBAEK NORTH MOUTH"}</span>
          <p style="margin:0 0 8px 0;">${lang === "da"
            ? "Mens cykelholdet er nået forbi Bredal, er lunten nu tændt i Tirsbæk-tunnelen! Mod syd og vest falder terrænet stejlt ned i lavningen med brombærkrat og osen fra lunten. Optræk gennem skoven:"
            : "With the cyclists clear of Bredal, the fuse is now lit inside the Tirsbæk culvert! South and West drop into the bramble hollow toward the smoking fuse. Ascent route through the woods:"}</p>
          <ul class="intel-list">
            <li><strong>1. stræk:</strong> Stik <strong>NORD (N)</strong> op på bøgeryggen.</li>
            <li><strong>2. stræk:</strong> Drej mod <strong>ØST (E)</strong> uden om kløften.</li>
            <li><strong>3. stræk:</strong> Stik <strong>NORD (N)</strong> op til den høje skovsti.</li>
            <li><strong>4. stræk:</strong> Fortsæt <strong>NORDØST (NE)</strong> over skovdiget ud til vejen.</li>
          </ul>
        </div>

        <p class="small-instrux">${lang === "da"
          ? "Registrér opsamlingsvejen oven for skovdiget, så snart folkene fra tunnelen er kommet fri af skrænten."
          : "Log the rendezvous road above the forest dike once the culvert team clears the slope."}</p>

        <div class="dispatch-controls">
          <input type="text" id="m4-road-inp" class="code-input" value="${state.arrivalCode}" placeholder="${lang === "da" ? "Vejnavn oven for diget..." : "Road name above dike..."}">
          <button type="button" id="btn-m4-s2-loft" class="btn btn-primary">${lang === "da" ? "BEKRÆFT OPSAMLINGSVEJ" : "CONFIRM RENDEZVOUS ROAD"}</button>
        </div>
      ` : `
        <p class="small-instrux">${lang === "da"
          ? "Samtidig ved Tirsbæk syder lunten i mørket bag jer, og trætoppene spærrer for ethvert stjerneskær. Bevæg jer gennem skovterrænet i fire stræk op til skovdiget inden slaget 00.30."
          : "Meanwhile at Tirsbæk, the fuse hisses behind you beneath a pitch-black canopy. Climb through the woodland in four legs up to the forest dike before 00:30."}</p>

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
        ? "Præcis kl. 00.30 flænger kæmpebraget fra de 350 kg natten over Vejle Fjord, og skærver og grene hagler gennem trætoppene, idet I kaster jer over skovdiget ud ved vejskiltet på Assendrupvejen."
        : "At 00:30 sharp the massive blast from the 350 kg rips across Vejle Fjord as stone debris rains through the canopy just as you vault the forest dike beside the road sign on Assendrupvej."}</p>`}
    </div>` : ""}
  </div>`;

  // Reopen Stage 1 button
  const reopenBtn = container.querySelector("#btn-m4-reopen-s1");
  if (reopenBtn) {
    reopenBtn.addEventListener("click", () => {
      state.myS1Solved = false;
      save();
    });
  }

  // Real Multi-Letter Morse Player (Dot = 230ms, Dash = 720ms, Symbol gap = 240ms, Letter gap = 950ms)
  const lampEl = container.querySelector("#m4-morse-lamp");
  const statusEl = container.querySelector("#m4-morse-status");

  const runMorseTimeline = (lettersToPlay, startNumber = 1, totalCount = 4) => {
    if (!lampEl || !statusEl) return;
    stopMorse();
    lampEl.classList.remove("lit");

    const timeline = [];
    lettersToPlay.forEach((item, lIdx) => {
      const dispNum = startNumber + lIdx;
      item.symbols.forEach((sym, sIdx) => {
        const dur = sym === "-" ? 720 : 230;
        timeline.push({
          dur,
          lit: true,
          label: lang === "da" ? `Bogstav ${dispNum} af ${totalCount}` : `Letter ${dispNum} of ${totalCount}`
        });
        if (sIdx < item.symbols.length - 1) {
          timeline.push({
            dur: 250,
            lit: false,
            label: lang === "da" ? `Bogstav ${dispNum} af ${totalCount}` : `Letter ${dispNum} of ${totalCount}`
          });
        }
      });
      if (lIdx < lettersToPlay.length - 1) {
        timeline.push({
          dur: 980,
          lit: false,
          label: lang === "da" ? "— Mellemrum —" : "— Letter pause —"
        });
      }
    });

    timeline.push({
      dur: 350,
      lit: false,
      label: lang === "da" ? "Signal afsluttet" : "Signal complete"
    });

    let stepIdx = 0;
    const tick = () => {
      if (stepIdx >= timeline.length) {
        lampEl.classList.remove("lit");
        return;
      }
      const cur = timeline[stepIdx++];
      lampEl.classList.toggle("lit", cur.lit);
      statusEl.textContent = cur.label;
      morseTimer = setTimeout(tick, cur.dur);
    };
    tick();
  };

  const flashAllBtn = container.querySelector("#btn-m4-flash-all");
  if (flashAllBtn) {
    flashAllBtn.addEventListener("click", () => {
      runMorseTimeline(missionData.morseWordLetters, 1, missionData.morseWordLetters.length);
    });
  }

  container.querySelectorAll("[data-flash-letter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-flash-letter"));
      const item = missionData.morseWordLetters[idx];
      if (item) {
        runMorseTimeline([item], idx + 1, missionData.morseWordLetters.length);
      }
    });
  });

  // Lofting Stage 1
  const loftS1 = container.querySelector("#btn-m4-loft-s1");
  if (loftS1) {
    loftS1.addEventListener("click", () => {
      const al = (container.querySelector("#m4-alias-inp").value || "").trim();
      const wall = container.querySelector("#m4-wall-sel").value;
      state.aliasInput = al;
      state.wallChoice = wall;
      if (matchesCode(al, ["BØGH", "BOEGH", "BOGH"]) && wall === missionData.correctCacheWall) {
        state.myS1Solved = true;
        save();
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Dæknavnet fra morsesignalet eller skjulestedet ved Korning Kirkegård stemmer ikke."
          : "Decoded Morse alias or churchyard cache spot does not match.");
      }
    });
  }

  // Siegumfeldt Stage 1 sort + train password
  container.querySelectorAll("[data-move-rt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tmInp = container.querySelector("#m4-trainkw-inp");
      if (tmInp) state.trainKwInput = tmInp.value;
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
      const kw = (container.querySelector("#m4-trainkw-inp").value || "").trim();
      state.trainKwInput = kw;
      const kwOk = matchesCode(kw, ["PØLSEPIND", "POELSEPIND"]);
      const orderOk = missionData.correctRouteOrder.every((id, i) => state.routeOrder[i] === id);
      if (kwOk && orderOk) {
        state.myS1Solved = true;
        save();
      } else if (!kwOk) {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Stikordet passer ikke til den kontaktmand, der morsede fra grøftekanten."
          : "Spoken train password does not match the contact who flashed from the ditch.");
      } else {
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Etapernes rækkefølge udsætter cykelholdet for tyskernes øvelse eller Tirsbæk-braget kl. 00.30."
          : "Stage sequence exposes the cyclists to the German drill or the 00:30 blast.");
      }
    });
  }

  bindStageLockCard(container, 4, state.myS1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === "da" ? "Feltkoden er ufuldstændig eller ukorrekt." : "Field code incomplete or invalid.");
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
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "Vejnavnet stemmer ikke med udgangen oven for Tirsbæk Skov."
          : "Road name does not match the exit above Tirsbæk Woods.");
      }
    });
  }

  // Siegumfeldt Stage 2
  container.querySelectorAll("[data-dir-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = btn.getAttribute("data-dir-step");
      if (d === "S" || d === "W") {
        state.blindSteps = [];
        save();
        addPenaltySeconds(60);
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
      addPenaltySeconds(60);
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
        addPenaltySeconds(60);
        showNotice(lang === "da"
          ? "I ramte tæt underskov uden gennemslip i mørket – tilbage ved Nordmundingen."
          : "Blocked by dense undergrowth in the dark — back at North Mouth.");
      }
    });
  }

  if (state.myS1Solved && state.myS2Solved) onComplete();
}
