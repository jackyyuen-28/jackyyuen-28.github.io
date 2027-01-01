/* ==========================================================================
   Lab Engine 02: PCR Thermal Cycler + Agarose Gel Electrophoresis (Bilingual)
   ========================================================================== */

const LabGel = (() => {
  const LANES = [
    { id: 'ladder', name: 'DNA Ladder', nameEn: 'DNA Ladder', sub: '100-1000 bp', bands: [1000, 850, 700, 500, 300, 150], isLadder: true },
    { id: 'victim', name: '死者 佐伯', nameEn: 'Victim Saeki', sub: 'Victim Ref', bands: [920, 640, 410] },
    { id: 'sample_x', name: '現場血跡 X', nameEn: 'Sample X', sub: 'Trace Blood', bands: [850, 520, 280], highlight: true },
    { id: 'lin', name: '林 教授', nameEn: 'Prof. Lin', sub: 'Suspect A', bands: [900, 610, 350] },
    { id: 'gao', name: '高 助教', nameEn: 'TA Gao', sub: 'Suspect B', bands: [760, 480, 210] },
    { id: 'kuroda', name: '黑田 研究員', nameEn: 'Dr. Kuroda', sub: 'Suspect C', bands: [850, 520, 280] }
  ];

  let pcrDone = false;
  let pcrTemps = { denat: 70, anneal: 45, ext: 60 };
  let loadedLanes = new Set();
  let polarity = null;
  let gelRunState = 'idle';
  let uvOn = false;
  let selectedLane = null;
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    pcrDone = false;
    pcrTemps = { denat: 70, anneal: 45, ext: 60 };
    loadedLanes = new Set();
    polarity = null;
    gelRunState = 'idle';
    uvOn = false;
    selectedLane = null;
    render();
  }

  function rerender() {
    if (container) render();
  }

  function bpToPercent(bp) {
    const logMin = Math.log10(120);
    const logMax = Math.log10(1100);
    const norm = (logMax - Math.log10(bp)) / (logMax - logMin);
    return Math.max(14, Math.min(88, Math.round(14 + norm * 74)));
  }

  function runPCR() {
    if (pcrTemps.denat < 92 || pcrTemps.denat > 98) {
      SoundFX.error();
      App.showToast(I18n.t('變性溫度錯誤！需 94~96°C 才能打開雙股氫鍵。', 'Denaturation temp invalid! Needs 94–96°C.'), 'error');
      return;
    }
    if (pcrTemps.anneal < 52 || pcrTemps.anneal > 64) {
      SoundFX.error();
      App.showToast(I18n.t('黏合溫度錯誤！需設定於 55~62°C。', 'Annealing temp invalid! Set 55–62°C.'), 'error');
      return;
    }
    if (pcrTemps.ext < 68 || pcrTemps.ext > 75) {
      SoundFX.error();
      App.showToast(I18n.t('延伸溫度錯誤！Taq 聚合酶最佳活性溫度為 72°C。', 'Extension temp invalid! Taq polymerase peaks at 72°C.'), 'error');
      return;
    }
    pcrDone = true;
    SoundFX.victory();
    App.showToast(I18n.t('PCR 30 循環完成！微量 DNA 已指數擴增 2³⁰ 倍！', '30-cycle PCR complete! Trace DNA amplified 2³⁰-fold!'), 'success');
    render();
  }

  function runElectrophoresis() {
    if (!pcrDone) {
      SoundFX.error();
      App.showToast(I18n.t('請先完成階段 1 的 PCR 擴增！', 'Complete Stage 1 PCR amplification first!'), 'warning');
      return;
    }
    if (!loadedLanes.has('ladder') || !loadedLanes.has('sample_x') || loadedLanes.size < 5) {
      SoundFX.error();
      App.showToast(I18n.t('請至少點樣 DNA Ladder、現場血跡 X 及嫌疑人 DNA 樣本！', 'Load Ladder, Sample X, and suspect DNA lanes first!'), 'warning');
      return;
    }
    if (!polarity) {
      SoundFX.error();
      App.showToast(I18n.t('請先選擇電泳槽電極方向！', 'Please select electrode polarity first!'), 'warning');
      return;
    }
    if (polarity === 'reversed') {
      gelRunState = 'ruined';
      SoundFX.error();
      App.showToast(I18n.t('電極接反！負電 DNA 逆向游出孔洞了！請重置並改為 (−) → (+)。', 'Polarity reversed! Negative DNA ran backward out of the wells!'), 'error');
      render();
      return;
    }

    gelRunState = 'running';
    SoundFX.uvSwitch();
    render();

    setTimeout(() => {
      gelRunState = 'done';
      SoundFX.clueFound();
      App.showToast(I18n.t('100V 電泳分離完成！請開啟 UV 302nm 透射儀觀察條帶！', '100V run complete! Turn on the UV 302nm Transilluminator!'), 'success');
      render();
    }, 950);
  }

  function verifyAndProceed() {
    if (gelRunState !== 'done' || !uvOn) {
      SoundFX.error();
      App.showToast(I18n.t('請先完成電泳並開啟「UV 302nm 透射儀」判讀條帶！', 'Finish electrophoresis and enable UV 302nm first!'), 'warning');
      return;
    }
    if (!loadedLanes.has('kuroda') || !loadedLanes.has('sample_x')) {
      SoundFX.error();
      App.showToast(I18n.t('請確認已點樣現場血跡 X 與所有嫌疑人！', 'Ensure Sample X and all suspects are loaded!'), 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast(I18n.t('DNA 電泳比對確認！準備進入推理對決！', 'DNA match verified! Proceeding to Deduction!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4 ${pcrDone ? 'border-emerald-500/40' : 'border-sky-500/40'}">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STAGE 1 // ${I18n.t('PCR 溫控擴增儀', 'PCR Thermal Cycler')}</h3>
              <span class="text-[10px] px-2 py-0.5 rounded font-mono-sci ${pcrDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${pcrDone ? 'AMPLIFIED (2³⁰)' : 'READY'}</span>
            </div>
            <p class="text-[11px] text-slate-400 mb-3 leading-relaxed">
              ${I18n.t('設定正確的 PCR 三階段溫度以啟動耐熱 Taq 聚合酶擴增：', 'Set the 3-step PCR temperatures for Taq polymerase amplification:')}
            </p>
            <div class="space-y-2.5 text-xs">
              <div class="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <span class="text-rose-300 font-bold">① ${I18n.t('變性 Denaturation', 'Denaturation')}</span>
                <div class="flex items-center gap-1.5">
                  <input id="pcr-denat" type="number" value="${pcrTemps.denat}" min="60" max="100" class="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono-sci text-white" ${pcrDone ? 'disabled' : ''}/>
                  <span class="text-slate-400">°C</span>
                </div>
              </div>
              <div class="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <span class="text-sky-300 font-bold">② ${I18n.t('黏合 Annealing', 'Annealing')}</span>
                <div class="flex items-center gap-1.5">
                  <input id="pcr-anneal" type="number" value="${pcrTemps.anneal}" min="40" max="80" class="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono-sci text-white" ${pcrDone ? 'disabled' : ''}/>
                  <span class="text-slate-400">°C</span>
                </div>
              </div>
              <div class="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <span class="text-emerald-300 font-bold">③ ${I18n.t('延伸 Extension', 'Extension')}</span>
                <div class="flex items-center gap-1.5">
                  <input id="pcr-ext" type="number" value="${pcrTemps.ext}" min="50" max="90" class="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono-sci text-white" ${pcrDone ? 'disabled' : ''}/>
                  <span class="text-slate-400">°C</span>
                </div>
              </div>
            </div>
            <button id="btn-run-pcr" class="mt-3 w-full py-2.5 rounded-xl font-bold text-xs transition-all ${pcrDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default' : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg'}" ${pcrDone ? 'disabled' : ''}>
              ${pcrDone ? `✓ ${I18n.t('PCR 30 循環擴增完成', 'PCR Complete')}` : `▶ ${I18n.t('啟動 PCR 30 循環擴增', 'Run 30-Cycle PCR')}`}
            </button>
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-tech tracking-widest uppercase text-indigo-400 font-bold">STAGE 2 // ${I18n.t('點樣與電源', 'Load & Power')}</h3>
              <button id="btn-load-all" class="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-400/40 font-bold">
                ⚡ ${I18n.t('一鍵點樣', 'Load All')}
              </button>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              ${LANES.map(l => {
                const loaded = loadedLanes.has(l.id);
                return `
                  <button data-load-lane="${l.id}" class="p-2 rounded-lg border text-left transition-all ${loaded ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-700 hover:border-sky-400 text-slate-200'}" ${gelRunState !== 'idle' ? 'disabled' : ''}>
                    <div class="text-[11px] font-bold">${I18n.t(l.name, l.nameEn)} ${loaded ? '✓' : ''}</div>
                    <div class="text-[9px] text-slate-400 font-mono-sci">${l.sub}</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="pt-2 border-t border-slate-800">
              <div class="text-[11px] font-bold text-slate-300 mb-1.5">${I18n.t('電極方向（DNA 帶負電）', 'Electrode Polarity (DNA is negative)')}</div>
              <div class="grid grid-cols-2 gap-2">
                <button data-pol="correct" class="py-2 px-2 rounded-lg text-[11px] font-bold border transition-all ${polarity === 'correct' ? 'bg-sky-500/20 border-sky-400 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">
                  ${I18n.t('上(−) → 下(+)', 'Top(−) → Bot(+)')}
                </button>
                <button data-pol="reversed" class="py-2 px-2 rounded-lg text-[11px] font-bold border transition-all ${polarity === 'reversed' ? 'bg-rose-500/20 border-rose-400 text-rose-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">
                  ${I18n.t('上(+) → 下(−)', 'Top(+) → Bot(−)')}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1">
              <button id="btn-run-gel" class="py-2.5 rounded-xl font-bold text-xs bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg">⚡ ${I18n.t('通電 100V', 'Run 100V')}</button>
              <button id="btn-reset-gel" class="py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600">↺ ${I18n.t('重置凝膠', 'Reset Gel')}</button>
            </div>
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <button id="btn-toggle-uv" class="px-4 py-2 rounded-xl text-xs font-bold border transition-all ${uvOn ? 'bg-violet-600 border-violet-300 text-white shadow-lg shadow-violet-500/40' : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'}">
                ${uvOn ? `🟣 ${I18n.t('UV 302nm 透射儀：開啟', 'UV 302nm: ON')}` : `⚫ ${I18n.t('開啟 UV 302nm 透射儀', 'Enable UV 302nm')}`}
              </button>
              <span class="text-xs text-slate-400">${I18n.t('點擊泳道檢視鹼基對 (bp)', 'Click lane to inspect bp sizes')}</span>
            </div>
            <button id="btn-gel-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">
              ✓ ${I18n.t('鎖定 DNA 比對 → 進入推理', 'Confirm Match → Deduce')}
            </button>
          </div>

          <div class="anime-card rounded-2xl p-5 flex-1 flex flex-col">
            <div class="flex items-center justify-between text-xs font-mono-sci mb-2 px-2">
              <span class="${polarity === 'correct' ? 'text-sky-400' : 'text-rose-400'} font-bold">
                ${polarity === 'correct' ? '━━━ CATHODE (−) ━━━' : '━━━ ANODE (+) [REVERSED] ━━━'}
              </span>
              <span class="text-slate-500">1.5% Agarose // TAE // 100V</span>
            </div>

            <div class="mobile-scroll-x">
            <div class="gel-matrix ${uvOn ? 'uv-on' : ''} relative rounded-xl p-4 h-[360px] min-w-[460px] grid grid-cols-6 gap-3 overflow-hidden transition-all duration-500">
              ${LANES.map(lane => {
                const isLoaded = loadedLanes.has(lane.id);
                const isSelected = selectedLane === lane.id;
                return `
                  <div data-inspect-lane="${lane.id}" class="relative h-full flex flex-col items-center cursor-pointer rounded-lg transition-all ${isSelected ? 'bg-white/5 ring-1 ring-sky-400/60' : 'hover:bg-white/[0.03]'}">
                    <div class="text-[10px] font-bold text-center ${lane.highlight ? 'text-amber-300' : 'text-slate-300'} mb-1.5 leading-tight">
                      ${I18n.t(lane.name, lane.nameEn)}
                    </div>
                    <div class="w-10 h-3 rounded-sm border ${isLoaded ? 'bg-blue-600/80 border-blue-300' : 'bg-slate-950/80 border-slate-600'} mb-1"></div>
                    <div class="relative flex-1 w-full">
                      ${isLoaded && gelRunState === 'done' ? lane.bands.map(bp => {
                        const topPct = bpToPercent(bp);
                        const bandColor = uvOn ? (lane.isLadder ? 'bg-amber-300 shadow-[0_0_10px_#fcd34d]' : lane.highlight ? 'bg-cyan-300 animate-uv-band' : 'bg-emerald-400 animate-uv-band') : 'bg-sky-400/20';
                        return `<div style="top: ${topPct}%;" class="absolute left-1/2 -translate-x-1/2 w-9 sm:w-11 h-1.5 rounded-full ${bandColor} transition-all duration-700 flex items-center justify-end">${uvOn && (lane.isLadder || isSelected) ? `<span class="text-[9px] font-mono-sci text-white/90 translate-x-7 whitespace-nowrap">${bp}</span>` : ''}</div>`;
                      }).join('') : ''}
                      ${isLoaded && gelRunState === 'running' ? `<div class="absolute top-1/2 left-1/2 -translate-x-1/2 w-8 h-12 bg-blue-500/30 rounded animate-pulse"></div>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}

              ${gelRunState === 'ruined' ? `
                <div class="absolute inset-0 bg-rose-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6">
                  <div class="text-3xl mb-2">⚠️</div>
                  <div class="text-rose-200 font-bold text-base mb-1">${I18n.t('樣本泳動方向錯誤！', 'Reversed Migration!')}</div>
                  <p class="text-xs text-rose-300 max-w-md">${I18n.t('DNA 帶負電，請重置凝膠並改為「上(−) → 下(+)」。', 'DNA is negatively charged—reset and set Top(−) → Bot(+).')}</p>
                </div>
              ` : ''}
            </div>
            </div>

            <div class="flex items-center justify-between text-xs font-mono-sci mt-2 px-2">
              <span class="${polarity === 'correct' ? 'text-rose-400' : 'text-sky-400'} font-bold">${polarity === 'correct' ? '━━━ ANODE (+) ━━━' : '━━━ CATHODE (−) ━━━'}</span>
              <span class="text-slate-400">
                ${selectedLane ? (() => { const l = LANES.find(x => x.id === selectedLane); return `${I18n.t(l.name, l.nameEn)}: ${l.bands.join(' / ')} bp`; })() : I18n.t('提示：片段越短 (bp 越小) 跑得越靠近底部正極', 'Tip: Shorter fragments migrate faster toward (+)')}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;

    const dIn = container.querySelector('#pcr-denat');
    const aIn = container.querySelector('#pcr-anneal');
    const eIn = container.querySelector('#pcr-ext');
    if (dIn) dIn.addEventListener('change', e => pcrTemps.denat = Number(e.target.value));
    if (aIn) aIn.addEventListener('change', e => pcrTemps.anneal = Number(e.target.value));
    if (eIn) eIn.addEventListener('change', e => pcrTemps.ext = Number(e.target.value));
    const pcrBtn = container.querySelector('#btn-run-pcr');
    if (pcrBtn && !pcrDone) pcrBtn.addEventListener('click', runPCR);

    container.querySelectorAll('[data-load-lane]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (gelRunState !== 'idle') return;
        loadedLanes.add(btn.getAttribute('data-load-lane'));
        SoundFX.pipette();
        render();
      });
    });

    container.querySelector('#btn-load-all').addEventListener('click', () => {
      if (gelRunState !== 'idle') return;
      LANES.forEach(l => loadedLanes.add(l.id));
      SoundFX.pipette();
      App.showToast(I18n.t('已點入全部 6 組 DNA 樣本！', 'Loaded all 6 DNA lanes!'), 'success');
      render();
    });

    container.querySelectorAll('[data-pol]').forEach(btn => {
      btn.addEventListener('click', () => {
        polarity = btn.getAttribute('data-pol');
        SoundFX.click();
        render();
      });
    });

    container.querySelector('#btn-run-gel').addEventListener('click', runElectrophoresis);
    container.querySelector('#btn-reset-gel').addEventListener('click', () => {
      gelRunState = 'idle';
      uvOn = false;
      SoundFX.wash();
      render();
    });
    container.querySelector('#btn-toggle-uv').addEventListener('click', () => {
      uvOn = !uvOn;
      SoundFX.uvSwitch();
      render();
    });
    container.querySelectorAll('[data-inspect-lane]').forEach(el => {
      el.addEventListener('click', () => {
        selectedLane = el.getAttribute('data-inspect-lane');
        SoundFX.click();
        render();
      });
    });
    container.querySelector('#btn-gel-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount, rerender };
})();
