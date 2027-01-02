/* ==========================================================================
   Lab Engine 04: ABO & Rh Blood Typing Agglutination Assay (Bilingual)
   ========================================================================== */

const LabBlood = (() => {
  const BLOOD_SAMPLES = [
    { id: 'scene', name: '現場木箱血跡', nameEn: 'Scene Blood', sub: 'Crime Scene', hasA: true, hasB: true, hasD: true, type: 'AB⁺' },
    { id: 'kenji', name: '倉管員 健司', nameEn: 'Kenji', sub: 'Suspect A (聲稱 O⁺)', hasA: false, hasB: false, hasD: true, type: 'O⁺' },
    { id: 'mika', name: '報關員 美佳', nameEn: 'Mika', sub: 'Suspect B (聲稱 A⁻)', hasA: true, hasB: false, hasD: false, type: 'A⁻' },
    { id: 'ryu', name: '搬運工 龍二', nameEn: 'Ryu', sub: 'Suspect C (聲稱 O 型)', hasA: true, hasB: true, hasD: true, type: 'AB⁺' }
  ];

  let activeSampleId = 'scene';
  let slide = { bloodAdded: false, antiA: false, antiB: false, antiD: false, stirred: false };
  let testedLog = {};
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

  function rerender() {
    if (container) render();
  }

  function resetSlide(newSampleId = activeSampleId) {
    activeSampleId = newSampleId;
    slide = { bloodAdded: false, antiA: false, antiB: false, antiD: false, stirred: false };
    render();
  }

  function stirAndObserve() {
    if (!slide.bloodAdded) {
      SoundFX.error();
      App.showToast(I18n.t('請先滴入血液檢體！', 'Drop blood sample onto the slide first!'), 'warning');
      return;
    }
    if (!slide.antiA || !slide.antiB || !slide.antiD) {
      SoundFX.error();
      App.showToast(I18n.t('請先滴入 Anti-A、Anti-B 與 Anti-D 血清！', 'Add Anti-A, Anti-B, and Anti-D sera first!'), 'warning');
      return;
    }
    slide.stirred = true;
    const s = BLOOD_SAMPLES.find(x => x.id === activeSampleId);
    testedLog[s.id] = s.type;
    SoundFX.clueFound();
    App.showToast(I18n.t(`【${s.name}】凝集判讀：${s.type}`, `${s.nameEn}: Blood Type ${s.type}!`), 'success');
    render();
  }

  function verifyAndProceed() {
    if (!testedLog.scene || !testedLog.ryu) {
      SoundFX.error();
      App.showToast(I18n.t('請至少檢測「現場血跡」與「搬運工 龍二」！', 'Please test both Scene Blood and Ryu!'), 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast(I18n.t('血型鑑識比對完成！進入推理對決！', 'Blood typing complete! Proceeding to Deduction!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function renderWellSVG(hasSerum, agglutinated, serumTint) {
    if (!slide.bloodAdded) {
      return `<div class="w-full h-full rounded-full bg-slate-950 border-2 border-dashed border-slate-700 flex items-center justify-center text-[10px] text-slate-500 font-mono-sci">Empty</div>`;
    }
    if (!slide.stirred) {
      return `
        <div class="relative w-full h-full rounded-full overflow-hidden border-2 border-rose-500/50 shadow-inner">
          <img src="assets/blood_smooth.jpg" alt="Unmixed Blood" class="w-full h-full object-cover opacity-85"/>
          ${hasSerum ? `<div class="absolute inset-0" style="background: radial-gradient(circle at 65% 35%, ${serumTint}88 0%, transparent 62%);"></div>` : ''}
          <span class="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-950/85 text-[9px] font-bold text-rose-200 whitespace-nowrap">${hasSerum ? 'Ready' : 'Blood'}</span>
        </div>
      `;
    }
    const imgSrc = agglutinated ? 'assets/blood_clump.jpg' : 'assets/blood_smooth.jpg';
    const borderCol = agglutinated ? 'border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.45)]' : 'border-slate-500';
    return `
      <div class="w-full h-full rounded-full overflow-hidden border-2 ${borderCol} transition-all duration-300">
        <img src="${imgSrc}" alt="${agglutinated ? 'Agglutination' : 'Smooth'}" class="w-full h-full object-cover scale-110"/>
      </div>
    `;
  }

  function render() {
    const sample = BLOOD_SAMPLES.find(x => x.id === activeSampleId);

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4">
            <h3 class="text-xs font-tech tracking-widest uppercase text-rose-400 font-bold mb-2.5">STEP 1 // ${I18n.t('選擇血液檢體', 'Select Blood Sample')}</h3>
            <div class="space-y-2">
              ${BLOOD_SAMPLES.map(s => {
                const active = s.id === activeSampleId;
                const doneType = testedLog[s.id];
                return `
                  <button data-pick-blood="${s.id}" class="w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${active ? 'bg-rose-500/20 border-rose-400 text-white' : 'bg-slate-900/90 border-slate-700 hover:border-slate-500 text-slate-300'}">
                    <div>
                      <div class="text-xs font-bold">${I18n.t(s.name, s.nameEn)}</div>
                      <div class="text-[10px] text-slate-400">${s.sub}</div>
                    </div>
                    ${doneType ? `<span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-mono-sci font-bold">${doneType}</span>` : `<span class="text-[10px] text-slate-500">${I18n.t('未測', 'Untested')}</span>`}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-2.5">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STEP 2 // ${I18n.t('滴加血樣與抗體血清', 'Add Blood & Antisera')}</h3>
            <button id="btn-drop-blood" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${slide.bloodAdded ? 'bg-rose-950/60 border border-rose-500/40 text-rose-300' : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg'}">
              🩸 ${slide.bloodAdded ? `✓ ${I18n.t('已滴入血液', 'Blood Added')}` : I18n.t(`滴入【${sample.name}】`, `Drop ${sample.nameEn}`)}
            </button>
            <div class="grid grid-cols-3 gap-2">
              <button id="btn-anti-a" class="p-2.5 rounded-xl border text-center transition-all ${slide.antiA ? 'bg-blue-500/25 border-blue-400 text-blue-200' : 'bg-slate-900 border-slate-700 hover:border-blue-400 text-slate-200'}"><div class="text-xs font-bold">Anti-A</div><div class="text-[9px] text-blue-300">${slide.antiA ? '✓' : 'Blue'}</div></button>
              <button id="btn-anti-b" class="p-2.5 rounded-xl border text-center transition-all ${slide.antiB ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-900 border-slate-700 hover:border-amber-400 text-slate-200'}"><div class="text-xs font-bold">Anti-B</div><div class="text-[9px] text-amber-300">${slide.antiB ? '✓' : 'Yellow'}</div></button>
              <button id="btn-anti-d" class="p-2.5 rounded-xl border text-center transition-all ${slide.antiD ? 'bg-slate-600/40 border-slate-300 text-white' : 'bg-slate-900 border-slate-700 hover:border-slate-300 text-slate-200'}"><div class="text-xs font-bold">Anti-D</div><div class="text-[9px] text-slate-300">${slide.antiD ? '✓' : 'Rh'}</div></button>
            </div>
            <button id="btn-all-sera" class="w-full py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-200 font-bold text-[11px] transition-all">
              ⚡ ${I18n.t('一鍵滴加全部三種血清', 'Add All 3 Antisera')}
            </button>
            <button id="btn-stir-blood" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-xs shadow-lg">
              🔄 ${I18n.t('攪拌並判讀凝集反應', 'Mix & Read Agglutination')}
            </button>
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">
              ${I18n.t('載玻片檢體', 'Active Slide')}: <strong class="text-rose-300">${I18n.t(sample.name, sample.nameEn)}</strong>
              ${slide.stirred ? `<span class="ml-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono-sci font-bold">${sample.type}</span>` : ''}
            </div>
            <button id="btn-blood-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">
              ✓ ${I18n.t('鎖定報告 → 進入推理', 'Confirm Report → Deduce')}
            </button>
          </div>

          <div class="anime-card rounded-2xl p-6 flex flex-col items-center justify-center">
            <div class="text-[11px] font-mono-sci tracking-[0.25em] text-slate-500 uppercase mb-5">HEMAGGLUTINATION SLIDE // IgM CROSS-LINKING</div>
            <div class="w-full max-w-2xl bg-slate-900/90 border-2 border-slate-700 rounded-3xl p-3 sm:p-6 grid grid-cols-3 gap-2 sm:gap-6 shadow-inner">
              <div class="flex flex-col items-center">
                <span class="text-xs font-bold text-blue-300 mb-2">Anti-A</span>
                <div class="w-20 h-20 sm:w-32 sm:h-32">${renderWellSVG(slide.antiA, sample.hasA, '#3b82f6')}</div>
                <span class="mt-2 text-xs font-bold ${slide.stirred ? (sample.hasA ? 'text-rose-400' : 'text-slate-400') : 'text-slate-500'}">
                  ${slide.stirred ? (sample.hasA ? I18n.t('● 凝集 (+)', '● Clump (+)') : I18n.t('○ 無凝集 (−)', '○ Smooth (−)')) : I18n.t('等待檢測', 'Pending')}
                </span>
              </div>
              <div class="flex flex-col items-center">
                <span class="text-xs font-bold text-amber-300 mb-2">Anti-B</span>
                <div class="w-20 h-20 sm:w-32 sm:h-32">${renderWellSVG(slide.antiB, sample.hasB, '#f59e0b')}</div>
                <span class="mt-2 text-xs font-bold ${slide.stirred ? (sample.hasB ? 'text-rose-400' : 'text-slate-400') : 'text-slate-500'}">
                  ${slide.stirred ? (sample.hasB ? I18n.t('● 凝集 (+)', '● Clump (+)') : I18n.t('○ 無凝集 (−)', '○ Smooth (−)')) : I18n.t('等待檢測', 'Pending')}
                </span>
              </div>
              <div class="flex flex-col items-center">
                <span class="text-xs font-bold text-slate-200 mb-2">Anti-D (Rh)</span>
                <div class="w-20 h-20 sm:w-32 sm:h-32">${renderWellSVG(slide.antiD, sample.hasD, '#cbd5e1')}</div>
                <span class="mt-2 text-xs font-bold ${slide.stirred ? (sample.hasD ? 'text-rose-400' : 'text-slate-400') : 'text-slate-500'}">
                  ${slide.stirred ? (sample.hasD ? '● Rh⁺ (+)' : '○ Rh⁻ (−)') : I18n.t('等待檢測', 'Pending')}
                </span>
              </div>
            </div>
          </div>

          <div class="anime-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
              <div class="font-bold text-sky-300 mb-2">🧬 ${I18n.t('血型凝集對照表', 'Typing Key')}</div>
              <div class="space-y-1 text-[11px] text-slate-300 font-mono-sci">
                <div>A: Anti-A(+) | Anti-B(−)</div>
                <div>B: Anti-A(−) | Anti-B(+)</div>
                <div>AB: Anti-A(+) | Anti-B(+)</div>
                <div>O: Anti-A(−) | Anti-B(−)</div>
                <div class="text-amber-300 pt-1">Rh: Anti-D(+) = Rh⁺ | (−) = Rh⁻</div>
              </div>
            </div>
            <div class="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
              <div class="font-bold text-emerald-300 mb-2">📋 ${I18n.t('已測紀錄', 'Tested Log')}</div>
              <div class="space-y-1.5 text-[11px]">
                ${BLOOD_SAMPLES.map(s => `
                  <div class="flex justify-between">
                    <span class="text-slate-300">${I18n.t(s.name, s.nameEn)}</span>
                    <span class="font-mono-sci font-bold ${testedLog[s.id] ? 'text-emerald-400' : 'text-slate-600'}">${testedLog[s.id] || '---'}</span>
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
    container.querySelector('#btn-drop-blood').addEventListener('click', () => { slide.bloodAdded = true; SoundFX.pipette(); render(); });
    container.querySelector('#btn-anti-a').addEventListener('click', () => { slide.antiA = true; SoundFX.pipette(); render(); });
    container.querySelector('#btn-anti-b').addEventListener('click', () => { slide.antiB = true; SoundFX.pipette(); render(); });
    container.querySelector('#btn-anti-d').addEventListener('click', () => { slide.antiD = true; SoundFX.pipette(); render(); });
    container.querySelector('#btn-all-sera').addEventListener('click', () => {
      slide.antiA = true; slide.antiB = true; slide.antiD = true;
      SoundFX.pipette();
      render();
    });
    container.querySelector('#btn-stir-blood').addEventListener('click', stirAndObserve);
    container.querySelector('#btn-blood-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount, rerender };
})();
