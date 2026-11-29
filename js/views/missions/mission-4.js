// js/views/missions/mission-4.js
import { showNotice } from '../../app.js';
import { getLang, pick } from '../../i18n.js';
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from '../../stage-gate.js';

export function initMission4(container, char, missionData, onComplete) {
    const lang = getLang();
    const s2Code = deriveStageCode(4, 'HATTING_DARK');
    let state = JSON.parse(localStorage.getItem('svovlkridt_m4_state') || JSON.stringify({
        pickedHatting: [],
        stage1Solved: false,
        stage2Unlocked: false,
        pathIds: ["START"],
        flashlightUsed: false,
        stage2Solved: false
    }));

    const save = () => {
        localStorage.setItem('svovlkridt_m4_state', JSON.stringify(state));
        initMission4(container, char, missionData, onComplete);
    };

    container.innerHTML = `
        <div class="asymmetric-playfield">
            <div class="phase-card ${state.stage1Solved ? 'phase-solved' : ''}">
                <div class="phase-title-bar">
                    <strong>${lang === 'da' ? 'TRIN 1 • HATTING ("PØLSEPIND") & KORNING KIRKEGÅRD' : 'STAGE 1 • HATTING ("PØLSEPIND") & KORNING CHURCHYARD'}</strong>
                    ${state.stage1Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                </div>

                ${!state.stage1Solved ? `
                    <p class="small-instrux">${lang === 'da'
                        ? 'Søncksens gruppe møder "Bøgh" ved Hatting ("pølsepind") og visiteres kortvarigt af tyske soldater. Beslut de rigtige dispositioner med de 50 kg trotyl og farten mod Bredal før Tirsbæk-braget kl. 00.30.'
                        : 'Søncksen\'s team meets "Bøgh" at Hatting ("pølsepind") and faces a brief German search. Choose the right moves for the 50 kg TNT and pace past Bredal before the 00:30 Tirsbæk blast.'}</p>

                    <div class="choice-stack">
                        ${missionData.hattingDecisions.map(d => {
                            const active = state.pickedHatting.includes(d.id);
                            return `
                                <button type="button" class="toggle-option-btn ${active ? 'active' : ''}" data-hat-id="${d.id}">
                                    <strong>${pick(d.label)}</strong>
                                </button>
                            `;
                        }).join('')}
                    </div>

                    <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
                        <button type="button" id="btn-m4-s1" class="btn btn-primary">${lang === 'da' ? 'BEKRÆFT NATTEDISPOSITION' : 'CONFIRM NIGHT DISPOSITION'}</button>
                    </div>
                ` : `
                    <p class="solved-note">${lang === 'da'
                        ? `Hatting afblæst, 50 kg skjult ved Korning Kirkegård og cykelholdet forbi Bredal. Feltkode til Trin 2: ${s2Code}`
                        : `Hatting aborted, 50 kg hidden at Korning Churchyard, and cyclists past Bredal. Field code for Stage 2: ${s2Code}`}</p>
                `}
            </div>

            ${renderStageLockCard(4, state.stage1Solved, state.stage2Unlocked, lang, () => {
                state.stage2Unlocked = true;
                save();
            })}

            ${state.stage1Solved && state.stage2Unlocked ? `
                <div class="phase-card fade-in ${state.stage2Solved ? 'phase-solved' : ''}" style="margin-top: 14px;">
                    <div class="phase-title-bar">
                        <strong>${lang === 'da' ? 'TRIN 2 • BLIND FLUGT I MØRKET VED TIRSBAEK' : 'STAGE 2 • BLIND ESCAPE IN THE DARK AT TIRSBAEK'}</strong>
                        ${state.stage2Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                    </div>

                    ${!state.stage2Solved ? `
                        <p class="small-instrux">${lang === 'da'
                            ? 'Lunten er tændt i bælgmørke. Løfting læser topografien (op ad skrænten mod Assendrupvejen, undgå lavningen hvor lunten oser), mens Siegumfeldt trykker på næste terrænpunkt på kortet – UDEN lommelygte!'
                            : 'The fuse is lit in pitch darkness. Løfting reads the terrain (climb the slope toward Assendrupvej, avoid the hollow where the fuse smokes), while Siegumfeldt clicks the next terrain node — WITHOUT using a flashlight!'}</p>

                        <div class="tactical-map-frame">
                            <svg id="m4-dark-svg" viewBox="0 0 700 460" class="tactical-map-svg">
                                <rect x="0" y="0" width="700" height="460" fill="#17191c"/>
                                <!-- Højdekonturer -->
                                <path d="M 40 360 Q 250 320 660 120" stroke="#313740" stroke-width="2" fill="none"/>
                                <path d="M 40 270 Q 260 220 660 65" stroke="#3c444f" stroke-width="2" fill="none"/>
                                <!-- Stier -->
                                ${missionData.darkNodes.map(n => `
                                    <g class="map-node-group" data-node-id="${n.id}" style="cursor:pointer;">
                                        <circle cx="${n.x}" cy="${n.y}" r="18" fill="${state.pathIds.includes(n.id) ? '#2f4f30' : '#262b33'}" stroke="#d6cfc0" stroke-width="2"/>
                                        <text x="${n.x}" y="${n.y + 32}" text-anchor="middle" font-size="12" fill="#ece6d6" font-family="monospace">${pick(n.label)}</text>
                                        <text x="${n.x}" y="${n.y + 46}" text-anchor="middle" font-size="10" fill="#a8a296">${pick(n.terrain)}</text>
                                    </g>
                                `).join('')}
                            </svg>
                        </div>

                        <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <button type="button" id="btn-m4-lamp" class="btn btn-sm btn-muted">${lang === 'da' ? '🔦 Tænd lommelygte' : '🔦 Switch on flashlight'}</button>
                            <button type="button" id="btn-m4-reset" class="btn btn-sm btn-muted">${lang === 'da' ? 'Nulstil spor' : 'Reset path'}</button>
                        </div>
                    ` : `
                        <p class="solved-note">${lang === 'da'
                            ? 'Uden at tænde lygten steg I op ad skrænten mod Assendrupvejen, mens braget og skærverne faldt bag jer.'
                            : 'Without lighting a lamp, you climbed the slope toward Assendrupvej as the blast and debris rained behind you.'}</p>
                    `}
                </div>
            ` : ''}
        </div>
    `;

    container.querySelectorAll('[data-hat-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-hat-id');
            state.pickedHatting = state.pickedHatting.includes(id)
                ? state.pickedHatting.filter(x => x !== id)
                : [...state.pickedHatting, id];
            save();
        });
    });

    const s1Btn = container.querySelector('#btn-m4-s1');
    if (s1Btn) {
        s1Btn.addEventListener('click', () => {
            const validIds = missionData.hattingDecisions.filter(x => x.valid).map(x => x.id);
            const ok = state.pickedHatting.length === validIds.length &&
                validIds.every(id => state.pickedHatting.includes(id));
            if (ok) {
                state.stage1Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Forkert disposition i mørket omkring Hatting og Tirsbæk."
                    :  `Wrong night decision around Hatting and Tirsbæk.`);
            }
        });
    }

    bindStageLockCard(container, 4, state.stage1Solved, state.stage2Unlocked, s2Code, lang, () => {
        state.stage2Unlocked = true;
        save();
    }, () => {
        showNotice(lang === 'da' ? "Forkert feltkode til Trin 2." :  `Wrong Stage 2 field code.`);
    });

    const lampBtn = container.querySelector('#btn-m4-lamp');
    if (lampBtn) {
        lampBtn.addEventListener('click', () => {
            state.pathIds = ["START"];
            save();
            showNotice(lang === 'da'
                ? "Lyset afslørede jer øjeblikkeligt i mørket – tyske skud knaldede. Tilbage til startpunktet!"
                :  `The beam gave your position away in the dark — German shots rang out. Back to start!`);
        });
    }

    const rstBtn = container.querySelector('#btn-m4-reset');
    if (rstBtn) {
        rstBtn.addEventListener('click', () => {
            state.pathIds = ["START"];
            save();
        });
    }

    container.querySelectorAll('.map-node-group').forEach(grp => {
        grp.addEventListener('click', () => {
            if (state.stage2Solved) return;
            const nid = grp.getAttribute('data-node-id');
            const node = missionData.darkNodes.find(n => n.id === nid);
            if (!node) return;
            if (!node.safe) {
                state.pathIds = ["START"];
                save();
                showNotice(lang === 'da'
                    ? "I løb nedad mod den osende lunte og brombærkrattet! Vend tilbage til nordmundingen."
                    :  `You ran downhill toward the smoking fuse and brambles! Back to the north mouth.`);
                return;
            }
            if (!state.pathIds.includes(nid)) {
                state.pathIds = [...state.pathIds, nid];
            }
            if (node.goal && state.pathIds.includes("SLOPE")) {
                state.stage2Solved = true;
            }
            save();
        });
    });

    if (state.stage1Solved && state.stage2Solved) {
        onComplete();
    }
}
