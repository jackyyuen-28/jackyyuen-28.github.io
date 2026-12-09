/* ==========================================================================
   Main Application Controller: Hub, Visual Novel Dialogue, HUD & Routing
   ========================================================================== */

const App = (() => {
  let state = {
    view: 'hub', // 'hub' | 'case'
    caseId: null,
    phase: 'scene', // 'scene' | 'lab' | 'deduction'
    shields: 3,
    clearedCases: {}, // { case1: 'S', ... }
    dialogueQueue: [],
    dialogueIdx: 0
  };

  // Load saved progress from localStorage if available
  try {
    const saved = localStorage.getItem('noir_biodetective_progress');
    if (saved) state.clearedCases = JSON.parse(saved);
  } catch (e) {}

  function saveProgress() {
    try {
      localStorage.setItem('noir_biodetective_progress', JSON.stringify(state.clearedCases));
    } catch (e) {}
  }

  function init() {
    bindGlobalButtons();
    renderEncyclopedia();
    openHub();
  }

  function bindGlobalButtons() {
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      const isMuted = SoundFX.toggleMute();
      document.getElementById('btn-sound-toggle').textContent = isMuted ? '🔇 靜音' : '🔊 音效';
    });

    document.getElementById('btn-open-encyclopedia').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-encyclopedia').classList.remove('hidden');
    });

    document.getElementById('btn-close-encyclopedia').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-encyclopedia').classList.add('hidden');
    });

    document.getElementById('btn-hub-return').addEventListener('click', () => {
      SoundFX.click();
      openHub();
    });

    document.getElementById('btn-dialogue-next').addEventListener('click', advanceDialogue);
    document.getElementById('btn-dialogue-skip').addEventListener('click', closeDialogue);
  }

  function openHub() {
    state.view = 'hub';
    state.caseId = null;
    closeDialogue();
    document.getElementById('case-hud').classList.add('hidden');
    document.getElementById('btn-hub-return').classList.add('hidden');
    document.getElementById('hub-view').classList.remove('hidden');
    document.getElementById('workspace-view').classList.add('hidden');
    renderHub();
  }

  function renderHub() {
    const clearedCount = Object.keys(state.clearedCases).length;
    const grid = document.getElementById('case-cards-grid');
    document.getElementById('hub-progress-badge').textContent = `已偵破案件：${clearedCount} / ${CASES.length}`;

    grid.innerHTML = CASES.map((c, idx) => {
      const rank = state.clearedCases[c.id];
      return `
        <div class="anime-card rounded-3xl p-5 flex flex-col justify-between hover:border-sky-400/60 transition-all group relative overflow-hidden">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-500/35 text-sky-300 text-[11px] font-mono-sci font-bold">${c.code}</span>
              ${rank
                ? `<span class="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-mono-sci font-bold">CLEARED · RANK ${rank}</span>`
                : `<span class="text-xs text-amber-400 font-bold">${c.difficulty}</span>`
              }
            </div>
            <h3 class="text-xl font-serif-jp font-black text-white group-hover:text-sky-300 transition-colors">${c.title}</h3>
            <p class="text-xs text-slate-400 mt-0.5 mb-3">${c.subtitle}</p>
            <p class="text-xs text-slate-300 leading-relaxed mb-4">${c.briefing}</p>
            <div class="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 mb-4">
              <div class="text-[10px] text-rose-400 font-bold uppercase tracking-wider mb-1">🧪 核心生化實驗</div>
              <div class="text-xs font-bold text-slate-100">${c.labName}</div>
            </div>
            <div class="flex flex-wrap gap-1.5 mb-5">
              ${c.scienceTags.map(t => `<span class="text-[10px] px-2 py-0.5 rounded bg-slate-800/90 text-sky-300 border border-slate-700 font-mono-sci">${t}</span>`).join('')}
            </div>
          </div>
          <button data-start-case="${c.id}" class="w-full py-3 rounded-xl font-bold text-sm transition-all ${
            idx === CASES.length - 1
              ? 'bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-lg shadow-rose-600/25'
              : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white shadow-lg shadow-sky-600/25'
          }">
            ${rank ? '重新調查此案' : '啟動調查任務 →'}
          </button>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-start-case]').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.cutIn();
        startCase(btn.getAttribute('data-start-case'));
      });
    });

    // Render Villain Preview Avatar in Hub
    const villainBox = document.getElementById('hub-villain-avatar');
    if (villainBox) villainBox.innerHTML = AnimeArtwork.absinthePortraitSVG();
  }

  function startCase(caseId) {
    const caseData = CASES.find(c => c.id === caseId);
    if (!caseData) return;

    state.view = 'case';
    state.caseId = caseId;
    state.phase = 'scene';
    state.shields = 3;

    document.getElementById('hub-view').classList.add('hidden');
    document.getElementById('workspace-view').classList.remove('hidden');
    document.getElementById('case-hud').classList.remove('hidden');
    document.getElementById('btn-hub-return').classList.remove('hidden');

    updateHUD();
    mountCurrentPhase();

    if (caseData.introDialogues) {
      showDialogue(caseData.introDialogues);
    }
  }

  function setPhase(newPhase) {
    state.phase = newPhase;
    updateHUD();
    mountCurrentPhase();
  }

  function updateHUD() {
    const caseData = CASES.find(c => c.id === state.caseId);
    if (!caseData) return;

    document.getElementById('hud-case-title').textContent = `${caseData.code} · ${caseData.title}`;
    document.getElementById('hud-shields').innerHTML = Array.from({ length: 3 }, (_, i) =>
      `<span class="${i < state.shields ? 'text-rose-500' : 'text-slate-700'} text-base">♥</span>`
    ).join('');

    const phases = [
      { id: 'scene', label: '01 現場搜查' },
      { id: 'lab', label: '02 生化鑑識' },
      { id: 'deduction', label: '03 真相推理' }
    ];
    const stepper = document.getElementById('hud-stepper');
    stepper.innerHTML = phases.map(p => {
      const active = state.phase === p.id;
      return `
        <button data-jump-phase="${p.id}" class="px-3 py-1 rounded-lg text-xs font-bold transition-all ${
          active
            ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/30'
            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
        }">
          ${p.label}
        </button>
      `;
    }).join('');

    // Allow jumping between phases for smooth review/testing
    stepper.querySelectorAll('[data-jump-phase]').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        setPhase(btn.getAttribute('data-jump-phase'));
      });
    });
  }

  function mountCurrentPhase() {
    const caseData = CASES.find(c => c.id === state.caseId);
    const mountEl = document.getElementById('workspace-content');
    if (!caseData || !mountEl) return;

    if (state.phase === 'scene') {
      SceneEngine.mount(caseData, mountEl, {
        onProceedToLab: () => setPhase('lab')
      });
    } else if (state.phase === 'lab') {
      const callbacks = { onLabComplete: () => setPhase('deduction') };
      if (caseData.labType === 'elisa') LabELISA.mount(mountEl, callbacks);
      else if (caseData.labType === 'gel') LabGel.mount(mountEl, callbacks);
      else if (caseData.labType === 'tlc') LabTLC.mount(mountEl, callbacks);
      else if (caseData.labType === 'blood') LabBlood.mount(mountEl, callbacks);
      else if (caseData.labType === 'titration') LabTitration.mount(mountEl, callbacks);
      else if (caseData.labType === 'gcms') LabGCMS.mount(mountEl, callbacks);
      else if (caseData.labType === 'kinetics') LabKinetics.mount(mountEl, callbacks);
    } else if (state.phase === 'deduction') {
      DeductionEngine.mount(caseData, mountEl, {
        onCaseCleared: (cid, rank) => {
          state.clearedCases[cid] = rank;
          saveProgress();
        }
      });
    }
  }

  // --- Visual Novel Dialogue System ---
  function showDialogue(lines) {
    if (!lines || !lines.length) return;
    state.dialogueQueue = lines;
    state.dialogueIdx = 0;
    document.getElementById('vn-dialogue-bar').classList.remove('hidden');
    renderDialogueLine();
  }

  function renderDialogueLine() {
    const line = state.dialogueQueue[state.dialogueIdx];
    if (!line) {
      closeDialogue();
      return;
    }
    const char = CHARACTERS[line.speaker] || CHARACTERS.soma;
    const avatarWrap = document.getElementById('vn-avatar');
    avatarWrap.className = `w-20 h-20 sm:w-24 sm:h-24 rounded-2xl portrait-frame shrink-0 ${char.theme === 'crimson' ? 'villain' : ''}`;
    if (char.avatar === 'svg:absinthe') {
      avatarWrap.innerHTML = AnimeArtwork.absinthePortraitSVG();
    } else {
      avatarWrap.innerHTML = `<img src="${char.avatar}" alt="${char.name}" class="w-full h-full object-cover"/>`;
    }

    const nameColor = char.theme === 'crimson' ? 'text-rose-400' : char.theme === 'emerald' ? 'text-emerald-400' : 'text-sky-400';
    document.getElementById('vn-speaker').innerHTML = `<span class="${nameColor}">${char.name}</span> <span class="text-[11px] text-slate-400 font-normal ml-2">${char.title}</span>`;
    document.getElementById('vn-text').textContent = line.text;
    document.getElementById('vn-counter').textContent = `${state.dialogueIdx + 1} / ${state.dialogueQueue.length}`;
  }

  function advanceDialogue() {
    SoundFX.click();
    state.dialogueIdx++;
    if (state.dialogueIdx >= state.dialogueQueue.length) {
      closeDialogue();
    } else {
      renderDialogueLine();
    }
  }

  function closeDialogue() {
    document.getElementById('vn-dialogue-bar').classList.add('hidden');
    state.dialogueQueue = [];
    state.dialogueIdx = 0;
  }

  // --- Anime Dramatic Cut-In ---
  function triggerCutIn(title, subtitle) {
    const overlay = document.getElementById('cutin-overlay');
    document.getElementById('cutin-title').textContent = title;
    document.getElementById('cutin-sub').textContent = subtitle;
    overlay.classList.remove('hidden');
    SoundFX.cutIn();
    setTimeout(() => {
      overlay.classList.add('hidden');
    }, 2050);
  }

  function damageShield() {
    state.shields = Math.max(0, state.shields - 1);
    updateHUD();
  }

  // --- Toast Notifications ---
  function showToast(msg, type = 'info') {
    const box = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const bg = type === 'error'
      ? 'bg-rose-600/95 border-rose-300/60'
      : type === 'warning'
      ? 'bg-amber-600/95 border-amber-300/60'
      : type === 'success'
      ? 'bg-emerald-600/95 border-emerald-300/60'
      : 'bg-sky-600/95 border-sky-300/60';
    toast.className = `px-5 py-2.5 rounded-full border text-white text-xs sm:text-sm font-bold shadow-2xl animate-fade-up backdrop-blur-md ${bg}`;
    toast.textContent = msg;
    box.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  // --- Forensic Science Encyclopedia ---
  function renderEncyclopedia() {
    const list = document.getElementById('encyclopedia-list');
    list.innerHTML = ENCYCLOPEDIA_ENTRIES.map(e => `
      <div class="p-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-[11px] px-2.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold">${e.tag}</span>
          <span class="text-[11px] text-amber-300 font-mono-sci">${e.level}</span>
        </div>
        <h4 class="text-lg font-bold text-white">${e.title}</h4>
        <p class="text-xs text-slate-300 leading-relaxed">${e.summary}</p>
        <ul class="list-disc pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed pt-1">
          ${e.details.map(d => `<li>${d}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  }

  return {
    init,
    openHub,
    startCase,
    showDialogue,
    triggerCutIn,
    damageShield,
    showToast
  };
})();

window.addEventListener('DOMContentLoaded', () => App.init());
