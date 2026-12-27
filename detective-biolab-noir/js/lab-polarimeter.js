/* ==========================================================================
   Lab Engine 10: Optical Polarimetry & Chiral Stereochemistry (Bilingual)
   Distinguishes (R)-Enantiomer (+42° Medicine), (S)-Enantiomer (-42° Toxin),
   and Racemic Mixture (0°) by rotating the analyzer lens to optical extinction!
   ========================================================================== */

const LabPolarimeter = (() => {
  const SAMPLES = [
    { id: 'r_std', name: '(R)-對映體標準藥', nameEn: '(R)-Medicine Std', sub: 'Cardiac Drug', trueAngle: 42.0 },
    { id: 's_std', name: '(S)-對映體標準毒', nameEn: '(S)-Toxin Std', sub: 'Neurotoxin', trueAngle: -42.0 },
    { id: 'racemic', name: '消旋混合物 (50:50)', nameEn: 'Racemic 50:50', sub: 'Optically Inactive', trueAngle: 0.0 },
    { id: 'capsule', name: '現場膠囊萃取液', nameEn: 'Victim Capsule', sub: 'Crime Scene Sample', trueAngle: -42.0, highlight: true }
  ];

  // Specific rotation [α] = α / (l * c), with l = 1.0 dm, c = 1.0 g/mL -> [α] = α
  let activeId = 'capsule';
  let dialAngle = 0; // -60 to +60 degrees
  let recorded = {}; // { sampleId: measuredAngle }
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    activeId = 'capsule';
    dialAngle = 0;
    recorded = {};
    render();
  }

  function rerender() {
    if (container) render();
  }

  function recordReading() {
    const s = SAMPLES.find(x => x.id === activeId);
    const err = Math.abs(dialAngle - s.trueAngle);
    if (err > 3) {
      SoundFX.error();
      App.showToast(I18n.t('左右半圓視野亮度尚未完全一致！請轉動檢偏鏡旋鈕直到雙半圓明暗完全對齊！', 'Split-field brightness is not matched yet! Rotate the analyzer until both halves match!'), 'warning');
      return;
    }
    recorded[s.id] = dialAngle;
    SoundFX.clueFound();
    App.showToast(I18n.t(`已記錄【${s.name}】旋光度 α = ${dialAngle > 0 ? '+' : ''}${dialAngle.toFixed(1)}°！`, `Recorded ${s.nameEn}: α = ${dialAngle > 0 ? '+' : ''}${dialAngle.toFixed(1)}°!`), 'success');
    render();
  }

  function verifyAndProceed() {
    if (recorded.capsule === undefined) {
      SoundFX.error();
      App.showToast(I18n.t('請先轉動檢偏鏡量測並記錄「現場膠囊萃取液」的旋光度！', 'Measure and record the Victim Capsule optical rotation first!'), 'warning');
      return;
    }
    if (recorded.r_std === undefined && recorded.s_std === undefined) {
      SoundFX.error();
      App.showToast(I18n.t('請至少再量測一組 (R) 或 (S) 標準品以供對照！', 'Measure at least one (R) or (S) standard for comparison!'), 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast(I18n.t('手性旋光數據鎖定 (α = −42°)！進入最終對決揭穿苦艾！', 'Chiral rotation locked (α = −42°)! Entering Final Showdown!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    const sample = SAMPLES.find(x => x.id === activeId);
    const diff = dialAngle - sample.trueAngle;
    const isMatched = Math.abs(diff) <= 3;

    // Split-field optical eyepiece brightness simulation: left & right halves match when diff === 0
    const leftLum = Math.max(12, Math.min(92, Math.round(52 + diff * 0.9)));
    const rightLum = Math.max(12, Math.min(92, Math.round(52 - diff * 0.9)));

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold mb-2.5">STEP 1 // ${I18n.t('放入旋光樣品管', 'Load Polarimeter Tube')}</h3>
            <div class="space-y-2">
              ${SAMPLES.map(s => {
                const active = s.id === activeId;
                const rec = recorded[s.id];
                return `
                  <button data-pol-sample="${s.id}" class="w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${active ? 'bg-sky-500/20 border-sky-400 text-white' : 'bg-slate-900 border-slate-700 hover:border-slate-500 text-slate-300'}">
                    <div>
                      <div class="text-xs font-bold">${I18n.t(s.name, s.nameEn)}</div>
                      <div class="text-[10px] text-slate-400">${s.sub}</div>
                    </div>
                    ${rec !== undefined
                      ? `<span class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-mono-sci font-bold">${rec > 0 ? '+' : ''}${rec}°</span>`
                      : `<span class="text-[10px] text-slate-500">${I18n.t('未測', 'Untested')}</span>`
                    }
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="anime-card rounded-2xl p-4 text-[11px] text-slate-300 space-y-1.5">
            <div class="font-bold text-amber-300">🔬 ${I18n.t('比旋光度公式', 'Specific Rotation Formula')}</div>
            <div class="font-mono-sci text-sky-300 bg-slate-950 p-2 rounded-lg border border-slate-800">[α] = α / (l · c)　(l = 1.0 dm, c = 1.0 g/mL)</div>
            <p class="text-slate-400">${I18n.t('鏡像異構物 (R)/(S) 熔點、TLC、質譜全相同，唯獨旋轉偏振光方向相反！', 'Enantiomers share identical melting points, TLC, and MS—only plane-polarized light rotation differs!')}</p>
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">
              ${I18n.t('目前樣品管', 'Active Tube')}: <strong class="text-sky-300">${I18n.t(sample.name, sample.nameEn)}</strong>
            </div>
            <button id="pol-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-bold text-xs shadow-lg">✓ ${I18n.t('鎖定手性證據 → 終極對決！', 'Confirm Chiral Proof → Finale!')}</button>
          </div>

          <div class="anime-card rounded-2xl p-6 flex flex-col items-center gap-5">
            <div class="text-[11px] font-mono-sci tracking-[0.25em] text-slate-400 uppercase">SPLIT-FIELD POLARIMETER EYEPIECE (Na D-LINE 589 nm)</div>

            <!-- Optical Split-Field Eyepiece SVG -->
            <div class="relative w-52 h-52 flex items-center justify-center">
              <svg viewBox="0 0 200 200" class="w-full h-full drop-shadow-[0_0_24px_rgba(250,204,21,0.22)]">
                <circle cx="100" cy="100" r="94" fill="#090d16" stroke="${isMatched ? '#34d399' : '#475569'}" stroke-width="5"/>
                <!-- Left Semicircle -->
                <path d="M 100 12 A 88 88 0 0 0 100 188 Z" fill="hsl(45, 92%, ${leftLum}%)" />
                <!-- Right Semicircle -->
                <path d="M 100 12 A 88 88 0 0 1 100 188 Z" fill="hsl(45, 92%, ${rightLum}%)" />
                <line x1="100" y1="12" x2="100" y2="188" stroke="#090d16" stroke-width="${isMatched ? 0.5 : 2}" opacity="0.6"/>
                <!-- Analyzer Polarization Axis Indicator -->
                <g transform="rotate(${dialAngle} 100 100)">
                  <line x1="100" y1="22" x2="100" y2="178" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 4" opacity="0.8"/>
                  <polygon points="100,14 95,24 105,24" fill="#38bdf8"/>
                </g>
              </svg>
            </div>

            <div class="text-xs font-bold ${isMatched ? 'text-emerald-400' : 'text-amber-300'}">
              ${isMatched
                ? `✨ ${I18n.t('雙半圓亮度完全一致！已找到精確旋光角！', 'Split-field matched! Exact optical rotation found!')}`
                : I18n.t('拖動下方檢偏鏡旋鈕，使左右半圓明暗完全一致', 'Rotate the analyzer slider until both halves match in brightness')}
            </div>

            <!-- Analyzer Angle Dial Slider -->
            <div class="w-full max-w-md space-y-2">
              <div class="flex justify-between text-xs font-mono-sci">
                <span class="text-rose-400">−60° (左旋 Levo)</span>
                <span class="text-white font-bold text-base">α = ${dialAngle > 0 ? '+' : ''}${dialAngle}°</span>
                <span class="text-sky-400">+60° (右旋 Dextro)</span>
              </div>
              <input id="pol-slider" type="range" min="-60" max="60" step="1" value="${dialAngle}" class="w-full accent-sky-400 cursor-pointer"/>
              <div class="flex justify-center gap-2 pt-1">
                <button data-nudge="-1" class="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono-sci text-slate-200">-1°</button>
                <button id="pol-record" class="px-6 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg">📌 ${I18n.t('記錄此旋光度讀值', 'Record Reading')}</button>
                <button data-nudge="1" class="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono-sci text-slate-200">+1°</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pol-sample]').forEach(btn => btn.addEventListener('click', () => {
      activeId = btn.getAttribute('data-pol-sample');
      dialAngle = 0;
      SoundFX.click();
      render();
    }));

    const slider = container.querySelector('#pol-slider');
    slider.addEventListener('input', e => {
      dialAngle = parseInt(e.target.value, 10);
      render();
    });
    container.querySelectorAll('[data-nudge]').forEach(btn => btn.addEventListener('click', () => {
      dialAngle = Math.max(-60, Math.min(60, dialAngle + parseInt(btn.getAttribute('data-nudge'), 10)));
      SoundFX.click();
      render();
    }));
    container.querySelector('#pol-record').addEventListener('click', recordReading);
    container.querySelector('#pol-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount, rerender };
})();
