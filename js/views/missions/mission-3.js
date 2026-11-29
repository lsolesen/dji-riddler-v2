// js/views/missions/mission-3.js
import { showNotice } from '../../app.js';
import { getLang, pick } from '../../i18n.js';
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from '../../stage-gate.js';

export function initMission3(container, char, missionData, onComplete) {
    const lang = getLang();
    const s2Code = deriveStageCode(3, 'CULVERT40M');
    let state = JSON.parse(localStorage.getItem('svovlkridt_m3_state') || JSON.stringify({
        sledQueue: [],
        stage1Solved: false,
        stage2Unlocked: false,
        cutMode:  `end-cut`,
        fuseLengthCm: 45,
        exitSide:  `south-strandvej`,
        stage2Solved: false
    }));

    const save = () => {
        localStorage.setItem('svovlkridt_m3_state', JSON.stringify(state));
        initMission3(container, char, missionData, onComplete);
    };

    const metersInPipe = state.sledQueue.reduce((acc, id) => {
        if (id === 'A') return acc + 10;
        if (id === 'B') return acc + 10;
        if (id === 'C') return acc + 20;
        return acc;
    }, 0);

    container.innerHTML = `
        <div class="asymmetric-playfield">
            <div class="phase-card ${state.stage1Solved ? 'phase-solved' : ''}">
                <div class="phase-title-bar">
                    <strong>${lang === 'da' ? 'TRIN 1 • SLÆDETRÆK I DEN 40 M STENKISTE' : 'STAGE 1 • SLED HAUL IN THE 40 M CULVERT'}</strong>
                    ${state.stage1Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                </div>

                ${!state.stage1Solved ? `
                    <p class="small-instrux">${lang === 'da'
                        ? 'Gennemløbet under den ca. 7 m høje dæmning er 40 meter langt. Slæden på små hjul med 20 m reb i hver ende skal placeres midt under dæmningen (20 m inde) via sikre manøvrer.'
                        : 'The passage under the ~7 m embankment is 40 meters long. The wheeled sled with 20 m ropes at each end must reach center (20 m inside) through safe moves.'}</p>

                    <div class="choice-stack">
                        ${missionData.sledSteps.map(st => `
                            <button type="button" class="toggle-option-btn" data-sled-step="${st.id}">
                                <strong>${pick(st.label)}</strong>
                            </button>
                        `).join('')}
                    </div>

                    <div style="margin-top: 10px; display: flex; gap: 8px; justify-content: flex-end;">
                        <button type="button" id="btn-m3-clear" class="btn btn-sm btn-muted">${lang === 'da' ? 'Nulstil træk' : 'Reset haul'}</button>
                        <button type="button" id="btn-m3-s1" class="btn btn-primary">${lang === 'da' ? 'BEKRÆFT LADNINGENS POSITION' : 'CONFIRM CHARGE POSITION'}</button>
                    </div>
                ` : `
                    <p class="solved-note">${lang === 'da'
                        ? `De 350 kg ligger på plads i midten af det 40 m lange rør (${metersInPipe} m træk-trin fuldført). Feltkode til Trin 2: ${s2Code}`
                        : `The 350 kg rests centered in the 40 m pipe (${metersInPipe} m haul steps complete). Field code for Stage 2: ${s2Code}`}</p>
                `}
            </div>

            ${renderStageLockCard(3, state.stage1Solved, state.stage2Unlocked, lang, () => {
                state.stage2Unlocked = true;
                save();
            })}

            ${state.stage1Solved && state.stage2Unlocked ? `
                <div class="phase-card fade-in ${state.stage2Solved ? 'phase-solved' : ''}" style="margin-top: 14px;">
                    <div class="phase-title-bar">
                        <strong>${lang === 'da' ? 'TRIN 2 • DOBBELT SORTKRUDTSLUNTE & FLUGTRETNING' : 'STAGE 2 • DOUBLED BLACK-POWDER FUSE & ESCAPE SIDE'}</strong>
                        ${state.stage2Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                    </div>

                    ${!state.stage2Solved ? `
                        <p class="small-instrux">${lang === 'da'
                            ? 'Bøj sortkrudtslunten, skær skallen af ind til krudtet for dobbelt tænding, vælg den rigtige luntelængde til ca. 90 sekunders flugttid, og antænd ved den rørmunding, der leder ind i skoven mod Assendrupvejen.'
                            : 'Fold the black-powder fuse, slit the casing to expose powder for twin ignition, select fuse length for ~90 seconds burn time, and ignite at the mouth leading into the woods toward Assendrupvej.'}</p>

                        <div class="dispatch-controls">
                            <select id="m3-cut" class="room-select">
                                <option value="end-cut" ${state.cutMode === 'end-cut' ? 'selected' : ''}>${lang === 'da' ? 'Snit kun i den ene ende' : 'Cut single end only'}</option>
                                <option value="mid-slit" ${state.cutMode === 'mid-slit' ? 'selected' : ''}>${lang === 'da' ? 'Bøjet på midten + skåret skal ind til krudtet' : 'Folded at center + shell slit to powder'}</option>
                            </select>

                            <select id="m3-len" class="room-select">
                                <option value="45" ${state.fuseLengthCm === 45 ? 'selected' : ''}>45 cm (~45 sek)</option>
                                <option value="90" ${state.fuseLengthCm === 90 ? 'selected' : ''}>90 cm (~90 sek)</option>
                                <option value="150" ${state.fuseLengthCm === 150 ? 'selected' : ''}>150 cm (~150 sek)</option>
                            </select>

                            <select id="m3-side" class="room-select">
                                <option value="south-strandvej" ${state.exitSide === 'south-strandvej' ? 'selected' : ''}>${lang === 'da' ? 'Sydmundingen mod Strandvejen' : 'South mouth toward Strandvejen'}</option>
                                <option value="north-woods" ${state.exitSide === 'north-woods' ? 'selected' : ''}>${lang === 'da' ? 'Nordmundingen mod skovsti & møllelåge' : 'North mouth toward woods & mill gate'}</option>
                            </select>

                            <button type="button" id="btn-m3-s2" class="btn btn-primary">${lang === 'da' ? 'KLARGØR TÆNDING' : 'ARM FUSE LINE'}</button>
                        </div>
                    ` : `
                        <p class="solved-note">${lang === 'da'
                            ? 'Lunte på 90 cm med midtersnit klargjort ved nordmundingen med flugtvej gennem skoven.'
                            : '90 cm slit fuse prepared at the north mouth with escape path through the woods.'}</p>
                    `}
                </div>
            ` : ''}
        </div>
    `;

    container.querySelectorAll('[data-sled-step]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.sledQueue.push(btn.getAttribute('data-sled-step'));
            save();
        });
    });

    const clr = container.querySelector('#btn-m3-clear');
    if (clr) clr.addEventListener('click', () => { state.sledQueue = []; save(); });

    const s1Btn = container.querySelector('#btn-m3-s1');
    if (s1Btn) {
        s1Btn.addEventListener('click', () => {
            const ok = state.sledQueue.length === missionData.correctSledSequence.length &&
                missionData.correctSledSequence.every((v, idx) => state.sledQueue[idx] === v);
            if (ok) {
                state.stage1Solved = true;
                save();
            } else {
                state.sledQueue = [];
                save();
                showNotice(lang === 'da'
                    ? "Slædetrækket gik skævt – ladningen skal trækkes ind til midten (20 m) ad de rette trin."
                    :  `Sled haul missed center — pull the charge to 20 m using the right steps.`);
            }
        });
    }

    bindStageLockCard(container, 3, state.stage1Solved, state.stage2Unlocked, s2Code, lang, () => {
        state.stage2Unlocked = true;
        save();
    }, () => {
        showNotice(lang === 'da' ? "Forkert feltkode til Trin 2." :  `Wrong Stage 2 field code.`);
    });

    const s2Btn = container.querySelector('#btn-m3-s2');
    if (s2Btn) {
        s2Btn.addEventListener('click', () => {
            const cVal = container.querySelector('#m3-cut').value;
            const lVal = Number(container.querySelector('#m3-len').value);
            const sVal = container.querySelector('#m3-side').value;
            if (
                cVal === missionData.correctFuse.cutMode &&
                lVal === missionData.correctFuse.fuseLengthCm &&
                sVal === missionData.correctFuse.exitSide
            ) {
                state.stage2Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Tændingsopsætningen er enten for usikker, for kort/lang eller vender forkert i forhold til patruljerne."
                    :  `Fuse setup is unreliable, poorly timed, or exposed to patrols.`);
            }
        });
    }

    if (state.stage1Solved && state.stage2Solved) {
        onComplete();
    }
}
