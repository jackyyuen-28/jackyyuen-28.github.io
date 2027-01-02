/* ==========================================================================
   Lab Engine 05: Precision Acid-Base Titration + Real-Time pH Curve (Bilingual)
   ========================================================================== */

const LabTitration = (() => {
  const VA = 25.0;
  const MA_TRUE = 0.120;
  const MB = 0.100;

  let indicatorAdded = false;
  let volNaOH = 0.0;
  let history = [];
  let expertMaInput = '';
  let container = null;
  let onLabComplete = null;

  function calcPH(vb) {
    const molAcid = MA_TRUE * VA;
    const molBase = MB * vb;
    const totalV = VA + vb;
    const diff = molAcid - molBase;
    if (Math.abs(diff) < 1e-6) return 7.0;
    if (diff > 0) return Math.max(0.5, -Math.log10(diff / totalV));
    return Math.min(13.5, 14 + Math.log10((-diff) / totalV));
  }

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    resetFlask();
  }

  function rerender() {
    if (container) render();
  }

  function resetFlask() {
    indicatorAdded = false;
    volNaOH = 0.0;
    history = [{ v: 0.0, ph: calcPH(0.0) }];
    render();
  }

  function addNaOH(delta) {
    if (!indicatorAdded) {
      SoundFX.error();
      App.showToast(I18n.t('請先加入酚酞指示劑！', 'Add Phenolphthalein indicator first!'), 'warning');
      return;
    }
    if (volNaOH + delta > 50.0) {
      App.showToast(I18n.t('滴定管已達 50.0 mL 上限！', 'Burette limit (50.0 mL) reached!'), 'warning');
      return;
    }
    volNaOH = Math.round((volNaOH + delta) * 10) / 10;
    history.push({ v: volNaOH, ph: calcPH(volNaOH) });
    SoundFX.pipette();
    if (volNaOH >= 30.0 && volNaOH <= 30.2) {
      App.showToast(I18n.t('✨ 溶液呈現持久微粉紅！觀察當量點體積並鎖定！', '✨ Faint persistent pink! Observe the equivalence volume and confirm!'), 'success');
    } else if (volNaOH > 30.4) {
      App.showToast(I18n.t('⚠️ 過滴了！可按「回退 1.0 mL」修正或重置後改用 +0.1 mL 逐滴加入。', '⚠️ Over-titrated! Use "Undo -1.0 mL" or reset and drop +0.1 mL near 29 mL.'), 'warning');
    }
    render();
  }

  function verifyAndProceed() {
    if (!indicatorAdded || volNaOH < 29.8) {
      SoundFX.error();
      App.showToast(I18n.t('尚未達到當量點！請滴加 NaOH 至持久微粉紅。', 'Endpoint not reached yet!'), 'warning');
      return;
    }
    if (volNaOH > 30.6) {
      SoundFX.error();
      App.showToast(I18n.t('過滴誤差太大！請重置並精準到達微粉紅終點 (30.0 mL)。', 'Over-titrated! Reset and stop cleanly at 30.0 mL.'), 'error');
      return;
    }
    if (typeof App !== 'undefined' && App.isExpertMode && App.isExpertMode()) {
      const parsed = parseFloat(expertMaInput);
      if (isNaN(parsed) || Math.abs(parsed - 0.120) > 0.006) {
        SoundFX.error();
        App.showToast(I18n.t('專家模式：請用 M_a = (M_b × V_b) / V_a 自行計算並填入正確莫耳濃度 (M)！', 'Expert Mode: Calculate and enter the exact molarity M_a = (M_b × V_b) / V_a!'), 'error');
        return;
      }
    }
    SoundFX.victory();
    App.showToast(I18n.t('測得 V_eq = 30.0 mL → 濃度 0.120 M！進入推理對決！', 'V_eq = 30.0 mL → 0.120 M! Proceeding to Deduction!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function getFlaskColor(ph) {
    if (!indicatorAdded || ph < 8.2) return { fill: 'rgba(226,232,240,0.22)', label: I18n.t('無色透明 (酸性)', 'Colorless (Acidic)') };
    if (ph <= 10.3) return { fill: 'rgba(244,114,182,0.52)', label: I18n.t('持久微粉紅 (完美終點！)', 'Faint Pink (Endpoint!)') };
    return { fill: 'rgba(219,39,119,0.85)', label: I18n.t('深桃紅色 (鹼液過量)', 'Deep Magenta (Over-titrated)') };
  }

  function renderCurveSVG() {
    const W = 380, H = 220, padL = 38, padB = 28, padT = 14, padR = 16;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const mapX = v => padL + (v / 50) * plotW;
    const mapY = ph => padT + ((14 - ph) / 14) * plotH;
    const pts = history.map(p => `${mapX(p.v).toFixed(1)},${mapY(p.ph).toFixed(1)}`).join(' ');
    const last = history[history.length - 1];

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-full bg-slate-950 rounded-xl border border-slate-800">
        <g stroke="#1e293b" stroke-width="1">
          ${[0, 3.5, 7, 10.5, 14].map(ph => `<line x1="${padL}" y1="${mapY(ph)}" x2="${W - padR}" y2="${mapY(ph)}"/>`).join('')}
          ${[0, 10, 20, 30, 40, 50].map(v => `<line x1="${mapX(v)}" y1="${padT}" x2="${mapX(v)}" y2="${H - padB}"/>`).join('')}
        </g>
        <rect x="${padL}" y="${mapY(10.0)}" width="${plotW}" height="${mapY(8.2) - mapY(10.0)}" fill="#ec4899" opacity="0.16"/>
        <text x="${W - padR - 4}" y="${mapY(9.2)}" text-anchor="end" fill="#f472b6" font-size="8">Phenolphthalein (pH 8.2–10)</text>
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#64748b" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#64748b" stroke-width="1.5"/>
        ${[0, 7, 14].map(ph => `<text x="${padL - 6}" y="${mapY(ph) + 3}" text-anchor="end" fill="#94a3b8" font-size="9" font-family="monospace">${ph}</text>`).join('')}
        ${[0, 10, 20, 30, 40, 50].map(v => `<text x="${mapX(v)}" y="${H - 10}" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">${v}mL</text>`).join('')}
        ${history.length > 1 ? `<polyline points="${pts}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
        <circle cx="${mapX(last.v)}" cy="${mapY(last.ph)}" r="4.5" fill="#f472b6" stroke="#ffffff" stroke-width="1.5"/>
      </svg>
    `;
  }

  function render() {
    const curPH = calcPH(volNaOH);
    const flask = getFlaskColor(curPH);
    const buretteFillPct = Math.max(0, 100 - (volNaOH / 50) * 100);
    const estMa = ((MB * volNaOH) / VA).toFixed(3);

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-5 anime-card rounded-2xl p-5 flex flex-col items-center justify-between">
          <div class="w-full flex items-center justify-between mb-2">
            <span class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">${I18n.t('酸鹼滴定裝置 // BURETTE', 'BURETTE APPARATUS')}</span>
            <span class="text-xs font-mono-sci text-amber-300 font-bold">0.100 M NaOH</span>
          </div>

          <!-- Anime Titration Burette & Reactive pH Flask Glow -->
          <div class="relative w-52 sm:w-56 h-72 my-2 rounded-2xl overflow-hidden border-2 border-slate-700/80 shadow-xl bg-slate-950">
            <img src="assets/lab_burette.jpg" alt="Titration Burette" class="w-full h-full object-cover"/>
            <!-- Dynamic pH Color Glow Overlay on Conical Flask Zone -->
            <div class="absolute inset-x-0 bottom-0 h-[44%] pointer-events-none transition-all duration-300" style="background: radial-gradient(circle at 50% 62%, ${flask.fill} 0%, transparent 72%);"></div>
            <!-- Live Burette Remaining Gauge -->
            <div class="absolute top-2.5 right-2.5 w-2.5 h-28 rounded-full bg-slate-950/80 border border-slate-600 overflow-hidden flex flex-col justify-end" title="NaOH Remaining">
              <div class="w-full bg-sky-400 transition-all duration-300" style="height: ${buretteFillPct}%;"></div>
            </div>
            <!-- Live Digital pH Meter Badge -->
            <div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-950/90 border border-slate-600 text-xs font-mono-sci font-bold text-white shadow-lg">
              pH ${curPH.toFixed(2)}
            </div>
          </div>

          <div class="w-full text-center text-xs font-bold mb-3 ${curPH >= 8.2 && curPH <= 10.3 && indicatorAdded ? 'text-pink-300' : 'text-slate-300'}">
            ${I18n.t('錐形瓶狀態', 'Flask')}: ${flask.label}
          </div>

          <div class="w-full space-y-2.5">
            <button id="btn-add-ind" class="w-full py-2 rounded-xl font-bold text-xs transition-all ${indicatorAdded ? 'bg-pink-500/20 border border-pink-400/50 text-pink-200' : 'bg-pink-600 hover:bg-pink-500 text-white shadow-lg'}">
              💧 ${indicatorAdded ? `✓ ${I18n.t('已加酚酞指示劑', 'Phenolphthalein Added')}` : I18n.t('Step 1：先滴入酚酞指示劑', 'Step 1: Add Phenolphthalein')}
            </button>
            <div class="grid grid-cols-4 gap-1.5">
              <button data-drip="5" class="py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-mono-sci font-bold text-xs">+5.0 mL</button>
              <button data-drip="1" class="py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-mono-sci font-bold text-xs">+1.0 mL</button>
              <button data-drip="0.2" class="py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-200 font-mono-sci font-bold text-xs">+0.2 mL</button>
              <button data-drip="0.1" class="py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 font-mono-sci font-bold text-xs">+0.1 mL</button>
            </div>
          </div>
        </div>

        <div class="xl:col-span-7 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex gap-2">
              <button id="btn-undo-titr" class="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-bold text-amber-200">↶ -1.0 mL</button>
              <button id="btn-reset-titr" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200">↺ ${I18n.t('重置錐形瓶', 'Reset Flask')}</button>
            </div>
            <button id="btn-verify-titr" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">✓ ${I18n.t('鎖定當量點 → 進入推理', 'Confirm Endpoint → Deduce')}</button>
          </div>

          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">📈 ${I18n.t('即時 pH 滴定曲線', 'Live pH Titration Curve')}</h4>
              <span class="text-xs font-mono-sci text-slate-300">V_NaOH: <strong class="text-sky-300">${volNaOH.toFixed(1)} mL</strong></span>
            </div>
            <div class="h-56">${renderCurveSVG()}</div>
          </div>

          <div class="anime-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800"><div class="text-[10px] text-slate-400 uppercase">V_a (${I18n.t('未知酸', 'Acid')})</div><div class="text-lg font-mono-sci font-bold text-white mt-0.5">25.0 mL</div></div>
            <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800"><div class="text-[10px] text-slate-400 uppercase">V_b (NaOH)</div><div class="text-lg font-mono-sci font-bold text-sky-300 mt-0.5">${volNaOH.toFixed(1)} mL</div></div>
            <div class="p-3 rounded-xl bg-slate-950/80 border border-amber-500/35">
              <div class="text-[10px] text-amber-300 uppercase">M_a = M_b·V_b/V_a</div>
              ${typeof App !== 'undefined' && App.isExpertMode && App.isExpertMode()
                ? `<div class="mt-1 flex items-center justify-center gap-1"><input id="expert-ma-input" type="number" step="0.001" placeholder="0.???" value="${expertMaInput}" class="w-24 bg-slate-900 border border-amber-400/60 rounded px-2 py-0.5 text-center font-mono-sci text-sm text-amber-200"/><span class="text-xs font-mono-sci text-amber-300">M</span></div>`
                : `<div class="text-lg font-mono-sci font-bold text-amber-300 mt-0.5">${estMa} M</div>`
              }
            </div>
          </div>
          <div class="text-[11px] text-slate-400 px-1">
            💡 ${I18n.t('嫌疑人鹽酸濃度對照：賽巴斯汀 (0.050 M) ｜ 浩二 (0.120 M) ｜ 杉田 (0.240 M)', 'Suspect HCl Bottles: Sebastian (0.050 M) | Koji (0.120 M) | Sugita (0.240 M)')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-add-ind').addEventListener('click', () => { indicatorAdded = true; SoundFX.pipette(); render(); });
    container.querySelectorAll('[data-drip]').forEach(btn => btn.addEventListener('click', () => addNaOH(parseFloat(btn.getAttribute('data-drip')))));
    container.querySelector('#btn-undo-titr').addEventListener('click', () => {
      if (volNaOH <= 0) return;
      volNaOH = Math.max(0, Math.round((volNaOH - 1.0) * 10) / 10);
      history.push({ v: volNaOH, ph: calcPH(volNaOH) });
      SoundFX.click();
      render();
    });
    container.querySelector('#btn-reset-titr').addEventListener('click', () => { SoundFX.wash(); resetFlask(); });
    const maIn = container.querySelector('#expert-ma-input');
    if (maIn) maIn.addEventListener('input', e => { expertMaInput = e.target.value; });
    container.querySelector('#btn-verify-titr').addEventListener('click', verifyAndProceed);
  }

  return { mount, rerender };
})();
