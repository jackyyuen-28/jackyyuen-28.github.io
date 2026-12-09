/* ==========================================================================
   Lab Engine 03: Thin-Layer Chromatography (TLC) + Rf Ruler + UV-Vis
   ========================================================================== */

const LabTLC = (() => {
  const SPOTS = [
    { id: 'std_atr', name: '阿托品標準品', sub: 'Atropine Std', rf: 0.32, lambda: 257, color: 'text-sky-300' },
    { id: 'std_noir', name: 'NOIR-V 標準品', sub: 'NOIR Toxin Std', rf: 0.74, lambda: 285, color: 'text-rose-300' },
    { id: 'wine', name: '毒酒萃取液', sub: 'Wine Extract', rf: 0.74, lambda: 285, highlight: true, color: 'text-amber-300' },
    { id: 'vial_a', name: 'Vial A 雷歐', sub: '香料萃取液', rf: 0.55, lambda: 270, color: 'text-slate-300' },
    { id: 'vial_b', name: 'Vial B 薇薇安', sub: '散瞳眼藥水', rf: 0.32, lambda: 257, color: 'text-slate-300' },
    { id: 'vial_c', name: 'Vial C 銀髮客', sub: '銀色隨身瓶', rf: 0.74, lambda: 285, color: 'text-slate-300' }
  ];

  const ELUENTS = [
    { id: 'water', name: '純水 (極性過高)', desc: '所有成分直接被沖到前沿 (Rf ≈ 0.98)，無法分離！' },
    { id: 'optimal', name: '正己烷 : 乙酸乙酯 (1:1)', desc: '極性平衡！能依據分子極性完美分離生物鹼毒物。' },
    { id: 'hexane', name: '純石油醚 (極性過低)', desc: '極性太低，所有生物鹼卡在原點 (Rf ≈ 0.05) 無法上升！' }
  ];

  let spotted = new Set();
  let selectedEluent = 'optimal';
  let tlcState = 'idle'; // 'idle' | 'developing' | 'done'
  let uv254 = false;
  let inspectedId = null;
  let uvVisConfirmed = false;
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    spotted = new Set();
    selectedEluent = 'optimal';
    tlcState = 'idle';
    uv254 = false;
    inspectedId = null;
    uvVisConfirmed = false;
    render();
  }

  function getEffectiveRf(spot) {
    if (selectedEluent === 'water') return 0.96;
    if (selectedEluent === 'hexane') return 0.06;
    return spot.rf;
  }

  function runDeveloping() {
    if (spotted.size < 4 || !spotted.has('wine') || !spotted.has('std_noir')) {
      SoundFX.error();
      App.showToast('請先將「NOIR-V 標準品」、「毒酒萃取液」及嫌疑瓶點樣在矽膠板基準線上！', 'warning');
      return;
    }
    tlcState = 'developing';
    SoundFX.wash();
    render();

    setTimeout(() => {
      tlcState = 'done';
      if (selectedEluent !== 'optimal') {
        SoundFX.error();
        App.showToast(
          selectedEluent === 'water'
            ? '展開液極性過高！所有斑點都被沖至前沿無法分離，請更換為「正己烷:乙酸乙酯 (1:1)」重新展開！'
            : '展開液極性過低！所有樣品死黏在極性矽膠原點上，請更換適當極性的混合展開液！',
          'error'
        );
      } else {
        SoundFX.clueFound();
        App.showToast('毛細展開完成 (前沿 10.0 cm)！請開啟「UV 254nm 紫外燈」檢視暗斑並測量 Rf 值！', 'success');
      }
      render();
    }, 950);
  }

  function verifyAndFinish() {
    if (tlcState !== 'done' || selectedEluent !== 'optimal' || !uv254) {
      SoundFX.error();
      App.showToast('請先以正確展開液完成 TLC 分離，並開啟 UV 254nm 燈讀取斑點 Rf 值！', 'warning');
      return;
    }
    if (!spotted.has('vial_c')) {
      SoundFX.error();
      App.showToast('尚未點樣 Vial C（銀髮紳士的隨身瓶），請補齊所有嫌疑樣本！', 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast('TLC 層析 (Rf = 0.74) 與 UV-Vis 光譜確認完畢！準備揭穿「苦艾」的真面目！', 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    const inspected = SPOTS.find(s => s.id === inspectedId) || SPOTS[2];
    const effRf = getEffectiveRf(inspected);

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <!-- LEFT: Spotting & Developing Chamber Controls -->
        <div class="xl:col-span-4 space-y-4">
          <!-- Step 1: Spotting -->
          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2.5">
              <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STEP 1 // 毛細管點樣</h3>
              <button id="tlc-spot-all" class="text-[11px] px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/40 font-bold">
                ⚡ 一鍵全部點樣
              </button>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              ${SPOTS.map(s => {
                const done = spotted.has(s.id);
                return `
                  <button data-spot="${s.id}" class="p-2 rounded-lg border text-left transition-all ${
                    done ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-700 hover:border-sky-400 text-slate-200'
                  }" ${tlcState !== 'idle' ? 'disabled' : ''}>
                    <div class="text-[11px] font-bold">${s.name} ${done ? '✓' : ''}</div>
                    <div class="text-[9px] text-slate-400 font-mono-sci">${s.sub}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Step 2: Mobile Phase Selection -->
          <div class="anime-card rounded-2xl p-4 space-y-2.5">
            <h3 class="text-xs font-tech tracking-widest uppercase text-amber-400 font-bold">STEP 2 // 展開液 (流動相) 極性選擇</h3>
            <div class="space-y-1.5">
              ${ELUENTS.map(el => `
                <button data-eluent="${el.id}" class="w-full p-2.5 rounded-xl border text-left transition-all ${
                  selectedEluent === el.id ? 'bg-amber-500/15 border-amber-400 text-amber-100' : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-600'
                }">
                  <div class="text-xs font-bold">${el.name}</div>
                  <div class="text-[10px] opacity-80 mt-0.5">${el.desc}</div>
                </button>
              `).join('')}
            </div>
            <div class="grid grid-cols-2 gap-2 pt-1">
              <button id="tlc-run" class="py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg">
                ▶ 放入展開槽層析
              </button>
              <button id="tlc-reset" class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 font-bold text-xs">
                ↺ 更換新矽膠板
              </button>
            </div>
          </div>

          <!-- Step 3: UV-Vis Confirmatory Readout -->
          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-xs font-tech tracking-widest uppercase text-rose-400 font-bold">STEP 3 // Rf 尺規與 UV-Vis 確證</h3>
              <span class="text-[10px] font-mono-sci text-slate-400">d_solvent = 10.0 cm</span>
            </div>
            ${tlcState === 'done' && uv254 ? `
              <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
                <div class="flex justify-between">
                  <span class="text-slate-400">檢視樣品：</span>
                  <span class="font-bold text-white">${inspected.name}</span>
                </div>
                <div class="flex justify-between font-mono-sci">
                  <span class="text-slate-400">斑點移動距離 (d_spot)：</span>
                  <span class="text-sky-300 font-bold">${(effRf * 10).toFixed(1)} cm</span>
                </div>
                <div class="flex justify-between font-mono-sci">
                  <span class="text-slate-400">比移值 Rf = d_spot / 10.0：</span>
                  <span class="text-emerald-400 font-bold text-sm">${effRf.toFixed(2)}</span>
                </div>
                <div class="flex justify-between font-mono-sci pt-1 border-t border-slate-800">
                  <span class="text-slate-400">UV-Vis 吸收峰 λmax：</span>
                  <span class="text-rose-300 font-bold">${inspected.lambda} nm</span>
                </div>
              </div>
            ` : `
              <p class="text-[11px] text-slate-500">完成層析並開啟「UV 254nm 紫外燈」後，點擊矽膠板上的任意暗斑即可精準測量距離與 Rf 值。</p>
            `}
          </div>
        </div>

        <!-- RIGHT: Interactive Silica Gel TLC Plate -->
        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <button id="tlc-uv-btn" class="px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              uv254
                ? 'bg-emerald-500 border-emerald-200 text-slate-950 shadow-lg shadow-emerald-500/35'
                : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'
            }">
              ${uv254 ? '🟢 UV 254nm 紫外燈：開啟 (螢光淬滅顯影)' : '⚫ 開啟 UV 254nm 紫外燈'}
            </button>
            <button id="tlc-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-bold text-xs shadow-lg">
              ✓ 鎖定毒物指紋 → 揭穿苦艾真面目！
            </button>
          </div>

          <div class="anime-card rounded-2xl p-6 flex-1 flex flex-col items-center justify-center">
            <div class="w-full max-w-2xl flex gap-4 items-stretch">
              <!-- cm Ruler Scale -->
              <div class="w-12 flex flex-col justify-between py-6 text-[10px] font-mono-sci text-slate-400 text-right pr-2 border-r border-slate-700">
                <span>10 cm</span>
                <span>7.5 cm</span>
                <span>5.0 cm</span>
                <span>2.5 cm</span>
                <span>0.0 cm</span>
              </div>

              <!-- Silica Gel Plate -->
              <div class="tlc-plate ${uv254 ? 'uv-254' : ''} relative flex-1 h-[380px] rounded-xl border-2 border-slate-400/50 overflow-hidden px-4 py-6 flex flex-col justify-between">
                <!-- Solvent Front Line (10 cm) -->
                <div class="border-t-2 border-dashed ${uv254 ? 'border-emerald-950/70' : 'border-sky-600/60'} relative">
                  <span class="absolute -top-5 right-0 text-[10px] font-mono-sci font-bold ${uv254 ? 'text-emerald-950' : 'text-sky-700'}">
                    ${tlcState === 'done' ? 'Solvent Front (10.0 cm)' : '目標展開液前沿 (10.0 cm)'}
                  </span>
                </div>

                <!-- 6 Chromatography Lanes -->
                <div class="relative flex-1 grid grid-cols-6 gap-2">
                  ${SPOTS.map(s => {
                    const isSpotted = spotted.has(s.id);
                    const rfVal = getEffectiveRf(s);
                    const bottomPct = tlcState === 'done' ? Math.round(rfVal * 100) : 0;
                    const isSelected = inspectedId === s.id;
                    return `
                      <div class="relative h-full flex flex-col items-center justify-end">
                        ${isSpotted ? `
                          <!-- Migrated Spot -->
                          <button
                            data-inspect-spot="${s.id}"
                            style="bottom: ${bottomPct}%;"
                            class="absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-7 h-5 rounded-full transition-all duration-1000 flex items-center justify-center ${
                              tlcState === 'done'
                                ? (uv254
                                  ? `bg-slate-950/90 border-2 ${isSelected ? 'border-amber-300 scale-125' : 'border-emerald-950'} shadow-md cursor-pointer`
                                  : 'bg-slate-400/20 border border-slate-400/30')
                                : 'bg-slate-500/40 border border-slate-600/40'
                            }"
                            title="${s.name}"
                          >
                            ${tlcState === 'done' && uv254 ? `<span class="text-[8px] font-mono-sci text-emerald-200 font-bold">${rfVal.toFixed(2)}</span>` : ''}
                          </button>
                        ` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>

                <!-- Pencil Baseline (0 cm) -->
                <div class="border-t-2 border-slate-600/70 pt-1.5 grid grid-cols-6 gap-1 text-center">
                  ${SPOTS.map(s => `
                    <div class="text-[9px] font-bold leading-tight ${uv254 ? 'text-emerald-950' : 'text-slate-700'}">
                      ${s.name.replace('標準品', '')}
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
            <div class="mt-3 text-[11px] text-slate-400 text-center">
              矽膠固定相 (SiO₂) 具高極性：極性較低的 <strong class="text-rose-300">NOIR-V</strong> 隨有機展開液上升較快 (Rf = 0.74)；極性較高的 <strong class="text-sky-300">阿托品</strong> 吸附較緊 (Rf = 0.32)。
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind events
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
      App.showToast('已使用毛細管將 6 組標準品與檢體點樣於矽膠基準線！', 'success');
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

    container.querySelector('#tlc-verify').addEventListener('click', verifyAndFinish);
  }

  return { mount };
})();
