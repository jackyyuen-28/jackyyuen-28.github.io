/* ==========================================================================
   Lab Engine 05: Precision Acid-Base Titration + Real-Time pH Curve
   Target: 25.0 mL of 0.120 M HCl titrated with 0.100 M NaOH -> V_eq = 30.0 mL
   ========================================================================== */

const LabTitration = (() => {
  const VA = 25.0; // mL of unknown acid
  const MA_TRUE = 0.120; // M (hidden true concentration)
  const MB = 0.100; // M NaOH titrant

  let indicatorAdded = false;
  let volNaOH = 0.0;
  let history = []; // [{ v, ph }]
  let container = null;
  let onLabComplete = null;

  function calcPH(vb) {
    const molAcid = MA_TRUE * VA; // 3.00 mmol
    const molBase = MB * vb;
    const totalV = VA + vb;
    const diff = molAcid - molBase;
    if (Math.abs(diff) < 1e-6) return 7.0;
    if (diff > 0) {
      const hConc = diff / totalV;
      return Math.max(0.5, -Math.log10(hConc));
    } else {
      const ohConc = (-diff) / totalV;
      return Math.min(13.5, 14 + Math.log10(ohConc));
    }
  }

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    resetFlask();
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
      App.showToast('請先加入「酚酞指示劑 (Phenolphthalein)」，否則無法用肉眼觀察滴定終點！', 'warning');
      return;
    }
    if (volNaOH + delta > 50.0) {
      App.showToast('滴定管已達 50.0 mL 上限！若已過滴請重置錐形瓶。', 'warning');
      return;
    }
    volNaOH = Math.round((volNaOH + delta) * 10) / 10;
    history.push({ v: volNaOH, ph: calcPH(volNaOH) });
    SoundFX.pipette();
    if (volNaOH >= 30.0 && volNaOH <= 30.2) {
      App.showToast('✨ 溶液呈現持久微粉紅色！已達滴定終點 (V_eq ≈ 30.0 mL)！', 'success');
    } else if (volNaOH > 30.4) {
      App.showToast('⚠️ 過滴了 (Over-titrated)！溶液變為深桃紅色，請重置後在 29 mL 附近改用 +0.1 mL 逐滴加入。', 'warning');
    }
    render();
  }

  function verifyAndProceed() {
    if (!indicatorAdded || volNaOH < 29.8) {
      SoundFX.error();
      App.showToast('尚未達到當量點！請持續滴加 0.100 M NaOH 直到酚酞轉為持久微粉紅色。', 'warning');
      return;
    }
    if (volNaOH > 30.6) {
      SoundFX.error();
      App.showToast('目前體積過滴誤差太大！請按「重置錐形瓶」，在 29.5 mL 後改用 +0.1 mL 精準到達微粉紅終點 (30.0 mL)。', 'error');
      return;
    }
    SoundFX.victory();
    App.showToast('精準測得當量點 V_eq = 30.0 mL → 推算未知酸濃度 0.120 M！進入推理對決！', 'success');
    if (onLabComplete) onLabComplete();
  }

  function getFlaskColor(ph) {
    if (!indicatorAdded || ph < 8.2) return { fill: 'rgba(226,232,240,0.22)', label: '無色透明 (酸性)' };
    if (ph <= 10.3) return { fill: 'rgba(244,114,182,0.52)', label: '持久微粉紅 (完美終點！)' };
    return { fill: 'rgba(219,39,119,0.85)', label: '深桃紅色 (鹼液過量)' };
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
        <!-- Grid lines -->
        <g stroke="#1e293b" stroke-width="1">
          ${[0, 3.5, 7, 10.5, 14].map(ph => `<line x1="${padL}" y1="${mapY(ph)}" x2="${W - padR}" y2="${mapY(ph)}"/>`).join('')}
          ${[0, 10, 20, 30, 40, 50].map(v => `<line x1="${mapX(v)}" y1="${padT}" x2="${mapX(v)}" y2="${H - padB}"/>`).join('')}
        </g>
        <!-- Phenolphthalein transition band (pH 8.2 - 10.0) -->
        <rect x="${padL}" y="${mapY(10.0)}" width="${plotW}" height="${mapY(8.2) - mapY(10.0)}" fill="#ec4899" opacity="0.16"/>
        <text x="${W - padR - 4}" y="${mapY(9.2)}" text-anchor="end" fill="#f472b6" font-size="8">酚酞變色區 (pH 8.2~10)</text>
        <!-- Axes -->
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#64748b" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#64748b" stroke-width="1.5"/>
        <!-- Labels -->
        ${[0, 7, 14].map(ph => `<text x="${padL - 6}" y="${mapY(ph) + 3}" text-anchor="end" fill="#94a3b8" font-size="9" font-family="monospace">${ph}</text>`).join('')}
        ${[0, 10, 20, 30, 40, 50].map(v => `<text x="${mapX(v)}" y="${H - 10}" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">${v}mL</text>`).join('')}
        <!-- Curve Path -->
        ${history.length > 1 ? `<polyline points="${pts}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
        <!-- Current Point -->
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
        <!-- LEFT: Burette & Conical Flask Apparatus -->
        <div class="xl:col-span-5 anime-card rounded-2xl p-5 flex flex-col items-center justify-between">
          <div class="w-full flex items-center justify-between mb-2">
            <span class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">酸鹼滴定裝置 // BURETTE</span>
            <span class="text-xs font-mono-sci text-amber-300 font-bold">0.100 M NaOH</span>
          </div>

          <!-- Interactive Burette + Flask SVG -->
          <svg viewBox="0 0 220 310" class="w-56 h-72 my-1">
            <!-- Stand Rod -->
            <rect x="28" y="15" width="8" height="280" rx="3" fill="#334155"/>
            <rect x="12" y="290" width="180" height="10" rx="3" fill="#475569"/>
            <rect x="34" y="65" width="66" height="6" fill="#64748b"/>
            <!-- Burette Glass Tube -->
            <rect x="98" y="18" width="24" height="150" rx="3" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
            <!-- NaOH Liquid Level inside Burette -->
            <rect x="100" y="${20 + (146 * (100 - buretteFillPct) / 100)}" width="20" height="${146 * buretteFillPct / 100}" fill="#38bdf8" opacity="0.55"/>
            <!-- Stopcock -->
            <rect x="90" y="172" width="40" height="8" rx="3" fill="#f59e0b"/>
            <line x1="110" y1="168" x2="110" y2="192" stroke="#94a3b8" stroke-width="3"/>
            <!-- Erlenmeyer Conical Flask -->
            <path d="M98 205 L122 205 L122 222 L156 282 C158 287 154 290 148 290 L72 290 C66 290 62 287 64 282 L98 222 Z"
                  fill="rgba(15,23,42,0.75)" stroke="#cbd5e1" stroke-width="2.2"/>
            <!-- Liquid inside Flask -->
            <path d="M84 250 L136 250 L153 282 C155 286 151 288 146 288 L74 288 C69 288 65 286 67 282 Z"
                  fill="${flask.fill}" class="transition-all duration-300"/>
            <text x="110" y="274" text-anchor="middle" fill="#ffffff" font-size="10" font-family="monospace" font-weight="bold">pH ${curPH.toFixed(2)}</text>
          </svg>

          <div class="w-full text-center text-xs font-bold mb-3 ${curPH >= 8.2 && curPH <= 10.3 && indicatorAdded ? 'text-pink-300' : 'text-slate-300'}">
            錐形瓶狀態：${flask.label}
          </div>

          <!-- Controls -->
          <div class="w-full space-y-2.5">
            <button id="btn-add-ind" class="w-full py-2 rounded-xl font-bold text-xs transition-all ${
              indicatorAdded ? 'bg-pink-500/20 border border-pink-400/50 text-pink-200' : 'bg-pink-600 hover:bg-pink-500 text-white shadow-lg'
            }">
              💧 ${indicatorAdded ? '✓ 已加入酚酞指示劑 (Phenolphthalein)' : 'Step 1：先滴入 3 滴酚酞指示劑'}
            </button>
            <div class="grid grid-cols-4 gap-1.5">
              <button data-drip="5" class="py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-mono-sci font-bold text-xs">+5.0 mL</button>
              <button data-drip="1" class="py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-mono-sci font-bold text-xs">+1.0 mL</button>
              <button data-drip="0.2" class="py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-200 font-mono-sci font-bold text-xs">+0.2 mL</button>
              <button data-drip="0.1" class="py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 font-mono-sci font-bold text-xs">+0.1 mL</button>
            </div>
          </div>
        </div>

        <!-- RIGHT: Real-time pH Curve & Stoichiometry Calculator -->
        <div class="xl:col-span-7 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <button id="btn-reset-titr" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200">
              ↺ 重置錐形瓶
            </button>
            <button id="btn-verify-titr" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">
              ✓ 鎖定當量點濃度 → 進入推理
            </button>
          </div>

          <div class="anime-card rounded-2xl p-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">📈 即時 pH 滴定曲線 (pH vs. V_NaOH)</h4>
              <span class="text-xs font-mono-sci text-slate-300">已滴入：<strong class="text-sky-300">${volNaOH.toFixed(1)} mL</strong></span>
            </div>
            <div class="h-56">${renderCurveSVG()}</div>
          </div>

          <!-- Stoichiometry Live Panel -->
          <div class="anime-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
              <div class="text-[10px] text-slate-400 uppercase">未知酸體積 V_a</div>
              <div class="text-lg font-mono-sci font-bold text-white mt-0.5">25.0 mL</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
              <div class="text-[10px] text-slate-400 uppercase">消耗 NaOH 體積 V_b</div>
              <div class="text-lg font-mono-sci font-bold text-sky-300 mt-0.5">${volNaOH.toFixed(1)} mL</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-950/80 border border-amber-500/35">
              <div class="text-[10px] text-amber-300 uppercase">推算濃度 M_a = M_b·V_b/V_a</div>
              <div class="text-lg font-mono-sci font-bold text-amber-300 mt-0.5">${estMa} M</div>
            </div>
          </div>
          <div class="text-[11px] text-slate-400 px-1">
            💡 嫌疑人鹽酸濃度對照：管家賽巴斯汀 (<strong class="text-slate-200">0.050 M</strong>) ｜ 姪子浩二 (<strong class="text-slate-200">0.120 M</strong>) ｜ 律師杉田 (<strong class="text-slate-200">0.240 M</strong>)。請精準滴至微粉紅終點！
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-add-ind').addEventListener('click', () => {
      indicatorAdded = true;
      SoundFX.pipette();
      App.showToast('已滴入酚酞指示劑！現在可開始滴加 0.100 M NaOH。', 'info');
      render();
    });

    container.querySelectorAll('[data-drip]').forEach(btn => {
      btn.addEventListener('click', () => addNaOH(parseFloat(btn.getAttribute('data-drip'))));
    });

    container.querySelector('#btn-reset-titr').addEventListener('click', () => {
      SoundFX.wash();
      resetFlask();
    });

    container.querySelector('#btn-verify-titr').addEventListener('click', verifyAndProceed);
  }

  return { mount };
})();
