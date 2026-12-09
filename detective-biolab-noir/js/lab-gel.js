/* ==========================================================================
   Lab Engine 02: PCR Thermal Cycler + Agarose Gel Electrophoresis
   ========================================================================== */

const LabGel = (() => {
  const LANES = [
    { id: 'ladder', name: 'DNA Ladder', sub: '100-1000 bp', bands: [1000, 850, 700, 500, 300, 150], isLadder: true },
    { id: 'victim', name: '死者 佐伯', sub: 'Victim Ref', bands: [920, 640, 410] },
    { id: 'sample_x', name: '現場血跡 X', sub: '碎布微量血', bands: [850, 520, 280], highlight: true },
    { id: 'lin', name: '林 教授', sub: 'Suspect A', bands: [900, 610, 350] },
    { id: 'gao', name: '高 助教', sub: 'Suspect B', bands: [760, 480, 210] },
    { id: 'kuroda', name: '黑田 研究員', sub: 'Suspect C', bands: [850, 520, 280] }
  ];

  let pcrDone = false;
  let pcrTemps = { denat: 95, anneal: 58, ext: 72 };
  let loadedLanes = new Set();
  let polarity = 'correct'; // 'correct' (- to +) | 'reversed' (+ to -)
  let gelRunState = 'idle'; // 'idle' | 'running' | 'done' | 'ruined'
  let uvOn = false;
  let selectedLane = null;
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    pcrDone = false;
    pcrTemps = { denat: 95, anneal: 58, ext: 72 };
    loadedLanes = new Set();
    polarity = 'correct';
    gelRunState = 'idle';
    uvOn = false;
    selectedLane = null;
    render();
  }

  // Convert bp size to vertical % position on gel (smaller bp travels further down)
  function bpToPercent(bp) {
    // Log-linear migration curve from 1000bp (~16%) to 150bp (~86%)
    const logMin = Math.log10(120);
    const logMax = Math.log10(1100);
    const norm = (logMax - Math.log10(bp)) / (logMax - logMin);
    return Math.max(14, Math.min(88, Math.round(14 + norm * 74)));
  }

  function runPCR() {
    if (pcrTemps.denat < 92 || pcrTemps.denat > 98) {
      SoundFX.error();
      App.showToast('變性溫度 (Denaturation) 錯誤！需 94~96°C 才能打斷雙股 DNA 氫鍵。', 'error');
      return;
    }
    if (pcrTemps.anneal < 52 || pcrTemps.anneal > 64) {
      SoundFX.error();
      App.showToast('黏合溫度 (Annealing) 錯誤！通常需設定於 55~62°C 讓引子專一結合。', 'error');
      return;
    }
    if (pcrTemps.ext < 68 || pcrTemps.ext > 75) {
      SoundFX.error();
      App.showToast('延伸溫度 (Extension) 錯誤！Taq 聚合酶的最佳活性溫度為 72°C。', 'error');
      return;
    }
    pcrDone = true;
    SoundFX.victory();
    App.showToast('PCR 30 循環完成！微量血跡 DNA 已指數擴增 2³⁰ (約 10⁹ 倍)！', 'success');
    render();
  }

  function runElectrophoresis() {
    if (!pcrDone) {
      SoundFX.error();
      App.showToast('請先完成階段 1 的 PCR 擴增，否則微量血跡 DNA 濃度過低無法顯影！', 'warning');
      return;
    }
    if (!loadedLanes.has('ladder') || !loadedLanes.has('sample_x') || loadedLanes.size < 5) {
      SoundFX.error();
      App.showToast('請至少點樣 DNA Ladder、現場血跡 X 及嫌疑人 DNA 樣本！', 'warning');
      return;
    }

    if (polarity === 'reversed') {
      gelRunState = 'ruined';
      SoundFX.error();
      App.showToast('電極接反！DNA 磷酸骨架帶負電，被上方正極吸出孔洞跑進緩衝液了！請重設電泳槽並改為「負極(−) → 正極(+)」。', 'error');
      render();
      return;
    }

    gelRunState = 'running';
    SoundFX.uvSwitch();
    render();

    setTimeout(() => {
      gelRunState = 'done';
      SoundFX.clueFound();
      App.showToast('100V 電泳分離完成！請開啟「UV 302nm 透射儀」觀察 SYBR Safe 螢光條帶！', 'success');
      render();
    }, 950);
  }

  function verifyAndProceed() {
    if (gelRunState !== 'done' || !uvOn) {
      SoundFX.error();
      App.showToast('請先完成電泳分離並開啟「UV 302nm 透射儀」判讀 DNA 條帶！', 'warning');
      return;
    }
    if (!loadedLanes.has('kuroda') || !loadedLanes.has('sample_x')) {
      SoundFX.error();
      App.showToast('請確認已點樣「現場血跡 X」與所有嫌疑人檢體！', 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast('DNA 電泳比對確認！現場血跡 X 與黑田研究員完全吻合！', 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <!-- LEFT: Stage 1 PCR Thermal Cycler & Controls -->
        <div class="xl:col-span-4 space-y-4">
          <!-- PCR Thermal Cycler Card -->
          <div class="anime-card rounded-2xl p-4 ${pcrDone ? 'border-emerald-500/40' : 'border-sky-500/40'}">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STAGE 1 // PCR 溫控擴增儀</h3>
              <span class="text-[10px] px-2 py-0.5 rounded font-mono-sci ${pcrDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">
                ${pcrDone ? 'AMPLIFIED (2³⁰)' : 'READY'}
              </span>
            </div>
            <p class="text-[11px] text-slate-400 mb-3 leading-relaxed">
              桌角碎布血跡僅含奈克 (ng) 級微量 DNA。請設定正確的 PCR 三階段溫度以啟動耐熱 <span class="text-sky-300 font-mono-sci">Taq Polymerase</span> 擴增：
            </p>
            <div class="space-y-2.5 text-xs">
              <div class="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <span class="text-rose-300 font-bold">① 變性 Denaturation</span>
                <div class="flex items-center gap-1.5">
                  <input id="pcr-denat" type="number" value="${pcrTemps.denat}" min="60" max="100" class="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono-sci text-white" ${pcrDone ? 'disabled' : ''}/>
                  <span class="text-slate-400">°C</span>
                </div>
              </div>
              <div class="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <span class="text-sky-300 font-bold">② 黏合 Annealing</span>
                <div class="flex items-center gap-1.5">
                  <input id="pcr-anneal" type="number" value="${pcrTemps.anneal}" min="40" max="80" class="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono-sci text-white" ${pcrDone ? 'disabled' : ''}/>
                  <span class="text-slate-400">°C</span>
                </div>
              </div>
              <div class="flex items-center justify-between bg-slate-950/70 p-2 rounded-lg border border-slate-800">
                <span class="text-emerald-300 font-bold">③ 延伸 Extension</span>
                <div class="flex items-center gap-1.5">
                  <input id="pcr-ext" type="number" value="${pcrTemps.ext}" min="50" max="90" class="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono-sci text-white" ${pcrDone ? 'disabled' : ''}/>
                  <span class="text-slate-400">°C</span>
                </div>
              </div>
            </div>
            <button id="btn-run-pcr" class="mt-3 w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
              pcrDone
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/25'
            }" ${pcrDone ? 'disabled' : ''}>
              ${pcrDone ? '✓ PCR 30 循環擴增完成' : '▶ 啟動 PCR 30 循環擴增'}
            </button>
          </div>

          <!-- Stage 2: Sample Loading & Power Supply -->
          <div class="anime-card rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-tech tracking-widest uppercase text-indigo-400 font-bold">STAGE 2 // 點樣與電源設定</h3>
              <button id="btn-load-all" class="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-400/40 font-bold">
                ⚡ 一鍵全部點樣
              </button>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              ${LANES.map(l => {
                const loaded = loadedLanes.has(l.id);
                return `
                  <button data-load-lane="${l.id}" class="p-2 rounded-lg border text-left transition-all ${
                    loaded ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-700 hover:border-sky-400 text-slate-200'
                  }" ${gelRunState !== 'idle' ? 'disabled' : ''}>
                    <div class="text-[11px] font-bold">${l.name} ${loaded ? '✓' : ''}</div>
                    <div class="text-[9px] text-slate-400 font-mono-sci">${l.sub}</div>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Electrode Polarity Selector -->
            <div class="pt-2 border-t border-slate-800">
              <div class="text-[11px] font-bold text-slate-300 mb-1.5">電泳槽電極方向（DNA 磷酸骨架帶何種電荷？）</div>
              <div class="grid grid-cols-2 gap-2">
                <button data-pol="correct" class="py-2 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                  polarity === 'correct' ? 'bg-sky-500/20 border-sky-400 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-400'
                }">
                  上端 (−) → 下端 (+)
                </button>
                <button data-pol="reversed" class="py-2 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                  polarity === 'reversed' ? 'bg-rose-500/20 border-rose-400 text-rose-200' : 'bg-slate-900 border-slate-700 text-slate-400'
                }">
                  上端 (+) → 下端 (−)
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1">
              <button id="btn-run-gel" class="py-2.5 rounded-xl font-bold text-xs bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg">
                ⚡ 通電 100V 電泳
              </button>
              <button id="btn-reset-gel" class="py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600">
                ↺ 重置凝膠
              </button>
            </div>
          </div>
        </div>

        <!-- RIGHT: Agarose Gel Tank & UV Transilluminator -->
        <div class="xl:col-span-8 flex flex-col gap-4">
          <!-- Top Bar -->
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <button id="btn-toggle-uv" class="px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                uvOn
                  ? 'bg-violet-600 border-violet-300 text-white shadow-lg shadow-violet-500/40'
                  : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'
              }">
                ${uvOn ? '🟣 UV 302nm 透射儀：開啟 (SYBR Safe)' : '⚫ 開啟 UV 302nm 透射儀'}
              </button>
              <span class="text-xs text-slate-400">點擊任一泳道可檢視精確鹼基對 (bp) 數據</span>
            </div>
            <button id="btn-gel-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">
              ✓ 鎖定 DNA 比對結果 → 進入推理
            </button>
          </div>

          <!-- Interactive Agarose Gel Tank -->
          <div class="anime-card rounded-2xl p-5 flex-1 flex flex-col">
            <!-- Cathode Header -->
            <div class="flex items-center justify-between text-xs font-mono-sci mb-2 px-2">
              <span class="${polarity === 'correct' ? 'text-sky-400' : 'text-rose-400'} font-bold">
                ${polarity === 'correct' ? '━━━ 負極 CATHODE (−) ━━━' : '━━━ 正極 ANODE (+) [接反警告] ━━━'}
              </span>
              <span class="text-slate-500">1.5% Agarose Gel // TAE Buffer // 100V</span>
            </div>

            <!-- Gel Matrix -->
            <div class="gel-matrix ${uvOn ? 'uv-on' : ''} relative rounded-xl p-4 h-[360px] grid grid-cols-6 gap-3 overflow-hidden transition-all duration-500">
              ${LANES.map((lane, idx) => {
                const isLoaded = loadedLanes.has(lane.id);
                const isSelected = selectedLane === lane.id;
                return `
                  <div data-inspect-lane="${lane.id}" class="relative h-full flex flex-col items-center cursor-pointer rounded-lg transition-all ${isSelected ? 'bg-white/5 ring-1 ring-sky-400/60' : 'hover:bg-white/[0.03]'}">
                    <!-- Lane Title -->
                    <div class="text-[10px] font-bold text-center ${lane.highlight ? 'text-amber-300' : 'text-slate-300'} mb-1.5 leading-tight">
                      ${lane.name}
                    </div>
                    <!-- Sample Well -->
                    <div class="w-10 h-3 rounded-sm border ${isLoaded ? 'bg-blue-600/80 border-blue-300' : 'bg-slate-950/80 border-slate-600'} mb-1"></div>

                    <!-- DNA Bands Area -->
                    <div class="relative flex-1 w-full">
                      ${isLoaded && gelRunState === 'done' ? lane.bands.map(bp => {
                        const topPct = bpToPercent(bp);
                        const bandColor = uvOn
                          ? (lane.isLadder ? 'bg-amber-300 shadow-[0_0_10px_#fcd34d]' : lane.highlight ? 'bg-cyan-300 animate-uv-band' : 'bg-emerald-400 animate-uv-band')
                          : 'bg-sky-400/20';
                        return `
                          <div style="top: ${topPct}%;" class="absolute left-1/2 -translate-x-1/2 w-9 sm:w-11 h-1.5 rounded-full ${bandColor} transition-all duration-700 flex items-center justify-end">
                            ${uvOn && (lane.isLadder || isSelected) ? `<span class="text-[9px] font-mono-sci text-white/90 translate-x-7 whitespace-nowrap">${bp}</span>` : ''}
                          </div>
                        `;
                      }).join('') : ''}

                      ${isLoaded && gelRunState === 'running' ? `
                        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 w-8 h-12 bg-blue-500/30 rounded animate-pulse"></div>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('')}

              ${gelRunState === 'ruined' ? `
                <div class="absolute inset-0 bg-rose-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6">
                  <div class="text-3xl mb-2">⚠️</div>
                  <div class="text-rose-200 font-bold text-base mb-1">樣本泳動方向錯誤！</div>
                  <p class="text-xs text-rose-300 max-w-md">DNA 骨架含帶負電的磷酸基團，正極設在上方導致 DNA 逆向游出凝膠孔洞。請點擊「重置凝膠」並將電極改為「上端 (−) → 下端 (+)」。</p>
                </div>
              ` : ''}
            </div>

            <!-- Anode Footer -->
            <div class="flex items-center justify-between text-xs font-mono-sci mt-2 px-2">
              <span class="${polarity === 'correct' ? 'text-rose-400' : 'text-sky-400'} font-bold">
                ${polarity === 'correct' ? '━━━ 正極 ANODE (+) [DNA 泳動目標] ━━━' : '━━━ 負極 CATHODE (−) ━━━'}
              </span>
              <span class="text-slate-400">
                ${selectedLane ? (() => {
                  const l = LANES.find(x => x.id === selectedLane);
                  return `選定泳道【${l.name}】：${l.bands.join(' / ')} bp`;
                })() : '提示：片段越短 (bp 越小) 跑得越靠近底部正極'}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind PCR inputs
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
      App.showToast('已使用微量移液器將全部 6 組 DNA 樣本點入凝膠孔！', 'success');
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

  return { mount };
})();
