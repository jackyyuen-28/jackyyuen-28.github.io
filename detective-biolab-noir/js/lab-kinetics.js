/* ==========================================================================
   Lab Engine 07: Enzyme Kinetics (Michaelis-Menten & Lineweaver-Burk Plot)
   AChE Control: Vmax = 100, Km = 2.0 mM
   AChE + NOIR-OMEGA (Competitive Inhibitor): Vmax = 100, Km' = 8.0 mM
   ========================================================================== */

const LabKinetics = (() => {
  const SUBSTRATES = [1, 2, 5, 10, 20]; // [S] in mM
  const VMAX = 100;
  const KM_CTRL = 2.0;
  const KM_TOXIN = 8.0;

  let measuredCtrl = false;
  let measuredToxin = false;
  let plotMode = 'mm'; // 'mm' (Michaelis-Menten) | 'lb' (Lineweaver-Burk)
  let container = null;
  let onLabComplete = null;

  function v0(s, km) {
    return (VMAX * s) / (km + s);
  }

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    measuredCtrl = false;
    measuredToxin = false;
    plotMode = 'mm';
    render();
  }

  function renderMMPlot() {
    const W = 460, H = 240, padL = 46, padB = 30, padT = 18, padR = 20;
    const pW = W - padL - padR, pH = H - padT - padB;
    const mx = s => padL + (s / 22) * pW;
    const my = v => padT + ((110 - v) / 110) * pH;

    const makeCurve = km => {
      const pts = [];
      for (let s = 0; s <= 22; s += 0.5) {
        pts.push(`${mx(s).toFixed(1)},${my(v0(s, km)).toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-60 bg-slate-950 rounded-xl border border-slate-800">
        <!-- Vmax asymptote -->
        <line x1="${padL}" y1="${my(100)}" x2="${W - padR}" y2="${my(100)}" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.7"/>
        <text x="${W - padR - 4}" y="${my(100) - 4}" text-anchor="end" fill="#fbbf24" font-size="9" font-family="monospace">Vmax = 100 μmol/min (兩組相同!)</text>
        <!-- Half Vmax line -->
        <line x1="${padL}" y1="${my(50)}" x2="${W - padR}" y2="${my(50)}" stroke="#475569" stroke-width="1" stroke-dasharray="3 3"/>
        <text x="${padL + 4}" y="${my(50) - 4}" fill="#94a3b8" font-size="8" font-family="monospace">½ Vmax (50)</text>
        <!-- Axes -->
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#64748b" stroke-width="1.5"/>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#64748b" stroke-width="1.5"/>
        ${[0, 50, 100].map(v => `<text x="${padL - 6}" y="${my(v) + 3}" text-anchor="end" fill="#94a3b8" font-size="9" font-family="monospace">${v}</text>`).join('')}
        ${[0, 5, 10, 15, 20].map(s => `<text x="${mx(s)}" y="${H - 12}" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">${s}mM</text>`).join('')}

        <!-- Control Curve -->
        ${measuredCtrl ? `
          <polyline points="${makeCurve(KM_CTRL)}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>
          ${SUBSTRATES.map(s => `<circle cx="${mx(s)}" cy="${my(v0(s, KM_CTRL))}" r="3.8" fill="#38bdf8"/>`).join('')}
          <line x1="${mx(KM_CTRL)}" y1="${my(50)}" x2="${mx(KM_CTRL)}" y2="${H - padB}" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 2"/>
          <text x="${mx(KM_CTRL) + 4}" y="${H - padB - 6}" fill="#38bdf8" font-size="9" font-family="monospace">Km=2.0</text>
        ` : ''}

        <!-- Toxin Curve -->
        ${measuredToxin ? `
          <polyline points="${makeCurve(KM_TOXIN)}" fill="none" stroke="#f43f5e" stroke-width="2.6"/>
          ${SUBSTRATES.map(s => `<circle cx="${mx(s)}" cy="${my(v0(s, KM_TOXIN))}" r="3.8" fill="#f43f5e"/>`).join('')}
          <line x1="${mx(KM_TOXIN)}" y1="${my(50)}" x2="${mx(KM_TOXIN)}" y2="${H - padB}" stroke="#f43f5e" stroke-width="1.2" stroke-dasharray="3 2"/>
          <text x="${mx(KM_TOXIN) + 4}" y="${H - padB - 6}" fill="#f43f5e" font-size="9" font-family="monospace">Km'=8.0</text>
        ` : ''}
      </svg>
    `;
  }

  function renderLBPlot() {
    // Lineweaver-Burk: 1/v0 = (Km/Vmax)*(1/[S]) + 1/Vmax
    const W = 460, H = 240, padL = 46, padB = 30, padT = 18, padR = 20;
    const pW = W - padL - padR, pH = H - padT - padB;
    // x range: -0.6 to 1.1 (1/[S] in mM^-1); y range: 0 to 0.10 (1/v0)
    const mx = x => padL + ((x + 0.6) / 1.7) * pW;
    const my = y => padT + ((0.10 - y) / 0.10) * pH;

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-60 bg-slate-950 rounded-xl border border-slate-800">
        <!-- Y Axis (x=0) & X Axis (y=0) -->
        <line x1="${mx(0)}" y1="${padT}" x2="${mx(0)}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1.6"/>
        <line x1="${padL}" y1="${my(0)}" x2="${W - padR}" y2="${my(0)}" stroke="#94a3b8" stroke-width="1.6"/>
        <text x="${mx(0) + 6}" y="${padT + 10}" fill="#94a3b8" font-size="9" font-family="monospace">1/v₀</text>
        <text x="${W - padR - 4}" y="${my(0) - 6}" text-anchor="end" fill="#94a3b8" font-size="9" font-family="monospace">1/[S]</text>

        <!-- Control Line: y = 0.02x + 0.01 -->
        ${measuredCtrl ? `
          <line x1="${mx(-0.5)}" y1="${my(0)}" x2="${mx(1.0)}" y2="${my(0.03)}" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="${mx(0.95)}" y="${my(0.034)}" text-anchor="end" fill="#38bdf8" font-size="9" font-weight="bold">對照組 (斜率 Km/Vmax)</text>
        ` : ''}

        <!-- Toxin Line: y = 0.08x + 0.01 -->
        ${measuredToxin ? `
          <line x1="${mx(-0.125)}" y1="${my(0)}" x2="${mx(1.0)}" y2="${my(0.09)}" stroke="#f43f5e" stroke-width="2.5"/>
          <text x="${mx(0.95)}" y="${my(0.093)}" text-anchor="end" fill="#f43f5e" font-size="9" font-weight="bold">+NOIR-OMEGA (斜率變陡!)</text>
        ` : ''}

        <!-- Y-Axis Intersection Highlight -->
        ${measuredCtrl && measuredToxin ? `
          <circle cx="${mx(0)}" cy="${my(0.01)}" r="5.5" fill="#fbbf24" stroke="#ffffff" stroke-width="1.5"/>
          <text x="${mx(0) - 8}" y="${my(0.01) - 8}" text-anchor="end" fill="#fbbf24" font-size="9" font-weight="bold">交於 Y 軸：1/Vmax 相同!</text>
        ` : ''}
      </svg>
    `;
  }

  function verifyAndProceed() {
    if (!measuredCtrl || !measuredToxin) {
      SoundFX.error();
      App.showToast('請同時完成「正常對照組」與「加入 NOIR-OMEGA 毒物組」的酵素動力學掃描！', 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast('動力學參數確認：Vmax 不變 (100)、Km 升高 (2.0→8.0 mM)！進入最終對決！', 'success');
    if (onLabComplete) onLabComplete();
  }

  function render() {
    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <!-- LEFT: Kinetic Assay Controls & Data Table -->
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4 space-y-2.5">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STEP 1 // 酵素動力學分光光度掃描</h3>
            <p class="text-[11px] text-slate-400 leading-relaxed">
              於 5 組不同受質濃度 <span class="font-mono-sci text-sky-300">[S] = 1, 2, 5, 10, 20 mM</span> 下，分別量測乙醯膽鹼酯酶 (AChE) 的初反應速率 <span class="font-mono-sci">v₀</span>：
            </p>
            <button id="btn-scan-ctrl" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
              measuredCtrl ? 'bg-sky-500/20 border border-sky-400 text-sky-200' : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg'
            }">
              ${measuredCtrl ? '✓ 正常對照組掃描完成 (Km = 2.0 mM)' : '▶ 掃描 1：正常 AChE 對照組'}
            </button>
            <button id="btn-scan-toxin" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
              measuredToxin ? 'bg-rose-500/20 border border-rose-400 text-rose-200' : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg'
            }">
              ${measuredToxin ? '✓ +NOIR-OMEGA 組掃描完成 (Km\' = 8.0 mM)' : '▶ 掃描 2：加入 NOIR-OMEGA 毒劑組'}
            </button>
          </div>

          <!-- Kinetic Data Table -->
          <div class="anime-card rounded-2xl p-4">
            <h4 class="text-xs font-bold text-slate-300 mb-2">📋 初速率量測數據 v₀ (μmol/min)</h4>
            <table class="w-full text-[11px] font-mono-sci text-left">
              <thead>
                <tr class="text-slate-400 border-b border-slate-800">
                  <th class="py-1">[S] mM</th>
                  <th class="py-1 text-sky-400">對照組 v₀</th>
                  <th class="py-1 text-rose-400">+毒劑組 v₀</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                ${SUBSTRATES.map(s => `
                  <tr>
                    <td class="py-1.5 text-slate-200">${s.toFixed(1)}</td>
                    <td class="py-1.5 text-sky-300">${measuredCtrl ? v0(s, KM_CTRL).toFixed(1) : '---'}</td>
                    <td class="py-1.5 text-rose-300">${measuredToxin ? v0(s, KM_TOXIN).toFixed(1) : '---'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- RIGHT: Michaelis-Menten / Lineweaver-Burk Interactive Plot -->
        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex gap-1.5">
              <button data-plot="mm" class="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                plotMode === 'mm' ? 'bg-sky-500 text-slate-950 border-sky-300' : 'bg-slate-800 text-slate-300 border-slate-700'
              }">
                📈 米氏曲線 (v₀ vs [S])
              </button>
              <button data-plot="lb" class="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                plotMode === 'lb' ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-slate-800 text-slate-300 border-slate-700'
              }">
                📐 Lineweaver-Burk 雙倒數圖
              </button>
            </div>
            <button id="btn-kin-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-bold text-xs shadow-lg">
              ✓ 確認抑制類型 → 啟動終極解毒推理！
            </button>
          </div>

          <div class="anime-card rounded-2xl p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">
                ${plotMode === 'mm' ? 'MICHAELIS-MENTEN KINETIC CURVE' : 'LINEWEAVER-BURK DOUBLE-RECIPROCAL PLOT (1/v₀ vs 1/[S])'}
              </h4>
              <span class="text-[11px] font-mono-sci text-amber-300">v₀ = Vmax·[S] / (Km + [S])</span>
            </div>
            ${plotMode === 'mm' ? renderMMPlot() : renderLBPlot()}

            <!-- Parameter Readout Cards -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-1">
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div class="text-[10px] text-slate-400">對照組 Vmax</div>
                <div class="text-sm font-mono-sci font-bold text-sky-300">${measuredCtrl ? '100 μmol/min' : '---'}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div class="text-[10px] text-slate-400">對照組 Km</div>
                <div class="text-sm font-mono-sci font-bold text-sky-300">${measuredCtrl ? '2.0 mM' : '---'}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-rose-500/30">
                <div class="text-[10px] text-rose-300">+毒劑 Vmax</div>
                <div class="text-sm font-mono-sci font-bold text-amber-300">${measuredToxin ? '100 (不變!)' : '---'}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-rose-500/30">
                <div class="text-[10px] text-rose-300">+毒劑表觀 Km'</div>
                <div class="text-sm font-mono-sci font-bold text-rose-400">${measuredToxin ? '8.0 mM (4倍!)' : '---'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-scan-ctrl').addEventListener('click', () => {
      measuredCtrl = true;
      SoundFX.clueFound();
      App.showToast('正常 AChE 對照組動力學掃描完成！', 'info');
      render();
    });
    container.querySelector('#btn-scan-toxin').addEventListener('click', () => {
      measuredToxin = true;
      SoundFX.clueFound();
      App.showToast('加入 NOIR-OMEGA 毒劑組掃描完成！快切換「雙倒數圖」觀察交點！', 'success');
      render();
    });
    container.querySelectorAll('[data-plot]').forEach(btn => {
      btn.addEventListener('click', () => {
        plotMode = btn.getAttribute('data-plot');
        SoundFX.click();
        render();
      });
    });
    container.querySelector('#btn-kin-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount };
})();
