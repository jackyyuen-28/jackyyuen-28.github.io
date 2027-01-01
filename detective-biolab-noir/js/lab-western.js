/* ==========================================================================
   Lab Engine 08: SDS-PAGE + Western Blot (ECL Chemiluminescence) (Bilingual)
   Separates proteins by molecular weight (kDa) to distinguish NOIR-P42 (42 kDa)
   from cross-reactive harmless protein (68 kDa) and normal insulin (5.8 kDa).
   ========================================================================== */

const LabWestern = (() => {
  const LANES = [
    { id: 'ladder', name: '蛋白標記', nameEn: 'kDa Ladder', sub: '15–100 kDa', sdsBands: [100, 68, 42, 25, 15], blotBands: [100, 68, 42, 25, 15], isLadder: true },
    { id: 'ctrl_p42', name: 'NOIR-P42 標準', nameEn: 'NOIR-P42 Std', sub: '42 kDa Ref', sdsBands: [42], blotBands: [42] },
    { id: 'victim', name: '現場針筒殘液', nameEn: 'Victim Syringe', sub: 'Evidence', sdsBands: [68, 42, 15], blotBands: [42], highlight: true },
    { id: 'vial_a', name: '林主任・胰島素', nameEn: 'Vial A (Dr. Lin)', sub: 'Batch #A', sdsBands: [68, 15], blotBands: [] },
    { id: 'vial_b', name: '森田・冷藏瓶', nameEn: 'Vial B (Morita)', sub: 'Batch #B', sdsBands: [68, 42, 15], blotBands: [42] }
  ];

  let stage = 'load'; // 'load' -> 'sds_done' -> 'transferred' -> 'blocked' -> 'ab1' -> 'ab2' -> 'ecl'
  let loaded = new Set();
  let washedAb1 = false;
  let washedAb2 = false;
  let selectedLane = null;
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    resetAll();
  }

  function rerender() {
    if (container) render();
  }

  function resetAll() {
    stage = 'load';
    loaded = new Set();
    washedAb1 = false;
    washedAb2 = false;
    selectedLane = null;
    render();
  }

  function kdaToPct(kda) {
    const logMin = Math.log10(12);
    const logMax = Math.log10(120);
    const norm = (logMax - Math.log10(kda)) / (logMax - logMin);
    return Math.max(12, Math.min(88, Math.round(12 + norm * 76)));
  }

  function runSDS() {
    if (loaded.size < 4 || !loaded.has('victim') || !loaded.has('ctrl_p42')) {
      SoundFX.error();
      App.showToast(I18n.t('請先點樣蛋白標記、NOIR-P42 標準品、現場針筒與嫌疑瓶！', 'Load Ladder, NOIR-P42 Std, Victim Syringe, and suspect vials first!'), 'warning');
      return;
    }
    stage = 'sds_done';
    SoundFX.uvSwitch();
    App.showToast(I18n.t('SDS-PAGE 變性電泳完成！蛋白質已依分子量 (kDa) 分離，請進行 PVDF 膜轉漬。', 'SDS-PAGE complete! Proteins separated by kDa—now Electro-transfer to PVDF membrane.'), 'success');
    render();
  }

  function doTransfer() {
    if (stage !== 'sds_done') {
      SoundFX.error();
      App.showToast(I18n.t('請先完成 SDS-PAGE 電泳！', 'Run SDS-PAGE first!'), 'warning');
      return;
    }
    stage = 'transferred';
    SoundFX.wash();
    App.showToast(I18n.t('電轉漬完成！蛋白質已移印至 PVDF 膜，請加入 5% 脫脂牛奶封閉液。', 'Electro-transfer complete! Now block membrane with 5% Skim Milk.'), 'success');
    render();
  }

  function doBlock() {
    if (stage !== 'transferred') {
      SoundFX.error();
      App.showToast(I18n.t('請先完成 PVDF 膜轉漬！', 'Complete PVDF transfer first!'), 'warning');
      return;
    }
    stage = 'blocked';
    SoundFX.pipette();
    App.showToast(I18n.t('膜封閉完成！請孵育一抗 (Anti-NOIR-P42 Primary Ab)。', 'Membrane blocked! Incubate with Anti-NOIR-P42 Primary Ab.'), 'info');
    render();
  }

  function doPrimaryAb() {
    if (stage !== 'blocked') {
      SoundFX.error();
      App.showToast(I18n.t('請先用脫脂牛奶封閉 PVDF 膜，避免抗體非專一性黏附！', 'Block membrane first to prevent non-specific antibody binding!'), 'warning');
      return;
    }
    stage = 'ab1';
    washedAb1 = false;
    SoundFX.pipette();
    App.showToast(I18n.t('已加入一抗！記得先用 TBST 洗滌，再加入 HRP 二抗。', 'Primary Ab added! Wash with TBST before adding HRP Secondary Ab.'), 'info');
    render();
  }

  function doWash() {
    if (stage === 'ab1') {
      washedAb1 = true;
      SoundFX.wash();
      App.showToast(I18n.t('TBST 洗滌完成！現在可加入 HRP 標記二抗。', 'TBST wash done! Now add HRP Secondary Ab.'), 'success');
      render();
    } else if (stage === 'ab2') {
      washedAb2 = true;
      SoundFX.wash();
      App.showToast(I18n.t('關鍵 TBST 洗滌完成！現在可加入 ECL 化學發光底物顯影！', 'Critical TBST wash done! Now add ECL Substrate to image!'), 'success');
      render();
    } else {
      SoundFX.wash();
      App.showToast(I18n.t('已以 TBST 緩衝液沖洗。', 'Rinsed with TBST buffer.'), 'info');
    }
  }

  function doSecondaryAb() {
    if (stage !== 'ab1' || !washedAb1) {
      SoundFX.error();
      App.showToast(I18n.t('請先加入一抗並以 TBST 洗滌！', 'Add Primary Ab and wash with TBST first!'), 'warning');
      return;
    }
    stage = 'ab2';
    washedAb2 = false;
    SoundFX.pipette();
    App.showToast(I18n.t('已加入 HRP 二抗！請務必執行 TBST 洗滌去除背景雜訊！', 'HRP Secondary Ab added! Wash with TBST before ECL imaging!'), 'info');
    render();
  }

  function doECL() {
    if (stage !== 'ab2') {
      SoundFX.error();
      App.showToast(I18n.t('請先完成一抗與 HRP 二抗孵育！', 'Complete Primary & HRP Secondary Ab steps first!'), 'warning');
      return;
    }
    if (!washedAb2) {
      SoundFX.error();
      App.showToast(I18n.t('背景全黑過曝！加入 HRP 二抗後忘記 TBST 洗滌了！請先按「TBST 洗滌」再顯影。', 'Overexposed background! You forgot TBST wash after HRP Secondary Ab!'), 'error');
      return;
    }
    stage = 'ecl';
    SoundFX.clueFound();
    App.showToast(I18n.t('ECL 化學發光顯影完成！42 kDa 專一性亮帶清楚現形！', 'ECL Chemiluminescence complete! The 42 kDa band glows clearly!'), 'success');
    render();
  }

  function verifyAndProceed() {
    if (stage !== 'ecl' || !loaded.has('vial_b')) {
      SoundFX.error();
      App.showToast(I18n.t('請完成整個西方墨點法流程並顯影 ECL 化學發光條帶！', 'Complete the full Western Blot workflow and ECL imaging first!'), 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast(I18n.t('西方墨點法 42 kDa 條帶確證完成！進入真相推理！', 'Western Blot 42 kDa confirmed! Proceeding to Deduction!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    const isBlotView = stage === 'ecl';
    const isSDSView = stage !== 'load' && !isBlotView;

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STAGE 1 // ${I18n.t('SDS-PAGE 樣品點樣', 'SDS-PAGE Loading')}</h3>
              <button id="wb-load-all" class="text-[11px] px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/40 font-bold">⚡ ${I18n.t('一鍵點樣', 'Load All')}</button>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              ${LANES.map(l => {
                const ok = loaded.has(l.id);
                return `
                  <button data-wb-load="${l.id}" class="p-2 rounded-lg border text-left transition-all ${ok ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-700 hover:border-sky-400 text-slate-200'}" ${stage !== 'load' ? 'disabled' : ''}>
                    <div class="text-[11px] font-bold">${I18n.t(l.name, l.nameEn)} ${ok ? '✓' : ''}</div>
                    <div class="text-[9px] text-slate-400 font-mono-sci">${l.sub}</div>
                  </button>
                `;
              }).join('')}
            </div>
            <button id="wb-run-sds" class="w-full py-2.5 rounded-xl font-bold text-xs ${stage !== 'load' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg'}" ${stage !== 'load' ? 'disabled' : ''}>
              ${stage !== 'load' ? `✓ ${I18n.t('SDS-PAGE 電泳完成', 'SDS-PAGE Done')}` : `⚡ ${I18n.t('1. 執行 SDS-PAGE 變性電泳', '1. Run SDS-PAGE')}`}
            </button>
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-2">
            <h3 class="text-xs font-tech tracking-widest uppercase text-amber-400 font-bold mb-1">STAGE 2 // ${I18n.t('轉漬與免疫印跡', 'Transfer & Immunoblot')}</h3>
            <div class="grid grid-cols-2 gap-2">
              <button id="wb-transfer" class="p-2 rounded-xl border text-xs font-bold transition-all ${stage === 'sds_done' ? 'step-next-glow bg-indigo-500/20 text-indigo-200' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">2. ${I18n.t('PVDF 轉漬', 'PVDF Transfer')}</button>
              <button id="wb-block" class="p-2 rounded-xl border text-xs font-bold transition-all ${stage === 'transferred' ? 'step-next-glow bg-teal-500/20 text-teal-200' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">3. ${I18n.t('脫脂奶封閉', 'Milk Block')}</button>
              <button id="wb-ab1" class="p-2 rounded-xl border text-xs font-bold transition-all ${stage === 'blocked' ? 'step-next-glow bg-sky-500/20 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">4. ${I18n.t('一抗 (Anti-P42)', 'Primary Ab')}</button>
              <button id="wb-wash" class="p-2 rounded-xl border text-xs font-bold transition-all ${(stage === 'ab1' && !washedAb1) || (stage === 'ab2' && !washedAb2) ? 'step-next-glow bg-cyan-500/25 text-cyan-200' : 'bg-slate-900 border-slate-700 text-cyan-300 hover:border-cyan-400'}">💧 ${I18n.t('TBST 洗滌', 'TBST Wash')}</button>
              <button id="wb-ab2" class="p-2 rounded-xl border text-xs font-bold transition-all ${stage === 'ab1' && washedAb1 ? 'step-next-glow bg-orange-500/20 text-orange-200' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">5. ${I18n.t('HRP 二抗', 'HRP 2nd Ab')}</button>
              <button id="wb-ecl" class="p-2 rounded-xl border text-xs font-bold transition-all ${stage === 'ab2' && washedAb2 ? 'step-next-glow bg-amber-500/25 text-amber-200' : 'bg-slate-900 border-slate-700 text-amber-300 hover:border-amber-400'}">✨ 6. ${I18n.t('ECL 顯影', 'ECL Image')}</button>
            </div>
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <button id="wb-reset" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200">↺ ${I18n.t('重置膠片', 'Reset Blot')}</button>
            <button id="wb-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">✓ ${I18n.t('鎖定 42 kDa 證據 → 進入推理', 'Confirm 42 kDa → Deduce')}</button>
          </div>

          <div class="anime-card rounded-2xl p-5 flex-1 flex flex-col">
            <div class="flex items-center justify-between text-xs font-mono-sci mb-2">
              <span class="${isBlotView ? 'text-cyan-300' : 'text-sky-400'} font-bold">
                ${isBlotView ? '✨ ECL CHEMILUMINESCENCE IMAGER (PVDF MEMBRANE)' : isSDSView ? '🧪 SDS-PAGE GEL (TOTAL PROTEINS — COOMASSIE BLUE)' : '⏳ WAITING FOR SDS-PAGE'}
              </span>
              <span class="text-slate-400">Target: 42 kDa</span>
            </div>

            <div class="mobile-scroll-x">
            <div class="relative rounded-xl p-4 h-[350px] min-w-[440px] grid grid-cols-5 gap-3 border-2 transition-all duration-500 ${isBlotView ? 'bg-slate-950 border-cyan-400/70 shadow-[inset_0_0_40px_rgba(34,211,238,0.2)]' : 'bg-slate-900/90 border-slate-700'}">
              ${LANES.map(lane => {
                const isLoaded = loaded.has(lane.id);
                const bands = isBlotView ? lane.blotBands : isSDSView ? lane.sdsBands : [];
                return `
                  <div data-wb-inspect="${lane.id}" class="relative h-full flex flex-col items-center cursor-pointer rounded-lg ${selectedLane === lane.id ? 'bg-white/5 ring-1 ring-sky-400/60' : ''}">
                    <div class="text-[10px] font-bold text-center ${lane.highlight ? 'text-amber-300' : 'text-slate-300'} mb-2">${I18n.t(lane.name, lane.nameEn)}</div>
                    <div class="w-10 h-2.5 rounded-sm border ${isLoaded ? 'bg-indigo-500/70 border-indigo-300' : 'bg-slate-950 border-slate-700'} mb-1"></div>
                    <div class="relative flex-1 w-full">
                      ${isLoaded ? bands.map(kda => {
                        const top = kdaToPct(kda);
                        const col = isBlotView
                          ? (lane.isLadder ? 'bg-slate-500/70' : 'bg-cyan-300 shadow-[0_0_16px_#22d3ee] h-2')
                          : (lane.isLadder ? 'bg-amber-300/80' : 'bg-blue-400/80');
                        return `<div style="top:${top}%;" class="absolute left-1/2 -translate-x-1/2 w-10 sm:w-12 h-1.5 rounded-full ${col} flex items-center justify-end">${lane.isLadder || selectedLane === lane.id ? `<span class="text-[9px] font-mono-sci text-white/90 translate-x-9 whitespace-nowrap">${kda}k</span>` : ''}</div>`;
                      }).join('') : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            </div>

            <div class="mt-2.5 text-[11px] text-slate-400 flex justify-between">
              <span>${I18n.t('SDS-PAGE 可見所有蛋白（含 68 kDa 干擾蛋白）；僅 ECL 西方墨點能專一顯影 42 kDa 毒蛋白！', 'SDS-PAGE shows all proteins (incl. 68 kDa); only ECL Western Blot specifically lights up 42 kDa!')}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-wb-load]').forEach(btn => btn.addEventListener('click', () => { loaded.add(btn.getAttribute('data-wb-load')); SoundFX.pipette(); render(); }));
    container.querySelector('#wb-load-all').addEventListener('click', () => { LANES.forEach(l => loaded.add(l.id)); SoundFX.pipette(); render(); });
    container.querySelector('#wb-run-sds').addEventListener('click', runSDS);
    container.querySelector('#wb-transfer').addEventListener('click', doTransfer);
    container.querySelector('#wb-block').addEventListener('click', doBlock);
    container.querySelector('#wb-ab1').addEventListener('click', doPrimaryAb);
    container.querySelector('#wb-wash').addEventListener('click', doWash);
    container.querySelector('#wb-ab2').addEventListener('click', doSecondaryAb);
    container.querySelector('#wb-ecl').addEventListener('click', doECL);
    container.querySelector('#wb-reset').addEventListener('click', () => { SoundFX.wash(); resetAll(); });
    container.querySelector('#wb-verify').addEventListener('click', verifyAndProceed);
    container.querySelectorAll('[data-wb-inspect]').forEach(el => el.addEventListener('click', () => { selectedLane = el.getAttribute('data-wb-inspect'); SoundFX.click(); render(); }));
  }

  return { mount, rerender };
})();
