/* ==========================================================================
   Lab Engine 01: Sandwich ELISA + BSA Blocking + Stop Solution (Bilingual)
   ========================================================================== */

const LabELISA = (() => {
  const SAMPLES = [
    { id: 'pos', name: '陽性對照組', nameEn: 'Pos Ctrl', sub: 'Pure Sweet-X', hasSweetX: true, od: 2.18 },
    { id: 'neg', name: '陰性對照組', nameEn: 'Neg Ctrl', sub: 'PBS Buffer', hasSweetX: false, od: 0.04 },
    { id: 'al_dough', name: '亞倫・餅皮', nameEn: "Al's Crust", sub: 'Pie Crust', hasSweetX: false, od: 0.06 },
    { id: 'al_fill', name: '亞倫・內餡', nameEn: "Al's Filling", sub: 'Apple Filling', hasSweetX: false, od: 0.05 },
    { id: 'betty_cake', name: '貝蒂・蛋糕體', nameEn: "Betty's Cake", sub: 'Bundt Dough', hasSweetX: false, od: 0.07 },
    { id: 'betty_glaze', name: '貝蒂・香草糖霜', nameEn: "Betty's Glaze", sub: 'Vanilla Glaze', hasSweetX: true, od: 1.96 }
  ];

  const REAGENTS = [
    { id: 'capture_ab', name: '包被抗體', nameEn: 'Capture Ab', sub: 'Coat Well', action: 'coat' },
    { id: 'bsa_block', name: 'BSA 封閉液', nameEn: 'BSA Block', sub: 'Blocking Buffer', action: 'block' },
    { id: 'wash', name: '洗滌緩衝液', nameEn: 'Wash Buffer', sub: 'PBST Wash', action: 'wash' },
    { id: 'detect_ab', name: 'HRP 檢測抗體', nameEn: 'Detect Ab-HRP', sub: 'Enzyme-linked', action: 'detect' },
    { id: 'substrate', name: 'TMB 顯色底物', nameEn: 'TMB Substrate', sub: 'TMB + H₂O₂', action: 'substrate' },
    { id: 'stop_acid', name: 'H₂SO₄ 終止液', nameEn: 'Stop Solution', sub: 'Read OD450', action: 'stop' }
  ];

  let wells = [];
  let activeTool = null;
  let hoveredWell = 0;
  let container = null;
  let onLabComplete = null;

  function makeEmptyWell(i) {
    return {
      id: i, sampleId: null, surface: 'empty', isBlocked: false,
      unboundCapture: false, boundAntigen: false, unboundAntigen: false,
      unboundProteins: false, boundDetect: false, unboundDetect: false,
      hasSubstrate: false, isBlue: false, isStopped: false, od450: null
    };
  }

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    wells = Array.from({ length: 6 }, (_, i) => makeEmptyWell(i));
    activeTool = null;
    hoveredWell = 0;
    render();
  }

  function rerender() {
    if (container) render();
  }

  function applyToolToWell(w, tool) {
    if (tool.type === 'sample') {
      if (w.sampleId) {
        App.showToast(I18n.t('此孔洞已經注入檢體了！', 'Well already contains a sample!'), 'warning');
        return false;
      }
      w.sampleId = tool.id;
      if (w.surface === 'empty') {
        App.showToast(I18n.t('提醒：此孔尚未包被 Capture Ab，抗原無法牢固結合孔底！', 'Tip: Well is uncoated—antigen cannot bind firmly without Capture Ab!'), 'warning');
      }
      if (tool.hasSweetX) {
        w.unboundAntigen = true;
        if (w.surface === 'capture') w.boundAntigen = true;
      } else {
        w.unboundProteins = true;
      }
      SoundFX.pipette();
      return true;
    }

    switch (tool.action) {
      case 'coat':
        if (w.surface === 'empty') w.surface = 'capture';
        w.unboundCapture = true;
        SoundFX.pipette();
        break;
      case 'block':
        w.isBlocked = true;
        SoundFX.pipette();
        break;
      case 'wash':
        w.unboundCapture = false;
        w.unboundAntigen = false;
        w.unboundProteins = false;
        w.unboundDetect = false;
        SoundFX.wash();
        break;
      case 'detect':
        w.unboundDetect = true;
        if (w.boundAntigen) w.boundDetect = true;
        SoundFX.pipette();
        break;
      case 'substrate':
        w.hasSubstrate = true;
        if (w.boundDetect || w.unboundDetect) w.isBlue = true;
        SoundFX.pipette();
        break;
      case 'stop':
        if (!w.hasSubstrate) {
          App.showToast(I18n.t('請先加入 TMB 底物再加硫酸終止液！', 'Add TMB Substrate before Stop Solution!'), 'warning');
          return false;
        }
        w.isStopped = true;
        const sObj = SAMPLES.find(s => s.id === w.sampleId);
        if (w.isBlue) {
          w.od450 = w.unboundDetect && !w.boundDetect ? 1.85 : (sObj ? sObj.od : 1.92);
        } else {
          w.od450 = sObj ? sObj.od : 0.04;
        }
        SoundFX.pipette();
        break;
    }
    return true;
  }

  function validateAndFinish() {
    const posWell = wells.find(w => w.sampleId === 'pos');
    const negWell = wells.find(w => w.sampleId === 'neg');

    if (!posWell || !negWell) {
      SoundFX.error();
      App.showToast(I18n.t('必須同時執行「陽性對照組」與「陰性對照組」！', 'You must run both Positive and Negative Controls!'), 'error');
      return;
    }
    if (!posWell.isBlue) {
      SoundFX.error();
      App.showToast(I18n.t('陽性對照組未顯色！請檢查包被→檢體→檢測抗體→TMB 步驟。', 'Positive Control failed to turn blue! Check your protocol.'), 'error');
      return;
    }
    if (negWell.isBlue) {
      SoundFX.error();
      App.showToast(I18n.t('假陽性！陰性對照組變色——你忘記在 HRP 檢測抗體後「洗滌」了！請重置。', 'False Positive! Neg Control turned blue—you forgot to WASH after Detect Ab!'), 'error');
      return;
    }
    const testedGlaze = wells.some(w => w.sampleId === 'betty_glaze');
    const testedAl = wells.some(w => w.sampleId === 'al_fill' || w.sampleId === 'al_dough');
    if (!testedGlaze || !testedAl) {
      SoundFX.error();
      App.showToast(I18n.t('請至少測試貝蒂的糖霜與亞倫的蘋果派檢體！', 'Please test both Betty’s Glaze and Alan’s samples!'), 'warning');
      return;
    }

    SoundFX.victory();
    App.showToast(I18n.t('ELISA 數據驗證通過！進入真相推理！', 'ELISA validated! Proceeding to Deduction!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function getWellVisualClass(w) {
    if (w.isStopped && w.isBlue) return 'bg-yellow-400 border-yellow-200 shadow-[0_0_24px_rgba(250,204,21,0.55)]';
    if (w.isBlue) return 'bg-blue-600 border-blue-300 shadow-[0_0_24px_rgba(59,130,246,0.6)]';
    if (w.hasSubstrate) return 'bg-slate-200/90 border-slate-400';
    if (w.unboundDetect || w.boundDetect) return 'bg-orange-200/80 border-orange-300';
    if (w.unboundAntigen || w.unboundProteins) return 'bg-purple-200/80 border-purple-300';
    if (w.isBlocked) return 'bg-teal-100/80 border-teal-300';
    if (w.surface === 'capture') return 'bg-sky-100/80 border-sky-300';
    return 'bg-slate-900/90 border-slate-600';
  }

  function renderMicroscopeSVG(w) {
    if (!w) return '';
    let svg = `<line x1="8" y1="88" x2="92" y2="88" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>`;
    if (w.isBlocked) {
      svg += `<rect x="14" y="83" width="10" height="4" rx="2" fill="#2dd4bf" opacity="0.85"/><rect x="37" y="83" width="8" height="4" rx="2" fill="#2dd4bf" opacity="0.85"/><rect x="57" y="83" width="8" height="4" rx="2" fill="#2dd4bf" opacity="0.85"/><rect x="76" y="83" width="10" height="4" rx="2" fill="#2dd4bf" opacity="0.85"/>`;
    }
    if (w.surface === 'capture') {
      [28, 50, 72].forEach(cx => { svg += `<path d="M ${cx} 88 L ${cx} 73 M ${cx} 73 L ${cx-9} 60 M ${cx} 73 L ${cx+9} 60" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round"/>`; });
    }
    if (w.boundAntigen) {
      [28, 50, 72].forEach(cx => { svg += `<circle cx="${cx}" cy="55" r="5.5" fill="#f43f5e" stroke="#fecdd3" stroke-width="1"/>`; });
    }
    if (w.boundDetect) {
      [28, 50, 72].forEach(cx => { svg += `<path d="M ${cx} 49 L ${cx} 35 M ${cx} 35 L ${cx-8} 23 M ${cx} 35 L ${cx+8} 23" stroke="#fb923c" stroke-width="3" fill="none" stroke-linecap="round"/><polygon points="${cx},18 ${cx+4},25 ${cx-4},25" fill="#facc15"/>`; });
    }
    if (w.unboundCapture) svg += `<g class="animate-float-slow opacity-70"><path d="M 80 28 L 80 16 M 80 16 L 72 6 M 80 16 L 88 6" stroke="#38bdf8" stroke-width="2.5" fill="none" transform="rotate(35 80 18)"/></g>`;
    if (w.unboundAntigen) svg += `<g class="animate-float-fast opacity-80"><circle cx="18" cy="30" r="4.5" fill="#f43f5e"/><circle cx="84" cy="46" r="4.5" fill="#f43f5e"/></g>`;
    if (w.unboundProteins) svg += `<g class="animate-float-slow opacity-60"><circle cx="18" cy="42" r="4" fill="#94a3b8"/><circle cx="76" cy="24" r="5" fill="#94a3b8"/><circle cx="48" cy="26" r="3" fill="#94a3b8"/></g>`;
    if (w.unboundDetect) svg += `<g class="animate-float-fast opacity-90"><path d="M 22 26 L 22 14 M 22 14 L 14 4 M 22 14 L 30 4" stroke="#fb923c" stroke-width="2.5" fill="none" transform="rotate(110 22 16)"/><polygon points="22,22 26,29 18,29" fill="#facc15" transform="rotate(110 22 16)"/></g>`;
    if (w.isBlue) svg += `<rect x="0" y="0" width="100" height="100" fill="${w.isStopped ? '#facc15' : '#3b82f6'}" opacity="0.32" class="animate-pulse"/>`;
    return `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl">${svg}</svg>`;
  }

  function getRecommendedReagentId() {
    if (!wells.some(w => w.surface === 'capture')) return 'capture_ab';
    if (!wells.some(w => w.isBlocked)) return 'bsa_block';
    if (wells.some(w => w.unboundCapture)) return 'wash';
    if (!wells.some(w => w.sampleId)) return null; // need samples
    if (wells.some(w => w.unboundAntigen || w.unboundProteins)) return 'wash';
    if (!wells.some(w => w.unboundDetect || w.boundDetect)) return 'detect_ab';
    if (wells.some(w => w.unboundDetect)) return 'wash';
    if (!wells.some(w => w.hasSubstrate)) return 'substrate';
    if (!wells.some(w => w.isStopped)) return 'stop_acid';
    return null;
  }

  function render() {
    const anyStopped = wells.some(w => w.isStopped);
    const activeWellObj = hoveredWell !== null ? wells[hoveredWell] : wells[0];
    const recId = (typeof App !== 'undefined' && App.isExpertMode && App.isExpertMode()) ? null : getRecommendedReagentId();

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-3 space-y-4">
          <div class="anime-card rounded-2xl p-4">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold mb-3 flex items-center justify-between">
              <span>${I18n.t('SOP 標準作業程序', 'SOP Protocol')}</span>
              <span class="text-[10px] text-slate-400">Sandwich ELISA</span>
            </h3>
            <ol class="list-decimal pl-4 space-y-1.5 text-xs text-slate-300 leading-relaxed">
              <li>${I18n.t('加入 包被抗體 (Capture Ab) 吸附孔底。', 'Coat wells with Capture Ab.')}</li>
              <li>${I18n.t('加入 BSA 封閉液 減少背景雜訊。', 'Add BSA Blocking Buffer.')}</li>
              <li>${I18n.t('洗滌 (Wash) 清除游離抗體。', 'Wash unbound antibodies.')}</li>
              <li>${I18n.t('各孔分別注入 對照組與嫌疑檢體。', 'Add Controls & Samples to separate wells.')}</li>
              <li>${I18n.t('洗滌 (Wash) 清除未結合蛋白。', 'Wash unbound proteins.')}</li>
              <li>${I18n.t('加入 HRP 檢測抗體 形成夾心。', 'Add HRP-conjugated Detect Ab.')}</li>
              <li class="text-rose-300 font-bold bg-rose-950/60 p-1.5 rounded border border-rose-500/40">${I18n.t('關鍵洗滌 (CRITICAL Wash)！否則游離酶將造成全盤假陽性！', 'CRITICAL Wash! Free HRP causes false positives!')}</li>
              <li>${I18n.t('加入 TMB 底物 顯藍；加 H₂SO₄ 終止液轉黃讀取 OD₄₅₀。', 'Add TMB Substrate, then H₂SO₄ Stop Solution to read OD₄₅₀.')}</li>
            </ol>
          </div>

          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">${I18n.t('分子顯微鏡', 'Molecular Scope')}</h3>
              <span id="elisa-scope-label" class="text-[11px] font-mono-sci text-sky-400">Well #${activeWellObj.id + 1}</span>
            </div>
            <div id="elisa-scope-box" class="aspect-square rounded-xl border-2 border-slate-700 overflow-hidden bg-slate-950">
              ${renderMicroscopeSVG(activeWellObj)}
            </div>
            <div class="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-400">
              <span>🔵 ${I18n.t('Y: 包被抗體', 'Y: Capture Ab')}</span>
              <span>🔴 ${I18n.t('球: Sweet-X', 'Dot: Sweet-X')}</span>
              <span>🟠 ${I18n.t('Y+★: HRP抗體', 'Y+★: HRP Ab')}</span>
              <span>🟢 ${I18n.t('橫條: BSA封閉', 'Bar: BSA Block')}</span>
            </div>
          </div>
        </div>

        <div class="xl:col-span-9 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">
              ${activeTool
                ? `<span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-200 font-bold">💧 ${I18n.t('手持移液器', 'Holding')}: ${I18n.t(activeTool.name, activeTool.nameEn)}</span>`
                : `<span class="text-slate-400">${I18n.t('請從下方試劑架選擇「試劑」或「檢體」開始操作微孔盤。', 'Select a reagent or sample below to begin.')}</span>`
              }
            </div>
            <div class="flex flex-wrap items-center gap-2">
              ${activeTool && activeTool.type === 'reagent' ? `
                <button id="elisa-apply-all" class="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-300 text-xs font-bold transition-all">
                  ⚡ ${I18n.t('一鍵注入全部 6 孔', 'Apply to All 6 Wells')}
                </button>
              ` : ''}
              <button id="elisa-reset" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold">
                🗑 ${I18n.t('重置微孔盤', 'Reset Plate')}
              </button>
              <button id="elisa-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25">
                ✓ ${I18n.t('驗證數據並進入推理 →', 'Verify & Deduce →')}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div class="lg:col-span-8 anime-card rounded-2xl p-6 flex flex-col items-center justify-center">
              <div class="text-[11px] font-mono-sci uppercase tracking-[0.25em] text-slate-500 mb-5">6-WELL FORENSIC MICROPLATE</div>
              <div class="grid grid-cols-3 gap-3 sm:gap-7 w-full max-w-lg">
                ${wells.map((w, idx) => {
                  const sObj = SAMPLES.find(s => s.id === w.sampleId);
                  return `
                    <div data-well="${idx}" class="flex flex-col items-center group cursor-crosshair">
                      <div class="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 well-transition ${getWellVisualClass(w)} group-hover:scale-105 relative flex items-center justify-center overflow-hidden">
                        <div class="absolute top-2 left-2.5 w-5 h-7 bg-white/30 rounded-full rotate-45 pointer-events-none"></div>
                        ${sObj ? `<span class="px-2 py-0.5 rounded-full bg-slate-950/85 text-[10px] font-bold text-white text-center leading-tight z-10 border border-slate-700">${I18n.t(sObj.name, sObj.nameEn)}</span>` : `<span class="text-slate-600 text-xs font-mono-sci">W${idx + 1}</span>`}
                      </div>
                      <span class="mt-2 text-[11px] font-mono-sci text-slate-400">
                        ${w.od450 !== null ? `OD₄₅₀: <strong class="${w.od450 > 0.5 ? 'text-amber-300' : 'text-slate-400'}">${w.od450.toFixed(2)}</strong>` : `Well ${idx + 1}`}
                      </span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="lg:col-span-4 anime-card rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <h4 class="text-xs font-tech tracking-widest uppercase text-amber-400 font-bold mb-2">📊 ${I18n.t('分光光度計讀值 (OD₄₅₀)', 'Spectrophotometer (OD₄₅₀)')}</h4>
                <p class="text-[11px] text-slate-400 mb-3">${I18n.t('依據比爾-朗伯定律 A = εbc，加入終止液後讀取 450 nm 吸光度。', 'By Beer-Lambert Law (A = εbc), Stop Solution quantifies 450 nm absorbance.')}</p>
                <div class="space-y-2.5">
                  ${wells.map((w, idx) => {
                    const sObj = SAMPLES.find(s => s.id === w.sampleId);
                    const val = w.od450 !== null ? w.od450 : (w.isBlue ? 1.80 : 0.03);
                    const pct = anyStopped || w.hasSubstrate ? Math.min(100, Math.round((val / 2.4) * 100)) : 0;
                    const barCol = val > 0.5 ? (w.isStopped ? 'bg-yellow-400' : 'bg-blue-500') : 'bg-slate-600';
                    return `
                      <div>
                        <div class="flex justify-between text-[10px] mb-0.5">
                          <span class="text-slate-300 truncate max-w-[140px]">W${idx + 1}: ${sObj ? I18n.t(sObj.name, sObj.nameEn) : I18n.t('空孔', 'Empty')}</span>
                          <span class="font-mono-sci ${val > 0.5 && w.hasSubstrate ? 'text-amber-300 font-bold' : 'text-slate-500'}">${w.hasSubstrate ? val.toFixed(2) : '---'}</span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                          <div class="h-full ${barCol} transition-all duration-500" style="width: ${pct}%"></div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
              <div class="mt-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[10px] text-slate-400">
                ${I18n.t('判讀標準：OD₄₅₀ > 0.50 為 Sweet-X 陽性；陰性對照 < 0.15。', 'Cutoff: OD₄₅₀ > 0.50 = Positive; Neg Ctrl < 0.15.')}
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="anime-card rounded-2xl p-4">
              <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">${I18n.t('試劑架 Reagents', 'Reagents Rack')}</h4>
              <div class="grid grid-cols-3 gap-2">
                ${REAGENTS.map(r => {
                  const selected = activeTool && activeTool.id === r.id;
                  const isRec = !selected && recId === r.id;
                  return `
                    <button data-reagent="${r.id}" class="p-2.5 rounded-xl border text-left transition-all ${selected ? 'bg-sky-500/20 border-sky-400 scale-[1.03] shadow-lg' : isRec ? 'bg-slate-900/90 border-sky-400 step-next-glow' : 'bg-slate-900/90 border-slate-700 hover:border-slate-500'}">
                      <div class="text-xs font-bold text-white flex items-center justify-between gap-1"><span>${I18n.t(r.name, r.nameEn)}</span>${isRec ? '<span class="text-[9px] text-sky-300 font-mono-sci">NEXT</span>' : ''}</div>
                      <div class="text-[10px] text-slate-400 font-mono-sci">${r.sub}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="anime-card rounded-2xl p-4">
              <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">${I18n.t('檢體與對照組 Samples', 'Controls & Samples')}</h4>
              <div class="grid grid-cols-3 gap-2">
                ${SAMPLES.map(s => {
                  const selected = activeTool && activeTool.id === s.id;
                  const used = wells.some(w => w.sampleId === s.id);
                  return `
                    <button data-sample="${s.id}" class="p-2.5 rounded-xl border text-left transition-all ${selected ? 'bg-purple-500/25 border-purple-400 scale-[1.03] shadow-lg' : used ? 'bg-slate-950/60 border-emerald-500/30 opacity-60' : 'bg-slate-900/90 border-slate-700 hover:border-slate-500'}">
                      <div class="text-xs font-bold ${used ? 'text-emerald-300' : 'text-white'}">${I18n.t(s.name, s.nameEn)} ${used ? '✓' : ''}</div>
                      <div class="text-[10px] text-slate-400 font-mono-sci">${s.sub}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-reagent]').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = REAGENTS.find(x => x.id === btn.getAttribute('data-reagent'));
        activeTool = activeTool && activeTool.id === r.id ? null : { type: 'reagent', ...r };
        SoundFX.click();
        render();
      });
    });

    container.querySelectorAll('[data-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = SAMPLES.find(x => x.id === btn.getAttribute('data-sample'));
        activeTool = activeTool && activeTool.id === s.id ? null : { type: 'sample', ...s };
        SoundFX.click();
        render();
      });
    });

    container.querySelectorAll('[data-well]').forEach(el => {
      const idx = parseInt(el.getAttribute('data-well'), 10);
      el.addEventListener('mouseenter', () => {
        if (hoveredWell !== idx) {
          hoveredWell = idx;
          const scopeContainer = container.querySelector('#elisa-scope-box');
          const labelSpan = container.querySelector('#elisa-scope-label');
          if (scopeContainer) scopeContainer.innerHTML = renderMicroscopeSVG(wells[idx]);
          if (labelSpan) labelSpan.textContent = `Well #${idx + 1}`;
        }
      });
      el.addEventListener('click', () => {
        hoveredWell = idx;
        if (!activeTool) {
          // Touch-friendly: tapping a well without a tool inspects it in the Molecular Microscope
          const scopeContainer = container.querySelector('#elisa-scope-box');
          const labelSpan = container.querySelector('#elisa-scope-label');
          if (scopeContainer) scopeContainer.innerHTML = renderMicroscopeSVG(wells[idx]);
          if (labelSpan) labelSpan.textContent = `Well #${idx + 1}`;
          SoundFX.click();
          App.showToast(I18n.t(`顯微鏡已聚焦 Well #${idx + 1}！選擇下方試劑或檢體即可注入。`, `Microscope inspecting Well #${idx + 1}! Select a tool below to pipette.`), 'info');
          return;
        }
        applyToolToWell(wells[idx], activeTool);
        render();
      });
    });

    const applyAllBtn = container.querySelector('#elisa-apply-all');
    if (applyAllBtn) {
      applyAllBtn.addEventListener('click', () => {
        if (!activeTool || activeTool.type !== 'reagent') return;
        wells.forEach(w => applyToolToWell(w, activeTool));
        App.showToast(I18n.t(`已將 ${activeTool.name} 注入全部 6 個微孔！`, `Applied ${activeTool.nameEn} to all 6 wells!`), 'success');
        render();
      });
    }

    container.querySelector('#elisa-reset').addEventListener('click', () => {
      wells = Array.from({ length: 6 }, (_, i) => makeEmptyWell(i));
      activeTool = null;
      SoundFX.wash();
      App.showToast(I18n.t('微孔盤已清空重置。', 'Plate reset.'), 'info');
      render();
    });

    container.querySelector('#elisa-verify').addEventListener('click', validateAndFinish);
  }

  return { mount, rerender };
})();
