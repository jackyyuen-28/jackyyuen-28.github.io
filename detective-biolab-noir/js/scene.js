/* ==========================================================================
   Phase 1: Interactive Crime Scene Investigation Engine (Bilingual)
   ========================================================================== */

const SceneEngine = (() => {
  let currentCase = null;
  let visionMode = 'normal';
  let collectedIds = new Set();
  let sideTab = 'evidence';
  let containerRef = null;
  let onReadyForLab = null;

  function mount(caseData, containerEl, callbacks) {
    currentCase = caseData;
    visionMode = 'normal';
    collectedIds = new Set();
    sideTab = 'evidence';
    containerRef = containerEl;
    onReadyForLab = callbacks.onProceedToLab;
    render();
  }

  function rerender() {
    if (currentCase && containerRef) render();
  }

  function isHotspotVisible(hs) {
    if (hs.modeRequired === 'any') return true;
    return hs.modeRequired === visionMode || collectedIds.has(hs.id);
  }

  function render() {
    const reqCount = currentCase.requiredClues.length;
    const foundReqCount = currentCase.requiredClues.filter(id => collectedIds.has(id)).length;
    const allReqFound = foundReqCount >= reqCount;

    containerRef.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-8 flex flex-col gap-3">
          <div class="anime-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold px-2 py-1 rounded bg-sky-500/10 border border-sky-500/30">
                ${I18n.t('現場光學濾鏡', 'Optics Filter')}
              </span>
              <div class="flex flex-wrap gap-1.5" id="vision-toolbar">
                <button data-mode="normal" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${visionMode === 'normal' ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                  👁 ${I18n.t('肉眼勘查', 'Normal')}
                </button>
                <button data-mode="uv" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${visionMode === 'uv' ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                  🟣 ${I18n.t('UV 365nm 燈', 'UV 365nm')}
                </button>
                <button data-mode="luminol" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${visionMode === 'luminol' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                  💧 ${I18n.t('魯米諾噴霧', 'Luminol')}
                </button>
              </div>
            </div>
            <div class="text-xs font-mono-sci text-slate-400">
              ${I18n.t('關鍵證物', 'Key Clues')}：<span class="${allReqFound ? 'text-emerald-400' : 'text-amber-400'} font-bold">${foundReqCount} / ${reqCount}</span>
            </div>
          </div>

          <div class="scene-mode-${visionMode} scene-reticle relative w-full aspect-video rounded-2xl overflow-hidden border-2 ${visionMode === 'uv' ? 'border-violet-500/70' : visionMode === 'luminol' ? 'border-cyan-400/70' : 'border-slate-700/80'} shadow-2xl bg-slate-950">
            ${AnimeArtwork.renderSceneBackdrop(currentCase.sceneKey, visionMode)}

            <div class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-mono-sci font-bold backdrop-blur-md border ${
              visionMode === 'uv'
                ? 'bg-violet-950/80 border-violet-400/60 text-violet-200'
                : visionMode === 'luminol'
                ? 'bg-cyan-950/80 border-cyan-400/60 text-cyan-200'
                : 'bg-slate-950/75 border-slate-600/60 text-slate-300'
            }">
              MODE: ${visionMode === 'normal' ? 'STANDARD OPTICS' : visionMode === 'uv' ? 'UV-A 365nm FLUORESCENCE' : 'LUMINOL + H₂O₂ CHEMILUMINESCENCE'}
            </div>

            ${currentCase.hotspots.map(hs => {
              if (!isHotspotVisible(hs)) return '';
              const found = collectedIds.has(hs.id);
              const pinColor = found
                ? 'bg-emerald-500/90 border-emerald-200 text-emerald-200'
                : hs.modeRequired === 'luminol'
                ? 'bg-cyan-500/90 border-cyan-200 text-cyan-200'
                : hs.modeRequired === 'uv'
                ? 'bg-violet-500/90 border-violet-200 text-violet-200'
                : 'bg-amber-500/90 border-amber-200 text-amber-200';
              return `
                <button data-hotspot="${hs.id}" style="left: ${hs.x}%; top: ${hs.y}%;" class="scene-hotspot group flex flex-col items-center">
                  <span class="relative w-9 h-9 sm:w-8 sm:h-8 rounded-full border-2 ${pinColor} flex items-center justify-center shadow-lg font-bold text-xs text-slate-950">
                    ${found ? '✓' : '!'}
                    ${found ? '' : '<span class="hotspot-ping"></span>'}
                  </span>
                  <span class="hotspot-label mt-1 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700 text-[10px] sm:text-[11px] font-bold text-white whitespace-nowrap shadow-md group-hover:border-sky-400">
                    ${I18n.t(hs.label, hs.labelEn)}
                  </span>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Mobile Quick-Tap Clue Bar (makes tapping clues effortless on narrow phones) -->
          <div class="flex md:hidden flex-wrap gap-1.5 px-1">
            ${currentCase.hotspots.filter(isHotspotVisible).map(hs => {
              const found = collectedIds.has(hs.id);
              return `
                <button data-hotspot="${hs.id}" class="px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${found ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-amber-500/20 border-amber-400/60 text-amber-200'}">
                  ${found ? '✓' : '🔍'} ${I18n.t(hs.label, hs.labelEn)}
                </button>
              `;
            }).join('')}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <div>
              <span class="text-sky-400 font-bold">💡 ${I18n.t('搜查提示', 'Tip')}：</span>
              <span>${I18n.t('點擊閃爍標記採集物證；快捷鍵 Q / W / E 切換 肉眼 / UV / 魯米諾！', 'Click glowing markers. Keys Q / W / E switch Normal / UV / Luminol!')}</span>
            </div>
            <button id="btn-go-lab" class="px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              allReqFound
                ? 'bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white shadow-lg shadow-sky-500/30 cursor-pointer animate-pulse'
                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
            }" ${allReqFound ? '' : 'disabled'}>
              <span>${I18n.t('前往生化鑑識實驗室 →', 'Enter Forensic Bio-Lab →')}</span>
            </button>
          </div>
        </div>

        <div class="xl:col-span-4 anime-card rounded-2xl p-4 flex flex-col max-h-[600px]">
          <div class="grid grid-cols-2 gap-2 mb-4 bg-slate-950/70 p-1 rounded-xl border border-slate-800">
            <button data-sidetab="evidence" class="py-2 rounded-lg text-xs font-bold transition-all ${sideTab === 'evidence' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' : 'text-slate-400 hover:text-white'}">
              📦 ${I18n.t('證物袋', 'Evidence')} (${collectedIds.size}/${currentCase.hotspots.length})
            </button>
            <button data-sidetab="suspects" class="py-2 rounded-lg text-xs font-bold transition-all ${sideTab === 'suspects' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'text-slate-400 hover:text-white'}">
              🕵️ ${I18n.t('嫌疑人檔案', 'Suspects')} (${currentCase.suspects.length})
            </button>
          </div>
          <div class="flex-1 overflow-y-auto space-y-3 pr-1">
            ${sideTab === 'evidence' ? renderEvidenceList() : renderSuspectsList()}
          </div>
        </div>
      </div>
    `;

    containerRef.querySelectorAll('#vision-toolbar button').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        if (mode !== visionMode) {
          visionMode = mode;
          SoundFX.uvSwitch();
          render();
        }
      });
    });

    containerRef.querySelectorAll('[data-hotspot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-hotspot');
        const hs = currentCase.hotspots.find(h => h.id === id);
        if (!hs) return;
        const isNew = !collectedIds.has(id);
        collectedIds.add(id);
        SoundFX.clueFound();
        if (hs.dialogue) App.showDialogue([hs.dialogue]);
        if (isNew) App.showToast(I18n.t(`採集證物：${hs.evidenceTitle}`, `Collected: ${hs.evidenceTitleEn}`), 'success');
        render();
      });
    });

    containerRef.querySelectorAll('[data-sidetab]').forEach(btn => {
      btn.addEventListener('click', () => {
        sideTab = btn.getAttribute('data-sidetab');
        SoundFX.click();
        render();
      });
    });

    const goLabBtn = containerRef.querySelector('#btn-go-lab');
    if (goLabBtn && allReqFound) {
      goLabBtn.addEventListener('click', () => {
        SoundFX.cutIn();
        if (onReadyForLab) onReadyForLab();
      });
    }
  }

  function renderEvidenceList() {
    if (collectedIds.size === 0) {
      return `<div class="text-center py-12 text-slate-500 text-sm"><div class="text-3xl mb-2">🔍</div>${I18n.block('尚未採集任何證物。請點擊現場標記開始搜查！', 'No evidence collected yet. Click scene markers to investigate!')}</div>`;
    }
    return currentCase.hotspots.filter(h => collectedIds.has(h.id)).map(h => `
      <div class="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 animate-fade-up">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-bold text-emerald-300">${I18n.t(h.evidenceTitle, h.evidenceTitleEn)}</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono-sci">VERIFIED</span>
        </div>
        <p class="text-xs text-slate-300 leading-relaxed">${I18n.block(h.evidenceDesc, h.evidenceDescEn)}</p>
      </div>
    `).join('');
  }

  function renderSuspectsList() {
    return currentCase.suspects.map(s => `
      <div class="p-3.5 rounded-xl bg-slate-900/90 border border-rose-500/25">
        <div class="flex items-center justify-between mb-1">
          <h4 class="font-bold text-sm text-white">${I18n.t(s.name, s.nameEn)}</h4>
          <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">${I18n.t(s.role, s.roleEn)}</span>
        </div>
        <p class="text-xs text-amber-200/90 italic bg-slate-950/70 p-2 rounded-lg border border-slate-800 my-2">${I18n.block(s.alibi, s.alibiEn)}</p>
        <p class="text-[11px] text-rose-300"><strong class="text-rose-400">${I18n.t('調查備註', 'Note')}：</strong>${I18n.block(s.motive, s.motiveEn)}</p>
      </div>
    `).join('');
  }

  return { mount, rerender };
})();
