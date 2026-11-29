// js/views/missions/mission-5.js
import { showNotice } from '../../app.js';
import { getLang, pick } from '../../i18n.js';
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from '../../stage-gate.js';

let activeAudioCtx = null;
let audioIntervalId = null;

function stopTrainAudio() {
    if (audioIntervalId) {
        clearInterval(audioIntervalId);
        audioIntervalId = null;
    }
    if (activeAudioCtx) {
        try { activeAudioCtx.close(); } catch {}
        activeAudioCtx = null;
    }
}

function playTrainCadence(train) {
    stopTrainAudio();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    activeAudioCtx = new AudioCtx();

    const pulse = () => {
        if (!activeAudioCtx) return;
        const now = activeAudioCtx.currentTime;
        const osc = activeAudioCtx.createOscillator();
        const gain = activeAudioCtx.createGain();
        osc.type = train.heavy ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(train.baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(36, train.baseFreq * 0.65), now + 0.14);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(train.heavy ? 0.16 : 0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

        osc.connect(gain);
        gain.connect(activeAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
    };

    pulse();
    audioIntervalId = setInterval(pulse, train.cadenceMs);
}

export function initMission5(container, char, missionData, onComplete) {
    const lang = getLang();
    const s2Code = deriveStageCode(5, 'MAILTRAIN');
    let state = JSON.parse(localStorage.getItem('svovlkridt_m5_state') || JSON.stringify({
        selectedHeavyId: null,
        stage1Solved: false,
        stage2Unlocked: false,
        mailAborted: false,
        armedOnHeavy: false,
        stage2Solved: false
    }));

    const save = () => {
        localStorage.setItem('svovlkridt_m5_state', JSON.stringify(state));
        initMission5(container, char, missionData, onComplete);
    };

    container.innerHTML = `
        <div class="asymmetric-playfield">
            <div class="phase-card ${state.stage1Solved ? 'phase-solved' : ''}">
                <div class="phase-title-bar">
                    <strong>${lang === 'da' ? 'TRIN 1 • SKIFTELISTER & KØREPLAN I MØRKET' : 'STAGE 1 • YARD NOTES & NIGHT SCHEDULE'}</strong>
                    ${state.stage1Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                </div>

                ${!state.stage1Solved ? `
                    <p class="small-instrux">${lang === 'da'
                        ? 'Bennike er taget nordpå. Stationsforstanderen tør ikke sige direkte, hvornår de tyske tog kører, men underordnet bane-personale og flyver-meldinger giver spor. Udpeg hvilket tog der er den tunge militærtransport.'
                        : 'Bennike has gone north. The stationmaster cannot state German train times directly, but junior rail staff and air alerts give clues. Identify the heavy military transport.'}</p>

                    <div class="schedule-cards">
                        ${missionData.railLogClues.map(c => `<div class="schedule-row-card">${pick(c.text)}</div>`).join('')}
                    </div>

                    <div class="choice-stack" style="margin-top: 10px;">
                        ${missionData.trains.map(tr => `
                            <button type="button" class="toggle-option-btn ${state.selectedHeavyId === tr.id ? 'active' : ''}" data-train-pick="${tr.id}">
                                <strong>${pick(tr.name)}</strong>
                                <small>${tr.axles} aksler • ${lang === 'da' ? 'Aksel-interval' : 'Axle interval'}: ${tr.cadenceMs} ms</small>
                            </button>
                        `).join('')}
                    </div>

                    <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
                        <button type="button" id="btn-m5-s1" class="btn btn-primary">${lang === 'da' ? 'BEKRÆFT MÅLPROFIL' : 'CONFIRM TARGET PROFILE'}</button>
                    </div>
                ` : `
                    <p class="solved-note">${lang === 'da'
                        ? `Målprofil fastlagt: kun det tunge militærtog skal udløse trykladningen. Feltkode til Trin 2: ${s2Code}`
                        : `Target profile set: trigger pressure charge only for heavy troop train. Field code for Stage 2: ${s2Code}`}</p>
                `}
            </div>

            ${renderStageLockCard(5, state.stage1Solved, state.stage2Unlocked, lang, () => {
                state.stage2Unlocked = true;
                save();
            })}

            ${state.stage1Solved && state.stage2Unlocked ? `
                <div class="phase-card fade-in ${state.stage2Solved ? 'phase-solved' : ''}" style="margin-top: 14px;">
                    <div class="phase-title-bar">
                        <strong>${lang === 'da' ? 'TRIN 2 • LYT VED SKINNEN & TRYKLADNINGEN' : 'STAGE 2 • LISTEN AT THE RAIL & PRESSURE CHARGE'}</strong>
                        ${state.stage2Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                    </div>

                    ${!state.stage2Solved ? `
                        <p class="small-instrux">${lang === 'da'
                            ? 'Lyt til skinnens lyd på hvert tog i natten. Slå trykladningen FRA (afsikret) på det lette posttog, og armér trykladningen på det tunge tog.'
                            : 'Listen to the rail sound for each approaching train. Disarm/abort for the light mail train, and arm the pressure charge for the heavy train.'}</p>

                        <div class="choice-stack">
                            ${missionData.trains.map(tr => `
                                <div class="audio-train-row">
                                    <button type="button" class="btn btn-sm btn-muted" data-play-train="${tr.id}">🔊 ${pick(tr.name)}</button>
                                    <button type="button" class="btn btn-sm btn-muted" data-disarm-train="${tr.id}">${lang === 'da' ? 'Slå fra (posttog)' : 'Disarm (mail)'}</button>
                                    <button type="button" class="btn btn-sm btn-primary" data-arm-train="${tr.id}">${lang === 'da' ? 'Slå til (tungt tog)' : 'Arm (heavy)'}</button>
                                </div>
                            `).join('')}
                        </div>
                    ` : `
                        <p class="solved-note">${lang === 'da'
                            ? 'I slog fra for det lette posttog og udløste først, da det tunge militærtog ramte skinnerne.'
                            : 'You disarmed for the light mail train and engaged only when the heavy troop train hit the rails.'}</p>
                    `}
                </div>
            ` : ''}
        </div>
    `;

    container.querySelectorAll('[data-train-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.selectedHeavyId = btn.getAttribute('data-train-pick');
            save();
        });
    });

    const s1Btn = container.querySelector('#btn-m5-s1');
    if (s1Btn) {
        s1Btn.addEventListener('click', () => {
            const picked = missionData.trains.find(t => t.id === state.selectedHeavyId);
            if (picked && picked.heavy) {
                state.stage1Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Det lette posttog er ikke det rigtige mål – tjek aksler og underordnedes notat."
                    :  `The light mail train is not the target — recheck axles and rail notes.`);
            }
        });
    }

    bindStageLockCard(container, 5, state.stage1Solved, state.stage2Unlocked, s2Code, lang, () => {
        state.stage2Unlocked = true;
        save();
    }, () => {
        showNotice(lang === 'da' ? "Forkert feltkode til Trin 2." :  `Wrong Stage 2 field code.`);
    });

    container.querySelectorAll('[data-play-train]').forEach(btn => {
        btn.addEventListener('click', () => {
            const tr = missionData.trains.find(x => x.id === btn.getAttribute('data-play-train'));
            if (tr) playTrainCadence(tr);
        });
    });

    container.querySelectorAll('[data-disarm-train]').forEach(btn => {
        btn.addEventListener('click', () => {
            stopTrainAudio();
            const tr = missionData.trains.find(x => x.id === btn.getAttribute('data-disarm-train'));
            if (tr && !tr.heavy) {
                state.mailAborted = true;
                save();
                showNotice(lang === 'da' ? "Ladningen slået fra – det lette posttog passerede uskadt." :  `Charge disarmed — light mail train passed safely.`, 'success');
            } else {
                showNotice(lang === 'da' ? "Det var et tungt tog – tjek lyden på skinnerne." :  `That was a heavy train — listen to the rail cadence.`);
            }
        });
    });

    container.querySelectorAll('[data-arm-train]').forEach(btn => {
        btn.addEventListener('click', () => {
            stopTrainAudio();
            const tr = missionData.trains.find(x => x.id === btn.getAttribute('data-arm-train'));
            if (!state.mailAborted) {
                showNotice(lang === 'da' ? "Husk først at slå fra for det lette posttog!" :  `Disarm for the light mail train first!`);
                return;
            }
            if (tr && tr.heavy) {
                state.armedOnHeavy = true;
                state.stage2Solved = true;
                save();
            } else {
                showNotice(lang === 'da' ? "Lyden er for let og hurtig – det er ikke det tunge mål!" :  `Sound is too light and fast — not the heavy target!`);
            }
        });
    });

    if (state.stage1Solved && state.stage2Solved) {
        onComplete();
    }
}
