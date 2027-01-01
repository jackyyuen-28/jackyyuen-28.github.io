/* ==========================================================================
   Lab Engine 03: Thin-Layer Chromatography (TLC) + Rf Ruler (Bilingual)
   ========================================================================== */

const LabTLC = (() => {
  const SPOTS = [
    { id: 'std_atr', name: '阿托品標準品', nameEn: 'Atropine Std', sub: 'Atropine', rf: 0.32, lambda: 257 },
    { id: 'std_noir', name: 'NOIR-V 標準品', nameEn: 'NOIR-V Std', sub: 'Toxin Std', rf: 0.74, lambda: 285 },
    { id: 'wine', name: '毒酒萃取液', nameEn: 'Wine Extract', sub: 'Wine Extract', rf: 0.74, lambda: 285 },
    { id: 'vial_a', name: 'Vial A 雷歐', nameEn: 'Vial A (Leo)', sub: 'Spice Vial', rf: 0.55, lambda: 270 },
    { id: 'vial_b', name: 'Vial B 薇薇安', nameEn: 'Vial B (Vivian)', sub: 'Eye Drops', rf: 0.32, lambda: 257 },
    { id: 'vial_c', name: 'Vial C 銀髮客', nameEn: 'Vial C (Guest)', sub: 'Silver Flask', rf: 0.74, lambda: 285 }
  ];

  const ELUENTS = [
    { id: 'water', name: '純水 (極性過高)', nameEn: 'Pure Water (Too Polar)', desc: '所有成分被沖到前沿 (Rf ≈ 0.98) 無法分離', descEn: 'Flushes all spots to solvent front (Rf ≈ 0.98)' },
    { id: 'optimal', name: '正己烷 : 乙酸乙酯 (1:1)', nameEn: 'Hexane : EtOAc (1:1)', desc: '極性平衡！能依分子極性完美分離生物鹼毒物', descEn: 'Optimal polarity for clean alkaloid separation' },
    { id: 'hexane', name: '純石油醚 (極性過低)', nameEn: 'Petroleum Ether (Non-polar)', desc: '極性太低，所有生物鹼卡在原點 (Rf ≈ 0.06)', descEn: 'Too non-polar; spots remain stuck at baseline' }
  ];

  let spotted = new Set();
  let selectedEluent = null;
  let tlcState = 'idle';
  let uv254 = false;
  let inspectedId = null;
  let expertRfInput = '';
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    spotted = new Set();
    selectedEluent = null;
    tlcState = 'idle';
    uv254 = false;
    inspectedId = null;
    render();
  }

  function rerender() {
    if (container) render();
  }

  function getEffectiveRf(spot) {
    if (selectedEluent === 'water') return 0.96;
    if (selectedEluent === 'hexane') return 0.06;
    return spot.rf;
  }

  function runDeveloping() {
    if (!selectedEluent) {
      SoundFX.error();
      App.showToast(I18n.t('請先選擇展開液（流動相）極性！', 'Please select a mobile-phase eluent first!'), 'warning');
      return;
    }
    if (spotted.size < 4 || !spotted.has('wine') || !spotted.has('std_noir')) {
      SoundFX.error();
      App.showToast(I18n.t('請先點樣 NOIR-V 標準品、毒酒萃取液及嫌疑瓶！', 'Spot NOIR-V Std, Wine Extract, and suspect vials first!'), 'warning');
      return;
    }
    tlcState = 'developing';
    SoundFX.wash();
    render();

    setTimeout(() => {
      tlcState = 'done';
      if (selectedEluent !== 'optimal') {
        SoundFX.error();
        App.showToast(I18n.t('展開液極性不當無法分離！請更換為「正己烷:乙酸乙酯 (1:1)」重新展開。', 'Poor separation! Switch eluent to Hexane : EtOAc (1:1).'), 'error');
      } else {
        SoundFX.clueFound();
        App.showToast(I18n.t('層析展開完成 (10.0 cm)！請開啟 UV 254nm 燈測量 Rf 值！', 'TLC developed (10.0 cm)! Turn on UV 254nm to measure Rf!'), 'success');
      }
      render();
    }, 950);
  }

  function verifyAndFinish() {
    if (tlcState !== 'done' || selectedEluent !== 'optimal' || !uv254) {
      SoundFX.error();
      App.showToast(I18n.t('請先以正確展開液完成 TLC 並開啟 UV 254nm 燈！', 'Develop with optimal eluent and turn on UV 254nm first!'), 'warning');
      return;
    }
    if (!spotted.has('vial_c')) {
      SoundFX.error();
      App.showToast(I18n.t('請補齊 Vial C 點樣！', 'Please spot Vial C!'), 'warning');
      return;
    }
    if (typeof App !== 'undefined' && App.isExpertMode && App.isExpertMode()) {
      const parsed = parseFloat(expertRfInput);
      if (isNaN(parsed) || Math.abs(parsed - 0.74) > 0.025) {
        SoundFX.error();
        App.showToast(I18n.t('專家模式：請依 d_spot / 10.0 自行填入毒酒萃取液的正確 Rf 值！', 'Expert Mode: Calculate and enter the Wine Extract Rf value!'), 'error');
        return;
      }
    }
    SoundFX.victory();
    App.showToast(I18n.t('TLC 層析 (Rf = 0.74) 確認完畢！揭穿苦艾真面目！', 'TLC (Rf = 0.74) confirmed! Unmask Absinthe!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    const inspected = SPOTS.find(s => s.id === inspectedId) || SPOTS[2];
    const effRf = getEffectiveRf(inspected);

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2.5">
              <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STEP 1 // ${I18n.t('毛細管點樣', 'Capillary Spotting')}</h3>
              <button id="tlc-spot-all" class="text-[11px] px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/40 font-bold">⚡ ${I18n.t('一鍵點樣', 'Spot All')}</button>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              ${SPOTS.map(s => {
                const done = spotted.has(s.id);
                return `
                  <button data-spot="${s.id}" class="p-2 rounded-lg border text-left transition-all ${done ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-700 hover:border-sky-400 text-slate-200'}" ${tlcState !== 'idle' ? 'disabled' : ''}>
                    <div class="text-[11px] font-bold">${I18n.t(s.name, s.nameEn)} ${done ? '✓' : ''}</div>
                    <div class="text-[9px] text-slate-400 font-mono-sci">${s.sub}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-2.5">
            <h3 class="text-xs font-tech tracking-widest uppercase text-amber-400 font-bold">STEP 2 // ${I18n.t('展開液極性選擇', 'Mobile Phase Eluent')}</h3>
            <div class="space-y-1.5">
              ${ELUENTS.map(el => `
                <button data-eluent="${el.id}" class="w-full p-2.5 rounded-xl border text-left transition-all ${selectedEluent === el.id ? 'bg-amber-500/15 border-amber-400 text-amber-100' : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-600'}">
                  <div class="text-xs font-bold">${I18n.t(el.name, el.nameEn)}</div>
                  <div class="text-[10px] opacity-80 mt-0.5">${I18n.t(el.desc, el.descEn)}</div>
                </button>
              `).join('')}
            </div>
            <div class="grid grid-cols-2 gap-2 pt-1">
              <button id="tlc-run" class="py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg">▶ ${I18n.t('放入展開槽', 'Develop Plate')}</button>
              <button id="tlc-reset" class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 font-bold text-xs">↺ ${I18n.t('更換新板', 'New Plate')}</button>
            </div>
          </div>

          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-xs font-tech tracking-widest uppercase text-rose-400 font-bold">STEP 3 // ${I18n.t('Rf 與 UV-Vis', 'Rf & UV-Vis')}</h3>
              <span class="text-[10px] font-mono-sci text-slate-400">d_sol = 10.0 cm</span>
            </div>
            ${tlcState === 'done' && uv254 ? `
              <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
                <div class="flex justify-between"><span class="text-slate-400">${I18n.t('檢視樣品', 'Spot')}:</span><span class="font-bold text-white">${I18n.t(inspected.name, inspected.nameEn)}</span></div>
                <div class="flex justify-between font-mono-sci"><span class="text-slate-400">d_spot:</span><span class="text-sky-300 font-bold">${(effRf * 10).toFixed(1)} cm</span></div>
                <div class="flex justify-between font-mono-sci"><span class="text-slate-400">Rf = d_spot / 10.0:</span>
                  ${typeof App !== 'undefined' && App.isExpertMode && App.isExpertMode()
                    ? `<input id="expert-rf-input" type="number" step="0.01" placeholder="0.??" value="${expertRfInput}" class="w-20 bg-slate-900 border border-amber-400/60 rounded px-1.5 py-0.5 text-right font-mono-sci text-xs text-amber-200"/>`
                    : `<span class="text-emerald-400 font-bold text-sm">${effRf.toFixed(2)}</span>`
                  }
                </div>
                <div class="flex justify-between font-mono-sci pt-1 border-t border-slate-800"><span class="text-slate-400">UV-Vis λmax:</span><span class="text-rose-300 font-bold">${inspected.lambda} nm</span></div>
              </div>
            ` : `<p class="text-[11px] text-slate-500">${I18n.t('展開並開啟 UV 254nm 後點擊暗斑測量 Rf 值。', 'Develop and enable UV 254nm, then click any spot to measure Rf.')}</p>`}
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <button id="tlc-uv-btn" class="px-4 py-2 rounded-xl text-xs font-bold border transition-all ${uv254 ? 'bg-emerald-500 border-emerald-200 text-slate-950 shadow-lg shadow-emerald-500/35' : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'}">
              ${uv254 ? `🟢 ${I18n.t('UV 254nm 紫外燈：開啟', 'UV 254nm Lamp: ON')}` : `⚫ ${I18n.t('開啟 UV 254nm 紫外燈', 'Enable UV 254nm')}`}
            </button>
            <button id="tlc-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-bold text-xs shadow-lg">
              ✓ ${I18n.t('鎖定毒物指紋 → 揭穿苦艾！', 'Confirm Rf → Unmask Absinthe!')}
            </button>
          </div>

          <div class="anime-card rounded-2xl p-4 sm:p-6 flex-1 flex flex-col items-center justify-center mobile-scroll-x">
            <div class="w-full min-w-[440px] max-w-2xl flex gap-3 sm:gap-4 items-stretch">
              <div class="w-12 flex flex-col justify-between py-6 text-[10px] font-mono-sci text-slate-400 text-right pr-2 border-r border-slate-700">
                <span>10 cm</span><span>7.5 cm</span><span>5.0 cm</span><span>2.5 cm</span><span>0.0 cm</span>
              </div>

              <div class="tlc-plate ${uv254 ? 'uv-254' : ''} relative flex-1 h-[380px] rounded-xl border-2 border-slate-400/50 overflow-hidden px-4 py-6 flex flex-col justify-between">
                <div class="border-t-2 border-dashed ${uv254 ? 'border-emerald-950/70' : 'border-sky-600/60'} relative">
                  <span class="absolute -top-5 right-0 text-[10px] font-mono-sci font-bold ${uv254 ? 'text-emerald-950' : 'text-sky-700'}">Solvent Front (10.0 cm)</span>
                </div>

                <div class="relative flex-1 grid grid-cols-6 gap-2">
                  ${SPOTS.map(s => {
                    const isSpotted = spotted.has(s.id);
                    const rfVal = getEffectiveRf(s);
                    const bottomPct = tlcState === 'done' ? Math.round(rfVal * 100) : 0;
                    const isSelected = inspectedId === s.id;
                    return `
                      <div class="relative h-full flex flex-col items-center justify-end">
                        ${isSpotted ? `
                          <button data-inspect-spot="${s.id}" style="bottom: ${bottomPct}%;" class="absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-7 h-5 rounded-full transition-all duration-1000 flex items-center justify-center ${
                            tlcState === 'done'
                              ? (uv254 ? `bg-slate-950/90 border-2 ${isSelected ? 'border-amber-300 scale-125' : 'border-emerald-950'} shadow-md cursor-pointer` : 'bg-slate-400/20 border border-slate-400/30')
                              : 'bg-slate-500/40 border border-slate-600/40'
                          }">
                            ${tlcState === 'done' && uv254 ? `<span class="text-[8px] font-mono-sci text-emerald-200 font-bold">${rfVal.toFixed(2)}</span>` : ''}
                          </button>
                        ` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="border-t-2 border-slate-600/70 pt-1.5 grid grid-cols-6 gap-1 text-center">
                  ${SPOTS.map(s => `<div class="text-[9px] font-bold leading-tight ${uv254 ? 'text-emerald-950' : 'text-slate-700'}">${I18n.t(s.name.replace('標準品', ''), s.nameEn)}</div>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-spot]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (tlcState !== 'idle') return;
        spotted.add(btn.getAttribute('data-spot'));
        SoundFX.pipette();
        render();
      });
    });
    container.querySelector('#tlc-spot-all').addEventListener('click', () => {
      if (tlcState !== 'idle') return;
      SPOTS.forEach(s => spotted.add(s.id));
      SoundFX.pipette();
      App.showToast(I18n.t('已完成全部 6 組樣品點樣！', 'Spotted all 6 samples!'), 'success');
      render();
    });
    container.querySelectorAll('[data-eluent]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedEluent = btn.getAttribute('data-eluent');
        SoundFX.click();
        render();
      });
    });
    container.querySelector('#tlc-run').addEventListener('click', runDeveloping);
    container.querySelector('#tlc-reset').addEventListener('click', () => {
      tlcState = 'idle';
      uv254 = false;
      SoundFX.wash();
      render();
    });
    container.querySelector('#tlc-uv-btn').addEventListener('click', () => {
      uv254 = !uv254;
      SoundFX.uvSwitch();
      render();
    });
    container.querySelectorAll('[data-inspect-spot]').forEach(btn => {
      btn.addEventListener('click', () => {
        inspectedId = btn.getAttribute('data-inspect-spot');
        SoundFX.click();
        render();
      });
    });
    const rfIn = container.querySelector('#expert-rf-input');
    if (rfIn) rfIn.addEventListener('input', e => { expertRfInput = e.target.value; });
    container.querySelector('#tlc-verify').addEventListener('click', verifyAndFinish);
  }

  return { mount, rerender };
})();
