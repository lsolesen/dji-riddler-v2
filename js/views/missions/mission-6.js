// js/views/missions/mission-6.js
import { showNotice } from '../../app.js';
import { getLang, pick, matchesCode } from '../../i18n.js';
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from '../../stage-gate.js';

export function initMission6(container, char, missionData, onComplete) {
    const lang = getLang();
    const s2Code = deriveStageCode(6, 'OERUM_COVER');
    let state = JSON.parse(localStorage.getItem('svovlkridt_m6_state') || JSON.stringify({
        itemActions: {},
        windowChoice: null,
        stage1Solved: false,
        stage2Unlocked: false,
        aliasInput:  ``,
        disguiseInput:  ``,
        destInput:  ``,
        stage2Solved: false
    }));

    const save = () => {
        localStorage.setItem('svovlkridt_m6_state', JSON.stringify(state));
        initMission6(container, char, missionData, onComplete);
    };

    container.innerHTML = `
        <div class="asymmetric-playfield">
            <div class="phase-card ${state.stage1Solved ? 'phase-solved' : ''}">
                <div class="phase-title-bar">
                    <strong>${lang === 'da' ? 'TRIN 1 • REGNSKABERNE TIL BOLLERUP & VINDUE MOD ROMS HULE' : 'STAGE 1 • LEDGERS TO BOLLERUP & WINDOW TO ROMS HULE'}</strong>
                    ${state.stage1Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                </div>

                ${!state.stage1Solved ? `
                    <p class="small-instrux">${lang === 'da'
                        ? 'Efter anholdelserne i september 1944 (Faith Jørgensen og Willy Schwartz) bringes regnskaberne til stadsingeniør Bollerup, og Marianne varsler da Gestapo kommer to timer senere. Vælg rigtig håndtering af dokumenterne og flugtvinduet.'
                        : 'Following the September 1944 arrests (Faith Jørgensen and Willy Schwartz), accounts go to city engineer Bollerup, and Marianne warns as Gestapo arrives two hours later. Set document handling and the escape window.'}</p>

                    <div class="choice-stack">
                        ${missionData.officeItems.map(it => {
                            const curAct = state.itemActions[it.id] || '';
                            return `
                                <div class="doc-row-card">
                                    <strong>${pick(it.label)}</strong>
                                    <div class="doc-btn-group">
                                        <button type="button" class="btn btn-sm ${curAct === 'BOLLERUP' ? 'btn-primary' : 'btn-muted'}" data-doc="${it.id}" data-act="BOLLERUP">Til Bollerup</button>
                                        <button type="button" class="btn btn-sm ${curAct === 'BURN_HIDE' ? 'btn-primary' : 'btn-muted'}" data-doc="${it.id}" data-act="BURN_HIDE">Skjul/tilintetgør</button>
                                        <button type="button" class="btn btn-sm ${curAct === 'LEAVE' ? 'btn-primary' : 'btn-muted'}" data-doc="${it.id}" data-act="LEAVE">Lad ligge</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <div class="choice-stack" style="margin-top: 10px;">
                        <button type="button" class="toggle-option-btn ${state.windowChoice === 'NORTH_ROMS_HULE' ? 'active' : ''}" data-win="NORTH_ROMS_HULE">
                            <strong>${lang === 'da' ? 'Ud ad vinduet mod Roms Hule / skoven' : 'Through window toward Roms Hule / woods'}</strong>
                        </button>
                        <button type="button" class="toggle-option-btn ${state.windowChoice === 'FRONT_GATE' ? 'active' : ''}" data-win="FRONT_GATE">
                            <strong>${lang === 'da' ? 'Ud ad hoveddøren mod Nørremarksvej' : 'Out the front door toward Nørremarksvej'}</strong>
                        </button>
                    </div>

                    <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
                        <button type="button" id="btn-m6-s1" class="btn btn-primary">${lang === 'da' ? 'UDFØR EVAKUERING' : 'EXECUTE EVACUATION'}</button>
                    </div>
                ` : `
                    <p class="solved-note">${lang === 'da'
                        ? `Regnskaberne er i sikkerhed, og flugten gennem vinduet lykkedes. Feltkode til Trin 2: ${s2Code}`
                        : `Ledgers secured and escape through the window succeeded. Field code for Stage 2: ${s2Code}`}</p>
                `}
            </div>

            ${renderStageLockCard(6, state.stage1Solved, state.stage2Unlocked, lang, () => {
                state.stage2Unlocked = true;
                save();
            })}

            ${state.stage1Solved && state.stage2Unlocked ? `
                <div class="phase-card fade-in ${state.stage2Solved ? 'phase-solved' : ''}" style="margin-top: 14px;">
                    <div class="phase-title-bar">
                        <strong>${lang === 'da' ? 'TRIN 2 • "SABOTØRBRILLER" & DÆKNAVN I ØRUM' : 'STAGE 2 • "SABOTEUR GLASSES" & COVER IN ØRUM'}</strong>
                        ${state.stage2Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
                    </div>

                    ${!state.stage2Solved ? `
                        <p class="small-instrux">${lang === 'da'
                            ? 'I Horsens skaffer Siegumfeldt briller med vinduesglas, hat og nyt identitetskort på vej til pastor Vagn Schousbo i Ørum Præstegård. Indtast dæknavnet, forklædningen og målet.'
                            : 'In Horsens, Siegumfeldt gets window-glass glasses, a hat and new ID bound for Pastor Vagn Schousbo at Ørum Parsonage. Enter the alias, disguise and destination.'}</p>

                        <div class="dispatch-controls">
                            <input type="text" id="m6-alias" class="code-input" value="${state.aliasInput}" placeholder="${lang === 'da' ? 'Dæknavn...' : 'Alias...'}">
                            <input type="text" id="m6-disguise" class="code-input" value="${state.disguiseInput}" placeholder="${lang === 'da' ? 'Briller & hat...' : 'Glasses & hat...'}">
                            <input type="text" id="m6-dest" class="code-input" value="${state.destInput}" placeholder="${lang === 'da' ? 'Præstegård i...' : 'Parsonage in...'}">
                            <button type="button" id="btn-m6-s2" class="btn btn-primary">${lang === 'da' ? 'GODKEND DÆKKORT' : 'VERIFY COVER ID'}</button>
                        </div>
                    ` : `
                        <p class="solved-note">${lang === 'da'
                            ? 'Som "Christoffersen" med briller og hat nåede Siegumfeldt frem til Ørum Præstegård.'
                            : 'As "Christoffersen" with glasses and hat, Siegumfeldt reached Ørum Parsonage.'}</p>
                    `}
                </div>
            ` : ''}
        </div>
    `;

    container.querySelectorAll('[data-doc]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-doc');
            const act = btn.getAttribute('data-act');
            state.itemActions[id] = act;
            save();
        });
    });

    container.querySelectorAll('[data-win]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.windowChoice = btn.getAttribute('data-win');
            save();
        });
    });

    const s1Btn = container.querySelector('#btn-m6-s1');
    if (s1Btn) {
        s1Btn.addEventListener('click', () => {
            const allOk = missionData.officeItems.every(it => state.itemActions[it.id] === it.action) &&
                state.windowChoice === missionData.escapeWindow;
            if (allOk) {
                state.stage1Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Dokumenterne eller flugtvejen ud af Skovridergården er ikke sikret rigtigt."
                    :  `Documents or escape route from the forester\'s house are not set right.`);
            }
        });
    }

    bindStageLockCard(container, 6, state.stage1Solved, state.stage2Unlocked, s2Code, lang, () => {
        state.stage2Unlocked = true;
        save();
    }, () => {
        showNotice(lang === 'da' ? "Forkert feltkode til Trin 2." :  `Wrong Stage 2 field code.`);
    });

    const s2Btn = container.querySelector('#btn-m6-s2');
    if (s2Btn) {
        s2Btn.addEventListener('click', () => {
            const a = container.querySelector('#m6-alias').value;
            const g = container.querySelector('#m6-disguise').value;
            const d = container.querySelector('#m6-dest').value;
            state.aliasInput = a;
            state.disguiseInput = g;
            state.destInput = d;

            const aliasOk = matchesCode(a, ["CHRISTOFFERSEN"]);
            const destOk = matchesCode(d, ["ØRUM", "OERUM", "ØRUM PRÆSTEGAARD", "ØRUM PRÆSTEGÅRD"]);
            const gClean = (g || '').toUpperCase();
            const disguiseOk = gClean.includes("BRILL") && gClean.includes("HAT");

            if (aliasOk && destOk && disguiseOk) {
                state.stage2Solved = true;
                save();
            } else {
                showNotice(lang === 'da'
                    ? "Dækidentiteten stemmer ikke overens med detaljerne fra Horsens og Ørum."
                    :  `Cover identity does not match details from Horsens and Ørum.`);
            }
        });
    }

    if (state.stage1Solved && state.stage2Solved) {
        onComplete();
    }
}
