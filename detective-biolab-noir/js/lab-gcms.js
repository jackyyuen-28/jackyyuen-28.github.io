/* ==========================================================================
   Lab Engine 06: Gas Chromatography - Mass Spectrometry (GC-MS) (Bilingual)
   ========================================================================== */

const LabGCMS = (() => {
  const GC_PEAKS = [
    {
      id: 'p1', tr: 2.4, name: 'Peak 1 (2.4 min)', compound: '乙醇消毒溶劑 (Ethanol)', compoundEn: 'Ethanol Solvent',
      mw: 46, basePeak: 31,
      fragments: [{ mz: 15, i: 18 }, { mz: 29, i: 32 }, { mz: 31, i: 100, label: 'Base 31' }, { mz: 45, i: 42 }, { mz: 46, i: 28, label: 'M⁺ 46' }]
    },
    {
      id: 'p2', tr: 5.8, name: 'Peak 2 (5.8 min)', compound: '薰衣草芳樟醇 (Linalool)', compoundEn: 'Linalool (Lavender)',
      mw: 154, basePeak: 71,
      fragments: [{ mz: 41, i: 45 }, { mz: 55, i: 52 }, { mz: 71, i: 100, label: 'Base 71' }, { mz: 93, i: 78 }, { mz: 121, i: 30 }, { mz: 154, i: 12, label: 'M⁺ 154' }]
    },
    {
      id: 'p3', tr: 9.2, name: 'Peak 3 (9.2 min) ★', compound: '未知毒氣 (Unknown)', compoundEn: 'Unknown Gas',
      mw: 152, basePeak: 120, isToxin: true,
      fragments: [{ mz: 39, i: 22 }, { mz: 65, i: 44, label: '65' }, { mz: 92, i: 68, label: '92' }, { mz: 120, i: 100, label: 'Base 120' }, { mz: 152, i: 56, label: 'M⁺ 152' }]
    }
  ];

  const LIBRARY = [
    { id: 'chloroform', name: '氯仿 (Chloroform)', nameEn: 'Chloroform', mw: 119, base: 83, match: '12.4%' },
    { id: 'linalool', name: '薰衣草芳樟醇 (Linalool)', nameEn: 'Linalool', mw: 154, base: 71, match: '21.8%' },
    { id: 'noir152', name: 'NOIR-GAS 152 (神經毒氣)', nameEn: 'NOIR-GAS 152 (Toxin)', mw: 152, base: 120, match: '99.8%' }
  ];

  let gcState = 'idle';
  let selectedPeakId = null;
  let matchedLibId = null;
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    gcState = 'idle';
    selectedPeakId = null;
    matchedLibId = null;
    render();
  }

  function rerender() {
    if (container) render();
  }

  function runGC() {
    gcState = 'running';
    SoundFX.uvSwitch();
    render();
    setTimeout(() => {
      gcState = 'done';
      selectedPeakId = 'p3';
      SoundFX.clueFound();
      App.showToast(I18n.t('GC 分離完成！請用 MS 比對 Peak 3 (9.2 min) 質譜圖！', 'GC complete! Match Peak 3 (9.2 min) against the MS library!'), 'success');
      render();
    }, 900);
  }

  function matchLibrary(libId) {
    if (gcState !== 'done' || selectedPeakId !== 'p3') {
      SoundFX.error();
      App.showToast(I18n.t('請先點選 Peak 3 (9.2 min) 再進行質譜比對！', 'Select Peak 3 (9.2 min) first!'), 'warning');
      return;
    }
    matchedLibId = libId;
    if (libId === 'noir152') {
      SoundFX.victory();
      App.showToast(I18n.t('NIST 質譜庫命中率 99.8%！確證為 NOIR-GAS 152！', '99.8% NIST match! Confirmed NOIR-GAS 152!'), 'success');
    } else {
      SoundFX.error();
      App.showToast(I18n.t('質譜碎片 (M⁺=152, Base=120) 不吻合！', 'Spectrum mismatch! Check M⁺=152 and Base Peak 120.'), 'error');
    }
    render();
  }

  function verifyAndProceed() {
    if (matchedLibId !== 'noir152') {
      SoundFX.error();
      App.showToast(I18n.t('請先正確比對出 Peak 3 的毒氣身份！', 'Identify Peak 3 in the MS library first!'), 'warning');
      return;
    }
    SoundFX.victory();
    if (onLabComplete) onLabComplete();
  }

  function renderTICSVG() {
    const W = 540, H = 165;
    if (gcState === 'idle') return `<div class="h-40 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-700 rounded-xl">${I18n.t('點擊「啟動 GC-MS」開始氣相層析分離', 'Click "Run GC-MS" to start capillary separation')}</div>`;
    if (gcState === 'running') return `<div class="h-40 flex items-center justify-center text-xs text-sky-300 font-mono-sci animate-pulse border border-sky-500/40 rounded-xl bg-sky-950/20">He Carrier Gas Heating (50°C → 280°C)...</div>`;
    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-44 bg-slate-950 rounded-xl border border-slate-800">
        <line x1="35" y1="135" x2="515" y2="135" stroke="#475569" stroke-width="1.5"/>
        <path d="M 95 135 Q 112 135 120 45 Q 128 135 145 135" fill="${selectedPeakId === 'p1' ? 'rgba(56,189,248,0.35)' : 'rgba(56,189,248,0.12)'}" stroke="#38bdf8" stroke-width="2.2"/>
        <path d="M 245 135 Q 262 135 274 28 Q 286 135 305 135" fill="${selectedPeakId === 'p2' ? 'rgba(168,85,247,0.35)' : 'rgba(168,85,247,0.12)'}" stroke="#a855f7" stroke-width="2.2"/>
        <path d="M 400 135 Q 418 135 430 35 Q 442 135 460 135" fill="${selectedPeakId === 'p3' ? 'rgba(244,63,94,0.42)' : 'rgba(244,63,94,0.18)'}" stroke="#f43f5e" stroke-width="2.6"/>
        <text x="120" y="34" text-anchor="middle" fill="#7dd3fc" font-size="10" font-weight="bold">tR 2.4m</text>
        <text x="274" y="18" text-anchor="middle" fill="#d8b4fe" font-size="10" font-weight="bold">tR 5.8m</text>
        <text x="430" y="24" text-anchor="middle" fill="#fda4af" font-size="11" font-weight="bold">★ tR 9.2m</text>
        <text x="275" y="154" text-anchor="middle" fill="#64748b" font-size="10" font-family="monospace">Retention Time (min)</text>
      </svg>
    `;
  }

  function renderMassSpecSVG(peak) {
    if (!peak) return `<div class="h-44 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-700 rounded-xl">${I18n.t('完成 GC 後點選波峰啟動 EI-MS 質譜分析', 'Select a GC peak to inspect 70 eV EI-MS fragments')}</div>`;
    const W = 540, H = 180;
    const mapX = mz => 40 + (mz / 170) * 470;
    const mapY = intensity => 145 - (intensity / 100) * 115;

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-44 bg-slate-950 rounded-xl border border-slate-800">
        <line x1="40" y1="145" x2="515" y2="145" stroke="#475569" stroke-width="1.5"/>
        <line x1="40" y1="20" x2="40" y2="145" stroke="#475569" stroke-width="1.5"/>
        ${peak.fragments.map(f => {
          const x = mapX(f.mz), y = mapY(f.i);
          const isKey = f.mz === peak.mw || f.mz === peak.basePeak;
          const col = f.mz === peak.mw ? '#f43f5e' : f.mz === peak.basePeak ? '#fbbf24' : '#38bdf8';
          return `<line x1="${x}" y1="145" x2="${x}" y2="${y}" stroke="${col}" stroke-width="${isKey ? 4 : 2.5}"/><text x="${x}" y="${y - 6}" text-anchor="middle" fill="${col}" font-size="${isKey ? 10 : 9}" font-family="monospace" font-weight="bold">${f.label || f.mz}</text><text x="${x}" y="160" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">${f.mz}</text>`;
        }).join('')}
        <text x="512" y="173" text-anchor="end" fill="#64748b" font-size="9" font-family="monospace">Mass-to-Charge Ratio (m/z)</text>
      </svg>
    `;
  }

  function render() {
    const activePeak = GC_PEAKS.find(p => p.id === selectedPeakId) || null;

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4 space-y-3">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STAGE 1 // ${I18n.t('氣相層析進樣 (GC)', 'GC Injection')}</h3>
            <p class="text-[11px] text-slate-400 leading-relaxed">${I18n.t('將出風口吸附管萃取液注入毛細管柱分離混合氣體。', 'Inject cabin air extract into the He capillary column.')}</p>
            <button id="btn-run-gc" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${gcState === 'done' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg'}" ${gcState === 'running' ? 'disabled' : ''}>
              ${gcState === 'done' ? `✓ ${I18n.t('GC 分離完成 (3 波峰)', 'GC Complete (3 Peaks)')}` : `▶ ${I18n.t('注入氣體並啟動 GC-MS', 'Inject & Run GC-MS')}`}
            </button>
            ${gcState === 'done' ? `
              <div class="space-y-1.5 pt-2 border-t border-slate-800">
                <div class="text-[11px] font-bold text-slate-300">${I18n.t('選擇波峰檢視質譜', 'Inspect Peak MS')}:</div>
                ${GC_PEAKS.map(p => `
                  <button data-gc-peak="${p.id}" class="w-full p-2 rounded-lg border text-left text-xs transition-all flex justify-between items-center ${selectedPeakId === p.id ? (p.isToxin ? 'bg-rose-500/20 border-rose-400 text-rose-200 font-bold' : 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold') : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">
                    <span>${p.name}</span><span class="font-mono-sci text-[10px]">M⁺ ${p.mw}</span>
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-2.5">
            <h3 class="text-xs font-tech tracking-widest uppercase text-amber-400 font-bold">STAGE 2 // ${I18n.t('NIST 質譜庫比對', 'NIST Spectral Library')}</h3>
            <div class="space-y-2">
              ${LIBRARY.map(lib => `
                <button data-lib="${lib.id}" class="w-full p-2.5 rounded-xl border text-left transition-all ${matchedLibId === lib.id ? (lib.id === 'noir152' ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-rose-500/20 border-rose-400 text-rose-200') : 'bg-slate-900 border-slate-700 hover:border-amber-400 text-slate-200'}">
                  <div class="flex justify-between items-center text-xs font-bold"><span>${I18n.t(lib.name, lib.nameEn)}</span><span class="font-mono-sci text-[10px] text-amber-300">M⁺=${lib.mw}</span></div>
                  <div class="text-[10px] text-slate-400 font-mono-sci mt-0.5">Base: m/z ${lib.base} ${matchedLibId === lib.id ? `| Match ${lib.match}` : ''}</div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">
              ${I18n.t('質譜對象', 'Target')}: <strong class="${activePeak && activePeak.isToxin ? 'text-rose-300' : 'text-sky-300'}">${activePeak ? `${activePeak.name} — ${I18n.t(activePeak.compound, activePeak.compoundEn)}` : I18n.t('尚未分離', 'Not run')}</strong>
            </div>
            <button id="btn-gcms-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">✓ ${I18n.t('鎖定質譜 → 進入推理', 'Confirm MS → Deduce')}</button>
          </div>
          <div class="anime-card rounded-2xl p-4"><div class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold mb-2">📊 GC Total Ion Chromatogram</div>${renderTICSVG()}</div>
          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2">
              <div class="text-xs font-tech tracking-widest uppercase text-rose-400 font-bold">⚡ 70 eV EI Mass Spectrum</div>
              ${activePeak ? `<span class="text-[11px] font-mono-sci text-amber-300">M⁺ = ${activePeak.mw} | Base = ${activePeak.basePeak}</span>` : ''}
            </div>
            ${renderMassSpecSVG(activePeak)}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-run-gc').addEventListener('click', runGC);
    container.querySelectorAll('[data-gc-peak]').forEach(btn => btn.addEventListener('click', () => { selectedPeakId = btn.getAttribute('data-gc-peak'); SoundFX.click(); render(); }));
    container.querySelectorAll('[data-lib]').forEach(btn => btn.addEventListener('click', () => matchLibrary(btn.getAttribute('data-lib'))));
    container.querySelector('#btn-gcms-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount, rerender };
})();
