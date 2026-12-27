/* ==========================================================================
   Main Application Controller: Hub, Visual Novel Dialogue, HUD & Routing
   ========================================================================== */

const App = (() => {
  let state = {
    view: 'hub',
    caseId: null,
    phase: 'scene',
    shields: 3,
    expertMode: false,
    crisisSeconds: 0,
    crisisPaused: false,
    crisisInterval: null,
    clearedCases: {},
    dialogueQueue: [],
    dialogueIdx: 0
  };

  try {
    const saved = localStorage.getItem('noir_biodetective_progress');
    if (saved) state.clearedCases = JSON.parse(saved);
    if (localStorage.getItem('noir_expert_mode') === 'true') state.expertMode = true;
  } catch (e) {}

  function isExpertMode() {
    return state.expertMode;
  }

  function stopCrisisTimer() {
    if (state.crisisInterval) {
      clearInterval(state.crisisInterval);
      state.crisisInterval = null;
    }
    const el = document.getElementById('hud-crisis-timer');
    if (el) el.classList.add('hidden');
  }

  function startCrisisTimer(caseId) {
    stopCrisisTimer();
    if (caseId !== 'case6' && caseId !== 'case7' && caseId !== 'case10') return;
    state.crisisSeconds = 300;
    state.crisisPaused = false;
    const el = document.getElementById('hud-crisis-timer');
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('inline-flex');
    const draw = () => {
      const m = String(Math.floor(state.crisisSeconds / 60)).padStart(2, '0');
      const s = String(state.crisisSeconds % 60).padStart(2, '0');
      el.textContent = state.crisisPaused ? `⏸ ${m}:${s}` : `⏱ ${m}:${s}`;
    };
    draw();
    state.crisisInterval = setInterval(() => {
      if (state.crisisPaused) return;
      if (state.crisisSeconds > 0) {
        state.crisisSeconds--;
        draw();
      } else {
        stopCrisisTimer();
        showToast(I18n.t('⏰ 危機倒數歸零！請加緊速度完成鑑識與推理！', '⏰ Crisis timer expired! Hurry to solve the case!'), 'warning');
      }
    }, 1000);
  }

  function saveProgress() {
    try {
      localStorage.setItem('noir_biodetective_progress', JSON.stringify(state.clearedCases));
    } catch (e) {}
  }

  function init() {
    bindGlobalButtons();
    updateLangButtons();
    renderEncyclopedia();
    I18n.onChange(() => refreshCurrentView());
    openHub();
  }

  function updateLangButtons() {
    const cur = I18n.getMode();
    document.querySelectorAll('.lang-switch-btn').forEach(btn => {
      const active = btn.getAttribute('data-lang') === cur;
      btn.className = `lang-switch-btn px-2.5 py-1 rounded-md transition-colors ${
        active ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
      }`;
    });
  }

  function refreshCurrentView() {
    updateLangButtons();
    renderEncyclopedia();
    if (!document.getElementById('vn-dialogue-bar').classList.contains('hidden')) {
      renderDialogueLine();
    }
    if (state.view === 'hub') {
      renderHub();
    } else if (state.view === 'endless') {
      EndlessEngine.rerender();
    } else {
      updateHUD();
      const caseData = CASES.find(c => c.id === state.caseId);
      const mountEl = document.getElementById('workspace-content');
      if (state.phase === 'scene') SceneEngine.rerender();
      else if (state.phase === 'deduction') DeductionEngine.rerender();
      else if (state.phase === 'lab' && caseData) {
        if (caseData.labType === 'elisa') LabELISA.rerender();
        else if (caseData.labType === 'gel') LabGel.rerender();
        else if (caseData.labType === 'tlc') LabTLC.rerender();
        else if (caseData.labType === 'blood') LabBlood.rerender();
        else if (caseData.labType === 'titration') LabTitration.rerender();
        else if (caseData.labType === 'gcms') LabGCMS.rerender();
        else if (caseData.labType === 'kinetics') LabKinetics.rerender();
        else if (caseData.labType === 'western') LabWestern.rerender();
        else if (caseData.labType === 'sanger') LabSanger.rerender();
        else if (caseData.labType === 'polarimeter') LabPolarimeter.rerender();
      }
    }
  }

  function bindGlobalButtons() {
    document.querySelectorAll('.lang-switch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        I18n.setMode(btn.getAttribute('data-lang'));
      });
    });

    const voiceBtn = document.getElementById('btn-voice-toggle');
    if (voiceBtn && typeof VoiceActor !== 'undefined') {
      voiceBtn.textContent = VoiceActor.isEnabled() ? '🎙 Voice: ON' : '🎙 Voice: OFF';
      voiceBtn.addEventListener('click', () => {
        const on = VoiceActor.toggle();
        voiceBtn.textContent = on ? '🎙 Voice: ON' : '🎙 Voice: OFF';
      });
    }

    document.getElementById('btn-bgm-toggle').addEventListener('click', () => {
      const on = SoundFX.toggleBGM();
      document.getElementById('btn-bgm-toggle').textContent = on ? '🎵 BGM: ON' : '🎵 BGM: OFF';
    });

    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      const isMuted = SoundFX.toggleMute();
      document.getElementById('btn-sound-toggle').textContent = isMuted ? '🔇 SFX: OFF' : '🔊 SFX: ON';
    });

    const diffBtn = document.getElementById('btn-difficulty-toggle');
    const syncDiffBtn = () => {
      if (!diffBtn) return;
      if (state.expertMode) {
        diffBtn.textContent = I18n.t('🔴 專家模式', '🔴 Expert');
        diffBtn.className = 'px-3 py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/50 text-xs font-bold text-rose-200 transition-colors';
      } else {
        diffBtn.textContent = I18n.t('🟢 實習生', '🟢 Normal');
        diffBtn.className = 'px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-bold text-emerald-200 transition-colors';
      }
    };
    syncDiffBtn();
    if (diffBtn) {
      diffBtn.addEventListener('click', () => {
        state.expertMode = !state.expertMode;
        try { localStorage.setItem('noir_expert_mode', String(state.expertMode)); } catch (e) {}
        SoundFX.click();
        syncDiffBtn();
        showToast(state.expertMode
          ? I18n.t('已切換【🔴 鑑識專家模式】：關閉步驟提示、需自行計算數值，無失誤可奪 S+！', 'Switched to 🔴 Expert Mode: No step hints, manual calculations, unlock S+ Rank!')
          : I18n.t('已切換【🟢 實習生模式】：顯示推薦步驟與即時輔助讀值。', 'Switched to 🟢 Normal Mode: Guided steps & live readouts enabled.'), 'info');
        refreshCurrentView();
      });
    }

    const timerBtn = document.getElementById('hud-crisis-timer');
    if (timerBtn) {
      timerBtn.addEventListener('click', () => {
        state.crisisPaused = !state.crisisPaused;
        SoundFX.click();
      });
    }

    document.getElementById('btn-open-endless').addEventListener('click', () => {
      SoundFX.cutIn();
      openEndless();
    });

    document.getElementById('btn-open-archives').addEventListener('click', () => {
      SoundFX.click();
      renderArchives();
      document.getElementById('modal-archives').classList.remove('hidden');
    });
    document.getElementById('btn-close-archives').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-archives').classList.add('hidden');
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

    document.getElementById('btn-dialogue-replay').addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof VoiceActor !== 'undefined') VoiceActor.replay();
    });
    document.getElementById('btn-dialogue-next').addEventListener('click', (e) => { e.stopPropagation(); advanceDialogue(); });
    document.getElementById('btn-dialogue-skip').addEventListener('click', (e) => { e.stopPropagation(); closeDialogue(); });
    document.getElementById('vn-dialogue-bar').addEventListener('click', advanceDialogue);

    // Global anti-fatigue keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const encModal = document.getElementById('modal-encyclopedia');
      const arcModal = document.getElementById('modal-archives');
      if (e.key === 'Escape') {
        if (encModal && !encModal.classList.contains('hidden')) { encModal.classList.add('hidden'); return; }
        if (arcModal && !arcModal.classList.contains('hidden')) { arcModal.classList.add('hidden'); return; }
      }
      const vnBar = document.getElementById('vn-dialogue-bar');
      if (!vnBar.classList.contains('hidden') && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        advanceDialogue();
        return;
      }
      if (state.view === 'case' && state.phase === 'scene') {
        const k = e.key.toLowerCase();
        const modeMap = { q: 'normal', w: 'uv', e: 'luminol' };
        if (modeMap[k]) {
          const btn = document.querySelector(`#vision-toolbar button[data-mode="${modeMap[k]}"]`);
          if (btn) btn.click();
        }
      }
    });
  }

  function openHub() {
    state.view = 'hub';
    state.caseId = null;
    stopCrisisTimer();
    if (DeductionEngine.detachKeys) DeductionEngine.detachKeys();
    closeDialogue();
    SoundFX.setTheme('noir');
    document.getElementById('case-hud').classList.add('hidden');
    document.getElementById('btn-hub-return').classList.add('hidden');
    document.getElementById('hub-view').classList.remove('hidden');
    document.getElementById('workspace-view').classList.add('hidden');
    renderHub();
  }

  function openEndless() {
    state.view = 'endless';
    state.caseId = null;
    stopCrisisTimer();
    closeDialogue();
    SoundFX.setTheme('lab');
    document.getElementById('case-hud').classList.add('hidden');
    document.getElementById('btn-hub-return').classList.remove('hidden');
    document.getElementById('hub-view').classList.add('hidden');
    document.getElementById('workspace-view').classList.remove('hidden');
    EndlessEngine.mount(document.getElementById('workspace-content'));
  }

  function renderArchives() {
    const list = document.getElementById('archives-list');
    if (!list || typeof NOIR_ARCHIVES === 'undefined') return;
    list.innerHTML = NOIR_ARCHIVES.map(a => {
      const r = state.clearedCases[a.caseId];
      const unlocked = r === 'S' || r === 'S+';
      return `
        <div class="p-4 rounded-2xl border ${unlocked ? 'bg-slate-900/90 border-rose-500/40' : 'bg-slate-950/70 border-slate-800 opacity-65'}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[11px] font-mono-sci font-bold ${unlocked ? 'text-rose-400' : 'text-slate-500'}">${a.code}</span>
            <span class="text-[10px] px-2 py-0.5 rounded font-mono-sci ${unlocked ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-500'}">${unlocked ? `UNLOCKED (${r})` : 'LOCKED · NEED S RANK'}</span>
          </div>
          <h4 class="text-sm font-bold text-white mb-1">${unlocked ? I18n.t(a.title, a.titleEn) : I18n.t('██████ 機密鎖定中', '██████ CLASSIFIED')}</h4>
          <p class="text-xs text-slate-300 leading-relaxed">${unlocked ? I18n.block(a.text, a.textEn) : I18n.t('以 S 或 S+ 評級偵破對應案件即可解鎖此黑鴉組織機密檔案。', 'Clear the corresponding case with S or S+ rank to decrypt this dossier.')}</p>
        </div>
      `;
    }).join('');
  }

  function renderHub() {
    const clearedCount = Object.keys(state.clearedCases).length;
    const sCount = Object.values(state.clearedCases).filter(r => r === 'S' || r === 'S+').length;
    const grid = document.getElementById('case-cards-grid');
    document.getElementById('hub-progress-badge').textContent = I18n.t(
      `已偵破：${clearedCount} / ${CASES.length} ｜ S級：${sCount}`,
      `Solved: ${clearedCount} / ${CASES.length} | S-Rank: ${sCount}`
    );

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
            <h3 class="text-xl font-serif-jp font-black text-white group-hover:text-sky-300 transition-colors">
              ${I18n.block(c.title, c.titleEn, 'text-xs font-tech text-sky-300/90 font-bold block mt-0.5 uppercase tracking-wider')}
            </h3>
            <p class="text-xs text-slate-400 mt-1 mb-3">${I18n.t(c.subtitle, c.subtitleEn)}</p>
            <p class="text-xs text-slate-300 leading-relaxed mb-4">${I18n.block(c.briefing, c.briefingEn, 'text-[11px] text-slate-400 mt-1.5 block leading-relaxed')}</p>
            <div class="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 mb-4">
              <div class="text-[10px] text-rose-400 font-bold uppercase tracking-wider mb-1">🧪 ${I18n.t('核心生化實驗', 'Core Bio-Lab')}</div>
              <div class="text-xs font-bold text-slate-100">${I18n.t(c.labName, c.labNameEn)}</div>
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
            ${rank ? I18n.t('重新調查此案', 'Replay Case') : I18n.t('啟動調查任務 →', 'Start Investigation →')}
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
    startCrisisTimer(caseId);
    mountCurrentPhase();

    if (caseData.introDialogues) {
      showDialogue(caseData.introDialogues);
    }
  }

  function setPhase(newPhase) {
    if (DeductionEngine.detachKeys) DeductionEngine.detachKeys();
    state.phase = newPhase;
    updateHUD();
    startCrisisTimer(caseId);
    mountCurrentPhase();
  }

  function resetShields() {
    state.shields = 3;
    updateHUD();
  }

  function updateHUD() {
    const caseData = CASES.find(c => c.id === state.caseId);
    if (!caseData) return;

    document.getElementById('hud-case-title').textContent = `${caseData.code} · ${I18n.t(caseData.title, caseData.titleEn)}`;
    document.getElementById('hud-shields').innerHTML = Array.from({ length: 3 }, (_, i) =>
      `<span class="${i < state.shields ? 'text-rose-500' : 'text-slate-700'} text-base">♥</span>`
    ).join('');

    const phases = [
      { id: 'scene', label: I18n.t('01 現場搜查', '01 Scene') },
      { id: 'lab', label: I18n.t('02 生化鑑識', '02 Bio-Lab') },
      { id: 'deduction', label: I18n.t('03 真相推理', '03 Deduction') }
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
      SoundFX.setTheme('noir');
      SceneEngine.mount(caseData, mountEl, {
        onProceedToLab: () => setPhase('lab')
      });
    } else if (state.phase === 'lab') {
      SoundFX.setTheme('lab');
      const callbacks = { onLabComplete: () => setPhase('deduction') };
      if (caseData.labType === 'elisa') LabELISA.mount(mountEl, callbacks);
      else if (caseData.labType === 'gel') LabGel.mount(mountEl, callbacks);
      else if (caseData.labType === 'tlc') LabTLC.mount(mountEl, callbacks);
      else if (caseData.labType === 'blood') LabBlood.mount(mountEl, callbacks);
      else if (caseData.labType === 'titration') LabTitration.mount(mountEl, callbacks);
      else if (caseData.labType === 'gcms') LabGCMS.mount(mountEl, callbacks);
      else if (caseData.labType === 'kinetics') LabKinetics.mount(mountEl, callbacks);
      else if (caseData.labType === 'western') LabWestern.mount(mountEl, callbacks);
      else if (caseData.labType === 'sanger') LabSanger.mount(mountEl, callbacks);
      else if (caseData.labType === 'polarimeter') LabPolarimeter.mount(mountEl, callbacks);
    } else if (state.phase === 'deduction') {
      SoundFX.setTheme('deduction');
      DeductionEngine.mount(caseData, mountEl, {
        onCaseCleared: (cid, rank) => {
          state.clearedCases[cid] = rank;
          saveProgress();
        }
      });
    }
  }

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
    avatarWrap.innerHTML = `<img src="${char.avatar}" alt="${char.name}" class="w-full h-full object-cover"/>`;

    const nameColor = char.theme === 'crimson' ? 'text-rose-400' : char.theme === 'emerald' ? 'text-emerald-400' : 'text-sky-400';
    document.getElementById('vn-speaker').innerHTML = `<span class="${nameColor}">${I18n.t(char.name, char.nameEn)}</span> <span class="text-[11px] text-slate-400 font-normal ml-2">${I18n.t(char.title, char.titleEn)}</span>`;
    document.getElementById('vn-text').innerHTML = I18n.block(line.text, line.textEn, 'text-[11px] text-sky-200/80 mt-1 block');
    document.getElementById('vn-counter').textContent = `${state.dialogueIdx + 1} / ${state.dialogueQueue.length}`;
    if (typeof VoiceActor !== 'undefined') {
      VoiceActor.speak(line.speaker, line.text, line.textEn);
    }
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
    if (typeof VoiceActor !== 'undefined') VoiceActor.stop();
    document.getElementById('vn-dialogue-bar').classList.add('hidden');
    state.dialogueQueue = [];
    state.dialogueIdx = 0;
  }

  function triggerCutIn(title, subtitle) {
    const overlay = document.getElementById('cutin-overlay');
    document.getElementById('cutin-title').textContent = title;
    document.getElementById('cutin-sub').textContent = subtitle;
    overlay.classList.remove('hidden');
    SoundFX.cutIn();
    if (typeof VoiceActor !== 'undefined') {
      VoiceActor.speak('soma', '真相永遠只有一個！', 'There is only one truth!');
    }
    setTimeout(() => {
      overlay.classList.add('hidden');
    }, 2050);
  }

  function damageShield() {
    state.shields = Math.max(0, state.shields - 1);
    updateHUD();
    return state.shields;
  }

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
    toast.className = `px-5 py-2.5 rounded-full border text-white text-xs sm:text-sm font-bold shadow-2xl animate-fade-up backdrop-blur-md text-center ${bg}`;
    toast.textContent = msg;
    box.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  function renderEncyclopedia() {
    const list = document.getElementById('encyclopedia-list');
    const mode = I18n.getMode();
    list.innerHTML = ENCYCLOPEDIA_ENTRIES.map(e => `
      <div class="p-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-[11px] px-2.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold">${I18n.t(e.tag, e.tagEn)}</span>
          <span class="text-[11px] text-amber-300 font-mono-sci">${I18n.t(e.level, e.levelEn)}</span>
        </div>
        <h4 class="text-lg font-bold text-white">${I18n.block(e.title, e.titleEn, 'text-xs text-sky-300 font-normal block mt-0.5')}</h4>
        <p class="text-xs text-slate-300 leading-relaxed">${I18n.block(e.summary, e.summaryEn)}</p>
        ${mode !== 'en' ? `
          <ul class="list-disc pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed pt-1">
            ${e.details.map(d => `<li>${d}</li>`).join('')}
          </ul>
        ` : ''}
        ${mode !== 'zh' && e.detailsEn ? `
          <ul class="list-disc pl-5 space-y-1.5 text-xs text-sky-200/80 leading-relaxed pt-1 border-t border-slate-800">
            ${e.detailsEn.map(d => `<li>${d}</li>`).join('')}
          </ul>
        ` : ''}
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
    resetShields,
    isExpertMode,
    jumpToPhase: setPhase,
    showToast
  };
})();

window.addEventListener('DOMContentLoaded', () => App.init());
