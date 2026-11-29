// js/views/missions/mission-2.js
import { showNotice } from '../../app.js';
import { getLang, pick } from '../../i18n.js';
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from '../../stage-gate.js';

export function initMission2(container, char, missionData, onComplete) {
    const lang = getLang();
    const s2Code = deriveStageCode(2, 'SANDFILTER');
    let state = JSON.parse(localStorage.getItem('svovlkridt_m2_state') || JSON.stringify({
        chamberId: null,
        allocTirsbaek: 300,
        allocHatting: 100,
        stage1Solved: false,
        stage2Unlocked: false,
        callTime:  `18:00`,
        callDistrict:  `1`,
        callCode:  ``,
        stage2Solved: false
    }));

    const save = () => {
        localStorage.setItem('svovlkridt_m2_state', JSON.stringify(state));
        initMission2(container, char, missionData, onComplete);
    };

    container.innerHTML = `
        <div class="asymmetric-playfield">
            <div class="phase-card ${state.stage1Solved ? 'phase-solved' : ''}">
                <div class="phase-title-bar">
                    <strong>${lang === 'da' ? 'TRIN 1 • SANDFILTERET VED DEN JYSKE IDRÆTSSKOLE' : 'STAGE 1 • SAND FILTER AT DEN JYSKE IDRÆTSSKOLE'}</strong>
                    ${state.stage1Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                </div>

                ${!state.stage1Solved ? `
                    <p class="small-instrux">${lang === 'da'
                        ? '400 kg pulverformet trotyl ankommer pr. bane som "svovlkridt". Efter aftale mellem Løfting og forstander Svend Aage Thomsen lægges ladningen i Idrætsskolens rensningsanlæg/sandfilter og fordeles til Tirsbæk og Hatting.'
                        : '400 kg powdered TNT arrives by rail as "sulphur chalk". By arrangement between Løfting and Principal Svend Aage Thomsen, it goes into the sports school sand filter and is split for Tirsbæk and Hatting.'}</p>

                    <div class="choice-stack">
                        ${missionData.filterChambers.map(c => `
                            <button type="button" class="toggle-option-btn ${state.chamberId === c.id ? 'active' : ''}" data-chamber-id="${c.id}">
                                <strong>${pick(c.name)}</strong>
                                <small>${pick(c.status)}</small>
                            </button>
                        `).join('')}
                    </div>

                    <div class="slider-pair" style="margin-top: 12px;">
                        <label>${lang === 'da' ? 'Ladning til Tirsbæk-slæden (kg):' : 'Allocation for Tirsbæk sled (kg):'} <strong>${state.allocTirsbaek} kg</strong>
                            <input type="range" id="m2-tirs" min="0" max="400" step="50" value="${state.allocTirsbaek}">
                        </label>
                        <label>${lang === 'da' ? 'Ladning til Hatting-gruppen (kg):' : 'Allocation for Hatting group (kg):'} <strong>${state.allocHatting} kg</strong>
                            <input type="range" id="m2-hatt" min="0" max="400" step="50" value="${state.allocHatting}">
                        </label>
                    </div>

                    <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
                        <button type="button" id="btn-m2-s1" class="btn btn-primary">${lang === 'da' ? 'SIKR DEPOTET PÅ IDRÆTSSKOLEN' : 'SECURE DEPOT AT IDRÆTSSKOLEN'}</button>
                    </div>
                ` : `
                    <p class="solved-note">${lang === 'da'
                        ? `350 kg ligger klar til Tirsbæk og 50 kg til Hatting i det tørre sandfilter ved Idrætsskolen. Feltkode til Trin 2: ${s2Code}`
                        : `350 kg set for Tirsbæk and 50 kg for Hatting in the dry sand filter at Idrætsskolen. Field code for Stage 2: ${s2Code}`}</p>
                `}
            </div>

            ${renderStageLockCard(2, state.stage1Solved, state.stage2Unlocked, lang, () => {
                state.stage2Unlocked = true;
                save();
            })}

            ${state.stage1Solved && state.stage2Unlocked ? `
                <div class="phase-card fade-in ${state.stage2Solved ? 'phase-solved' : ''}" style="margin-top: 14px;">
                    <div class="phase-title-bar">
                        <strong>${lang === 'da' ? 'TRIN 2 • FALSK ANMELDELSE & POLITIETS SALATFAD' : 'STAGE 2 • FALSE CALL & POLICE VAN'}</strong>
                        ${state.stage2Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                    </div>

                    ${!state.stage2Solved ? `
                        <p class="small-instrux">${lang === 'da'
                            ? 'Frank Leo Larsen ringer efter politibilen under påskud af berusede folk i skoven. Kun betjentene Kaj Mortensen og Rødkjær-Jensen er indviede. Indstil tidspunkt, distrikt og hændelseskode fra vagtskemaet.'
                            : 'Frank Leo Larsen calls for the police van claiming drunkards in the woods. Only officers Kaj Mortensen and Rødkjær-Jensen are in on the plan. Set call time, district and incident code.'}</p>

                        <div class="schedule-cards">
                            ${missionData.policeShifts.map(sh => `
                                <div class="schedule-row-card">
                                    <strong>${sh.time} • Distrikt ${sh.district} • Kode ${sh.code}</strong> — ${sh.officers}
                                </div>
                            `).join('')}
                        </div>

                        <div class="dispatch-controls" style="margin-top: 12px;">
                            <select id="m2-time" class="room-select">
                                <option value="18:00" ${state.callTime === '18:00' ? 'selected' : ''}>18:00</option>
                                <option value="20:00" ${state.callTime === '20:00' ? 'selected' : ''}>20:00</option>
                                <option value="22:00" ${state.callTime === '22:00' ? 'selected' : ''}>22:00</option>
                            </select>
                            <select id="m2-dist" class="room-select">
                                <option value="1" ${state.callDistrict === '1' ? 'selected' : ''}>Distrikt 1</option>
                                <option value="2" ${state.callDistrict === '2' ? 'selected' : ''}>Distrikt 2</option>
                            </select>
                            <input type="text" id="m2-code" maxlength="2" value="${state.callCode}" placeholder="Kode (f.eks. 08)" class="code-input">
                            <button type="button" id="btn-m2-s2" class="btn btn-primary">${lang === 'da' ? 'SEND ANMELDELSE' : 'PLACE CALL'}</button>
                        </div>
                    ` : `
                        <p class="solved-note">${lang === 'da'
                            ? 'Mortensen og Rødkjær-Jensen rykker ud i salatfadet kl. 20 og kører de 350 kg til Tirsbæk.'
                            : 'Mortensen and Rødkjær-Jensen dispatch the police van at 20:00 and haul the 350 kg to Tirsbæk.'}</p>
                    `}
                </div>
            ` : ''}
        </div>
    `;

    container.querySelectorAll('[data-chamber-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.chamberId = btn.getAttribute('data-chamber-id');
            save();
        });
    });

    const tirsSl = container.querySelector('#m2-tirs');
    const hattSl = container.querySelector('#m2-hatt');
    if (tirsSl) tirsSl.addEventListener('input', () => { state.allocTirsbaek = Number(tirsSl.value); save(); });
    if (hattSl) hattSl.addEventListener('input', () => { state.allocHatting = Number(hattSl.value); save(); });

    const s1Btn = container.querySelector('#btn-m2-s1');
    if (s1Btn) {
        s1Btn.addEventListener('click', () => {
            const total = state.allocTirsbaek + state.allocHatting;
            if (
                state.chamberId === missionData.correctChamberId &&
                state.allocTirsbaek === missionData.tirsbaekKg &&
                state.allocHatting === missionData.hattingKg &&
                total === 400
            ) {
                state.stage1Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Depotfordelingen stemmer ikke med sækkenes fugtsikkerhed og vægt."
                    :  `Depot allocation does not match dry storage and sack weights.`);
            }
        });
    }

    bindStageLockCard(container, 2, state.stage1Solved, state.stage2Unlocked, s2Code, lang, () => {
        state.stage2Unlocked = true;
        save();
    }, () => {
        showNotice(lang === 'da' ? "Forkert feltkode til Trin 2." :  `Wrong Stage 2 field code.`);
    });

    const s2Btn = container.querySelector('#btn-m2-s2');
    if (s2Btn) {
        s2Btn.addEventListener('click', () => {
            const tVal = container.querySelector('#m2-time').value;
            const dVal = container.querySelector('#m2-dist').value;
            const cVal = container.querySelector('#m2-code').value.trim();
            if (
                tVal === missionData.correctDispatch.time &&
                dVal === missionData.correctDispatch.district &&
                cVal === missionData.correctDispatch.code
            ) {
                state.stage2Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Forkert vagthold eller kode – den forkerte vogn ville vække mistanke."
                    :  `Wrong shift or code — the wrong patrol would draw suspicion.`);
            }
        });
    }

    if (state.stage1Solved && state.stage2Solved) {
        onComplete();
    }
}
