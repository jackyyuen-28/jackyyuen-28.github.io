/* ==========================================================================
   Lab Engine 04: ABO & Rh Blood Typing Agglutination Assay
   ========================================================================== */

const LabBlood = (() => {
  const BLOOD_SAMPLES = [
    { id: 'scene', name: '現場木箱血跡', sub: 'Crime Scene Blood', hasA: true, hasB: true, hasD: true, type: 'AB⁺' },
    { id: 'kenji', name: '倉管員 健司', sub: 'Suspect A (聲稱 O⁺)', hasA: false, hasB: false, hasD: true, type: 'O⁺' },
    { id: 'mika', name: '報關員 美佳', sub: 'Suspect B (聲稱 A⁻)', hasA: true, hasB: false, hasD: false, type: 'A⁻' },
    { id: 'ryu', name: '搬運工 龍二', sub: 'Suspect C (聲稱 O型!)', hasA: true, hasB: true, hasD: true, type: 'AB⁺' }
  ];

  let activeSampleId = 'scene';
  let slide = { bloodAdded: false, antiA: false, antiB: false, antiD: false, stirred: false };
  let testedLog = {}; // { sampleId: 'AB⁺' }
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    activeSampleId = 'scene';
    slide = { bloodAdded: false, antiA: false, antiB: false, antiD: false, stirred: false };
    testedLog = {};
    render();
  }

  function resetSlide(newSampleId = activeSampleId) {
    activeSampleId = newSampleId;
    slide = { bloodAdded: false, antiA: false, antiB: false, antiD: false, stirred: false };
    render();
  }

  function stirAndObserve() {
    if (!slide.bloodAdded) {
      SoundFX.error();
      App.showToast('請先將血液檢體滴入載玻片的三個檢測孔！', 'warning');
      return;
    }
    if (!slide.antiA || !slide.antiB || !slide.antiD) {
      SoundFX.error();
      App.showToast('請先依序滴入 Anti-A、Anti-B 與 Anti-D 三種抗體血清！', 'warning');
      return;
    }
    slide.stirred = true;
    const s = BLOOD_SAMPLES.find(x => x.id === activeSampleId);
    testedLog[s.id] = s.type;
    SoundFX.clueFound();
    App.showToast(`【${s.name}】凝集判讀完成：血型為 ${s.type}！`, 'success');
    render();
  }

  function verifyAndProceed() {
    if (!testedLog.scene) {
      SoundFX.error();
      App.showToast('請先完成「現場木箱血跡」的血型凝集試驗！', 'warning');
      return;
    }
    if (!testedLog.ryu) {
      SoundFX.error();
      App.showToast('請至少再檢測「搬運工 龍二」的真實血樣以揭穿他的偽證！', 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast('血型鑑識比對完成！現場血跡 (AB⁺) 與龍二吻合，進入推理對決！', 'success');
    if (onLabComplete) onLabComplete();
  }

  function renderWellSVG(hasSerum, agglutinated, serumTint) {
    if (!slide.bloodAdded) {
      return `<svg viewBox="0 0 100 100" class="w-full h-full"><circle cx="50" cy="50" r="42" fill="#0f172a" stroke="#334155" stroke-width="2" stroke-dasharray="4 3"/><text x="50" y="54" text-anchor="middle" fill="#475569" font-size="10">待滴入血樣</text></svg>`;
    }
    if (!slide.stirred) {
      return `
        <svg viewBox="0 0 100 100" class="w-full h-full">
          <circle cx="50" cy="50" r="42" fill="#991b1b" opacity="0.88"/>
          ${hasSerum ? `<circle cx="58" cy="42" r="16" fill="${serumTint}" opacity="0.55"/>` : ''}
          <text x="50" y="54" text-anchor="middle" fill="#fecaca" font-size="9" font-weight="bold">${hasSerum ? '已加血清，待攪拌' : '已加血樣'}</text>
        </svg>
      `;
    }
    if (agglutinated) {
      // Distinct clumped RBC islands in clear pinkish plasma
      return `
        <svg viewBox="0 0 100 100" class="w-full h-full">
          <circle cx="50" cy="50" r="42" fill="#fee2e2" opacity="0.22"/>
          <g fill="#dc2626" stroke="#7f1d1d" stroke-width="1">
            <circle cx="32" cy="34" r="9"/><circle cx="38" cy="30" r="7"/><circle cx="28" cy="40" r="6"/>
            <circle cx="66" cy="36" r="10"/><circle cx="72" cy="44" r="7"/><circle cx="60" cy="30" r="6"/>
            <circle cx="48" cy="64" r="11"/><circle cx="58" cy="68" r="8"/><circle cx="38" cy="66" r="7"/>
            <circle cx="26" cy="58" r="5"/><circle cx="74" cy="62" r="6"/>
          </g>
        </svg>
      `;
    }
    // Smooth homogeneous suspension (No agglutination)
    return `
      <svg viewBox="0 0 100 100" class="w-full h-full">
        <defs>
          <radialGradient id="smoothBlood" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ef4444"/>
            <stop offset="100%" stop-color="#991b1b"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="42" fill="url(#smoothBlood)"/>
        <circle cx="36" cy="34" r="8" fill="#ffffff" opacity="0.16"/>
      </svg>
    `;
  }

  function render() {
    const sample = BLOOD_SAMPLES.find(x => x.id === activeSampleId);

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <!-- LEFT: Sample Switcher & Reagent Controls -->
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4">
            <h3 class="text-xs font-tech tracking-widest uppercase text-rose-400 font-bold mb-2.5">STEP 1 // 選擇受測血液檢體</h3>
            <div class="space-y-2">
              ${BLOOD_SAMPLES.map(s => {
                const active = s.id === activeSampleId;
                const doneType = testedLog[s.id];
                return `
                  <button data-pick-blood="${s.id}" class="w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                    active ? 'bg-rose-500/20 border-rose-400 text-white' : 'bg-slate-900/90 border-slate-700 hover:border-slate-500 text-slate-300'
                  }">
                    <div>
                      <div class="text-xs font-bold">${s.name}</div>
                      <div class="text-[10px] text-slate-400">${s.sub}</div>
                    </div>
                    ${doneType ? `<span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-mono-sci font-bold">${doneType}</span>` : `<span class="text-[10px] text-slate-500">未測</span>`}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-2.5">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STEP 2 // 滴加血樣與單株抗體血清</h3>
            <button id="btn-drop-blood" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
              slide.bloodAdded ? 'bg-rose-950/60 border border-rose-500/40 text-rose-300' : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg'
            }">
              🩸 ${slide.bloodAdded ? '✓ 已滴入三孔血液檢體' : `滴入【${sample.name}】至 3 個載玻片孔`}
            </button>
            <div class="grid grid-cols-3 gap-2">
              <button id="btn-anti-a" class="p-2.5 rounded-xl border text-center transition-all ${
                slide.antiA ? 'bg-blue-500/25 border-blue-400 text-blue-200' : 'bg-slate-900 border-slate-700 hover:border-blue-400 text-slate-200'
              }">
                <div class="text-xs font-bold">Anti-A</div>
                <div class="text-[9px] text-blue-300">藍色血清 ${slide.antiA ? '✓' : ''}</div>
              </button>
              <button id="btn-anti-b" class="p-2.5 rounded-xl border text-center transition-all ${
                slide.antiB ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-900 border-slate-700 hover:border-amber-400 text-slate-200'
              }">
                <div class="text-xs font-bold">Anti-B</div>
                <div class="text-[9px] text-amber-300">黃色血清 ${slide.antiB ? '✓' : ''}</div>
              </button>
              <button id="btn-anti-d" class="p-2.5 rounded-xl border text-center transition-all ${
                slide.antiD ? 'bg-slate-600/40 border-slate-300 text-white' : 'bg-slate-900 border-slate-700 hover:border-slate-300 text-slate-200'
              }">
                <div class="text-xs font-bold">Anti-D</div>
                <div class="text-[9px] text-slate-300">Rh 血清 ${slide.antiD ? '✓' : ''}</div>
              </button>
            </div>
            <button id="btn-stir-blood" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-xs shadow-lg">
              🔄 攪拌混合並判讀凝集反應
            </button>
          </div>
        </div>

        <!-- RIGHT: 3-Well Glass Slide & Immunology Comparison -->
        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">
              目前載玻片檢體：<strong class="text-rose-300">${sample.name}</strong>
              ${slide.stirred ? `<span class="ml-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono-sci font-bold">結果：${sample.type}</span>` : ''}
            </div>
            <button id="btn-blood-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">
              ✓ 鎖定血型鑑識報告 → 進入推理
            </button>
          </div>

          <!-- Glass Typing Slide -->
          <div class="anime-card rounded-2xl p-6 flex flex-col items-center justify-center">
            <div class="text-[11px] font-mono-sci tracking-[0.25em] text-slate-500 uppercase mb-5">HEMAGGLUTINATION SLIDE // IgM CROSS-LINKING</div>
            <div class="w-full max-w-2xl bg-slate-900/90 border-2 border-slate-700 rounded-3xl p-6 grid grid-cols-3 gap-6 shadow-inner">
              <!-- Well A -->
              <div class="flex flex-col items-center">
                <span class="text-xs font-bold text-blue-300 mb-2">Anti-A 血清孔</span>
                <div class="w-28 h-28 sm:w-32 sm:h-32">
                  ${renderWellSVG(slide.antiA, sample.hasA, '#3b82f6')}
                </div>
                <span class="mt-2 text-xs font-bold ${slide.stirred ? (sample.hasA ? 'text-rose-400' : 'text-slate-400') : 'text-slate-500'}">
                  ${slide.stirred ? (sample.hasA ? '● 凝集 (+)' : '○ 無凝集 (−)') : '等待檢測'}
                </span>
              </div>
              <!-- Well B -->
              <div class="flex flex-col items-center">
                <span class="text-xs font-bold text-amber-300 mb-2">Anti-B 血清孔</span>
                <div class="w-28 h-28 sm:w-32 sm:h-32">
                  ${renderWellSVG(slide.antiB, sample.hasB, '#f59e0b')}
                </div>
                <span class="mt-2 text-xs font-bold ${slide.stirred ? (sample.hasB ? 'text-rose-400' : 'text-slate-400') : 'text-slate-500'}">
                  ${slide.stirred ? (sample.hasB ? '● 凝集 (+)' : '○ 無凝集 (−)') : '等待檢測'}
                </span>
              </div>
              <!-- Well D -->
              <div class="flex flex-col items-center">
                <span class="text-xs font-bold text-slate-200 mb-2">Anti-D (Rh) 孔</span>
                <div class="w-28 h-28 sm:w-32 sm:h-32">
                  ${renderWellSVG(slide.antiD, sample.hasD, '#cbd5e1')}
                </div>
                <span class="mt-2 text-xs font-bold ${slide.stirred ? (sample.hasD ? 'text-rose-400' : 'text-slate-400') : 'text-slate-500'}">
                  ${slide.stirred ? (sample.hasD ? '● Rh⁺ (+)' : '○ Rh⁻ (−)') : '等待檢測'}
                </span>
              </div>
            </div>
          </div>

          <!-- Reference Matrix & Recorded Results -->
          <div class="anime-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
              <div class="font-bold text-sky-300 mb-2">🧬 血型凝集判讀對照表</div>
              <div class="space-y-1 text-[11px] text-slate-300 font-mono-sci">
                <div>A 型：Anti-A (+) ｜ Anti-B (−)</div>
                <div>B 型：Anti-A (−) ｜ Anti-B (+)</div>
                <div>AB型：Anti-A (+) ｜ Anti-B (+)</div>
                <div>O 型：Anti-A (−) ｜ Anti-B (−)</div>
                <div class="text-amber-300 pt-1">Rh 因子：Anti-D (+) 為 Rh⁺；(−) 為 Rh⁻</div>
              </div>
            </div>
            <div class="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
              <div class="font-bold text-emerald-300 mb-2">📋 已測檢體紀錄</div>
              <div class="space-y-1.5 text-[11px]">
                ${BLOOD_SAMPLES.map(s => `
                  <div class="flex justify-between">
                    <span class="text-slate-300">${s.name}</span>
                    <span class="font-mono-sci font-bold ${testedLog[s.id] ? 'text-emerald-400' : 'text-slate-600'}">
                      ${testedLog[s.id] || '尚未檢測'}
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pick-blood]').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        resetSlide(btn.getAttribute('data-pick-blood'));
      });
    });

    container.querySelector('#btn-drop-blood').addEventListener('click', () => {
      slide.bloodAdded = true;
      SoundFX.pipette();
      render();
    });

    container.querySelector('#btn-anti-a').addEventListener('click', () => {
      slide.antiA = true;
      SoundFX.pipette();
      render();
    });
    container.querySelector('#btn-anti-b').addEventListener('click', () => {
      slide.antiB = true;
      SoundFX.pipette();
      render();
    });
    container.querySelector('#btn-anti-d').addEventListener('click', () => {
      slide.antiD = true;
      SoundFX.pipette();
      render();
    });

    container.querySelector('#btn-stir-blood').addEventListener('click', stirAndObserve);
    container.querySelector('#btn-blood-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount };
})();
