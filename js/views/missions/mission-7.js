import { showNotice } from '../../app.js';
import { getLang, pick } from '../../i18n.js';
import { deriveStageCode, renderStageLockCard, bindStageLockCard } from '../../stage-gate.js';

export function initMission7(container, char, missionData, onComplete) {
  const lang = getLang();
  const s2Code = deriveStageCode(7, 'MAJ1945_FLAG');
  const state = JSON.parse(localStorage.getItem('svovlkridt_m7_state') || JSON.stringify({
    selectedComrades: [],
    flagHeight: 35,
    stage1Solved: false,
    stage2Unlocked: false,
    chosenLine: '',
    stage2Solved: false
  }));

  const save = () => {
    localStorage.setItem('svovlkridt_m7_state', JSON.stringify(state));
    initMission7(container, char, missionData, onComplete);
  };

  container.innerHTML = `<div class="asymmetric-playfield">
    <div class="phase-card ${state.stage1Solved ? 'phase-solved' : ''}">
      <div class="phase-title-bar">
        <strong>${lang === 'da' ? 'TRIN 1 • VED FLAGSTANGEN FORAN HOVEDBYGNINGEN' : 'STAGE 1 • BY THE FLAGPOLE IN FRONT OF THE MAIN BUILDING'}</strong>
        ${state.stage1Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
      </div>
      ${!state.stage1Solved ? `
        <p class="small-instrux">${lang === 'da'
          ? 'Saml Svend Aage Thomsen, Ingrid Thomsen, Willy Steffensen og Willy Eisfeldt (i politiuniform og politihat) foran hovedbygningen og hejs flaget helt til tops.'
          : 'Gather Svend Aage Thomsen, Ingrid Thomsen, Willy Steffensen and Willy Eisfeldt (in police uniform and cap) before the main building and raise the flag to the top.'}</p>
        <div class="choice-stack">
          ${missionData.comrades.map((c) => `<button type="button" class="toggle-option-btn ${state.selectedComrades.includes(c.id) ? 'active' : ''}" data-comrade-id="${c.id}">
            <strong>${c.name}</strong><small>${pick(c.role)}</small>
          </button>`).join('')}
        </div>
        <div class="slider-pair" style="margin-top:12px;">
          <label>${lang === 'da' ? 'Flagets højde:' : 'Flag height:'} <strong>${state.flagHeight}%</strong><input type="range" id="m7-flag" min="0" max="100" value="${state.flagHeight}"></label>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m7-s1" class="btn btn-primary">${lang === 'da' ? 'HEJS FLAGET TIL TOPS' : 'HOIST FLAG'}</button>
        </div>
      ` : `<p class="solved-note">${lang === 'da' ? `Flaget er hejst foran hovedbygningen. Videregiv feltkode ${s2Code} til makkeren.` : `Flag raised before the main building. Pass field code ${s2Code} to your partner.`}</p>`}
    </div>

    ${renderStageLockCard(7, state.stage1Solved, state.stage2Unlocked, lang)}

    ${state.stage1Solved && state.stage2Unlocked ? `<div class="phase-card fade-in ${state.stage2Solved ? 'phase-solved' : ''}" style="margin-top:14px;">
      <div class="phase-title-bar">
        <strong>${lang === 'da' ? 'TRIN 2 • HÅBETS MORGEN VED IDRÆTSSKOLEN' : 'STAGE 2 • MORNING OF HOPE AT IDRÆTSSKOLEN'}</strong>
        ${state.stage2Solved ? `<span class="badge-ok">${lang === 'da' ? 'LØST' : 'SOLVED'}</span>` : ''}
      </div>
      ${!state.stage2Solved ? `
        <p class="small-instrux">${lang === 'da'
          ? 'Vælg det håbefulde befrielses-løfte for Den Jyske Idrætsskole og fremtiden.'
          : 'Choose the hopeful liberation pledge for Den Jyske Idrætsskole and the future.'}</p>
        <div class="choice-stack">
          <button type="button" class="toggle-option-btn ${state.chosenLine === 'HOPE_PLEDGE' ? 'active' : ''}" data-pledge="HOPE_PLEDGE">
            <strong>${lang === 'da' ? 'En ny begyndelse i frihed på Den Jyske Idrætsskole' : 'A new beginning in freedom at Den Jyske Idrætsskole'}</strong>
          </button>
          <button type="button" class="toggle-option-btn ${state.chosenLine === 'DARK_END' ? 'active' : ''}" data-pledge="DARK_END">
            <strong>${lang === 'da' ? 'Blive i mørket' : 'Remain in darkness'}</strong>
          </button>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" id="btn-m7-s2" class="btn btn-primary">${lang === 'da' ? 'FULDFØR BEFRIELSEN' : 'COMPLETE LIBERATION'}</button>
        </div>
      ` : `<div class="epilogue-theatre-card fade-in">
        <div class="film-flicker-header">MAJ 1945 • DEN JYSKE IDRÆTSSKOLE • FRIHEDENS MORGEN</div>
        <div class="epilogue-body">
          <h3>${lang === 'da' ? 'Dannebrog til tops foran hovedbygningen' : 'The Flag Raised High Before the Main Building'}</h3>
          <p>${lang === 'da'
            ? 'Ved flagstangen foran hovedbygningen står Svend Aage Thomsen, Ingrid Thomsen, Willy Steffensen og Willy Eisfeldt i politiuniform og politihat side om side i forårssolen – med håb for fremtiden.'
            : 'By the flagpole in front of the main building, Svend Aage Thomsen, Ingrid Thomsen, Willy Steffensen and Willy Eisfeldt in police uniform and cap stand together in the spring sun — with hope for the future.'}</p>
        </div>
      </div>`}
    </div>` : ''}
  </div>`;

  container.querySelectorAll('[data-comrade-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-comrade-id');
      state.selectedComrades = state.selectedComrades.includes(id)
        ? state.selectedComrades.filter((x) => x !== id)
        : [...state.selectedComrades, id];
      save();
    });
  });
  const flSl = container.querySelector('#m7-flag');
  if (flSl) flSl.addEventListener('input', () => { state.flagHeight = Number(flSl.value); save(); });

  const s1Btn = container.querySelector('#btn-m7-s1');
  if (s1Btn) {
    s1Btn.addEventListener('click', () => {
      const req = ['THOMSEN', 'INGRID_THOMSEN', 'STEFFENSEN', 'EISFELDT'];
      const ok = state.selectedComrades.length === 4 && req.every((id) => state.selectedComrades.includes(id)) && state.flagHeight >= 95;
      if (ok) {
        state.stage1Solved = true;
        save();
      } else {
        showNotice(lang === 'da' ? 'Saml alle fire og hejs flaget helt til tops (100%).' : 'Gather all four and raise the flag to the top (100%).');
      }
    });
  }
  bindStageLockCard(container, 7, state.stage1Solved, state.stage2Unlocked, s2Code, () => {
    state.stage2Unlocked = true;
    save();
  }, () => {
    showNotice(lang === 'da' ? 'Forkert feltkode.' : 'Wrong field code.');
  });

  container.querySelectorAll('[data-pledge]').forEach((btn) => {
    btn.addEventListener('click', () => { state.chosenLine = btn.getAttribute('data-pledge'); save(); });
  });
  const s2Btn = container.querySelector('#btn-m7-s2');
  if (s2Btn) {
    s2Btn.addEventListener('click', () => {
      if (state.chosenLine === 'HOPE_PLEDGE') {
        state.stage2Solved = true;
        save();
      } else {
        showNotice(lang === 'da' ? 'Vælg det håbefulde løfte.' : 'Choose the hopeful pledge.');
      }
    });
  }
  if (state.stage1Solved && state.stage2Solved) onComplete();
}
