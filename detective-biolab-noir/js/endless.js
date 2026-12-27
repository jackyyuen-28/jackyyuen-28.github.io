/* ==========================================================================
   Endless Randomized Forensic Mode (無限隨機緊急案件 — High Replayability)
   Procedurally generates randomized Blood Typing, Titration, TLC, & Polarimetry
   ========================================================================== */

const EndlessEngine = (() => {
  let streak = 0;
  let bestStreak = 0;
  let currentChallenge = null;
  let container = null;

  try {
    bestStreak = parseInt(localStorage.getItem('noir_endless_best') || '0', 10) || 0;
  } catch (e) {}

  function saveBest() {
    if (streak > bestStreak) {
      bestStreak = streak;
      try { localStorage.setItem('noir_endless_best', String(bestStreak)); } catch (e) {}
    }
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function generateChallenge() {
    const types = ['blood', 'titration', 'tlc', 'polarimetry'];
    const kind = pick(types);

    if (kind === 'blood') {
      const allTypes = [
        { type: 'A⁺', a: true, b: false, d: true },
        { type: 'A⁻', a: true, b: false, d: false },
        { type: 'B⁺', a: false, b: true, d: true },
        { type: 'B⁻', a: false, b: true, d: false },
        { type: 'AB⁺', a: true, b: true, d: true },
        { type: 'O⁺', a: false, b: false, d: true },
        { type: 'O⁻', a: false, b: false, d: false }
      ];
      const chosen = shuffle(allTypes).slice(0, 3);
      const culpritIdx = Math.floor(Math.random() * 3);
      const target = chosen[culpritIdx];
      const names = ['嫌疑人 Alpha', '嫌疑人 Beta', '嫌疑人 Gamma'];
      return {
        kind: 'blood',
        title: '隨機血型凝集緊急案', titleEn: 'Random Blood Typing Alert',
        target,
        suspects: chosen.map((t, i) => ({ id: i, name: names[i], label: `${names[i]} (${t.type})`, correct: i === culpritIdx }))
      };
    }

    if (kind === 'titration') {
      const mList = shuffle([0.080, 0.100, 0.120, 0.140, 0.160]).slice(0, 3);
      const culpritIdx = Math.floor(Math.random() * 3);
      const trueMa = mList[culpritIdx];
      const trueVeq = Math.round((trueMa * 25.0 / 0.100) * 10) / 10;
      const names = ['樣品瓶 #1', '樣品瓶 #2', '樣品瓶 #3'];
      return {
        kind: 'titration',
        title: '隨機強酸滴定緊急案', titleEn: 'Random Titration Alert',
        trueMa, trueVeq, volNaOH: 0.0,
        suspects: mList.map((m, i) => ({ id: i, name: names[i], label: `${names[i]} (${m.toFixed(3)} M HCl)`, correct: i === culpritIdx }))
      };
    }

    if (kind === 'tlc') {
      const rfs = shuffle([0.24, 0.38, 0.56, 0.72, 0.84]).slice(0, 3);
      const culpritIdx = Math.floor(Math.random() * 3);
      const targetRf = rfs[culpritIdx];
      const names = ['可疑試管 A', '可疑試管 B', '可疑試管 C'];
      return {
        kind: 'tlc',
        title: '隨機 TLC 毒物比移值緊急案', titleEn: 'Random TLC Rf Alert',
        targetRf, developed: false,
        suspects: rfs.map((r, i) => ({ id: i, name: names[i], label: `${names[i]} (d = ${(r * 10).toFixed(1)} cm / 10.0 cm)`, rf: r, correct: i === culpritIdx }))
      };
    }

    // polarimetry
    const angles = shuffle([-45, -30, 0, 30, 45]).slice(0, 3);
    const culpritIdx = Math.floor(Math.random() * 3);
    const trueAngle = angles[culpritIdx];
    const fmt = a => a === 0 ? '0° (消旋體 Racemic)' : (a > 0 ? `+${a}° (右旋 R)` : `${a}° (左旋 S)`);
    return {
      kind: 'polarimetry',
      title: '隨機手性旋光緊急案', titleEn: 'Random Polarimetry Alert',
      trueAngle, dial: 0,
      suspects: angles.map((a, i) => ({ id: i, name: `膠囊批次 #${i + 1}`, label: `批次 #${i + 1}：[α] = ${fmt(a)}`, correct: i === culpritIdx }))
    };
  }

  function mount(containerEl) {
    container = containerEl;
    streak = 0;
    currentChallenge = generateChallenge();
    render();
  }

  function rerender() {
    if (container && currentChallenge) render();
  }

  function handleGuess(idx) {
    const s = currentChallenge.suspects[idx];
    if (s && s.correct) {
      streak++;
      saveBest();
      SoundFX.victory();
      App.showToast(I18n.t(`🔥 正確破案！連勝紀錄：${streak} 場！載入下一宗隨機案件…`, `🔥 Correct! Streak: ${streak}! Loading next case…`), 'success');
      currentChallenge = generateChallenge();
      render();
    } else {
      SoundFX.error();
      App.showToast(I18n.t(`❌ 判斷錯誤！連勝歸零（最高紀錄：${bestStreak}），請重新挑戰！`, `❌ Incorrect! Streak reset (Best: ${bestStreak})!`), 'error');
      streak = 0;
      currentChallenge = generateChallenge();
      render();
    }
  }

  function calcPH(ma, vb) {
    const diff = ma * 25.0 - 0.100 * vb;
    if (Math.abs(diff) < 1e-6) return 7.0;
    if (diff > 0) return Math.max(0.5, -Math.log10(diff / (25 + vb)));
    return Math.min(13.5, 14 + Math.log10((-diff) / (25 + vb)));
  }

  function renderApparatus() {
    const c = currentChallenge;
    if (c.kind === 'blood') {
      const well = (label, clump) => `
        <div class="flex flex-col items-center p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <span class="text-xs font-bold text-sky-300 mb-2">${label}</span>
          <div class="w-20 h-20 rounded-full flex items-center justify-center ${clump ? 'bg-rose-950 border-2 border-rose-400' : 'bg-red-700 border-2 border-red-400'}">
            ${clump ? '<span class="text-xs font-bold text-rose-200">●● 凝集 (+)</span>' : '<span class="text-xs font-bold text-red-100">均勻 (−)</span>'}
          </div>
        </div>
      `;
      return `
        <div class="space-y-3">
          <p class="text-xs text-slate-300">${I18n.t('現場採集到的未知血跡在三種血清下的凝集結果如下，請問吻合哪位嫌疑人？', 'Observed hemagglutination of the unknown scene blood. Which suspect matches?')}</p>
          <div class="grid grid-cols-3 gap-3">${well('Anti-A', c.target.a)}${well('Anti-B', c.target.b)}${well('Anti-D (Rh)', c.target.d)}</div>
        </div>
      `;
    }

    if (c.kind === 'titration') {
      const ph = calcPH(c.trueMa, c.volNaOH);
      const isPink = ph >= 8.2 && ph <= 10.5;
      const isOver = ph > 10.5;
      return `
        <div class="space-y-3">
          <p class="text-xs text-slate-300">${I18n.t('以 0.100 M NaOH 滴定 25.0 mL 未知強酸，測出微粉紅終點體積 V_b 後由 M_a = 0.100×V_b/25.0 選出正確樣品瓶！', 'Titrate 25.0 mL unknown HCl with 0.100 M NaOH to faint pink, then pick the matching molarity!')}</p>
          <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div class="font-mono-sci text-sm">
              V_NaOH: <strong class="text-sky-300">${c.volNaOH.toFixed(1)} mL</strong> ｜ pH: <strong class="${isPink ? 'text-pink-300' : isOver ? 'text-rose-400' : 'text-slate-200'}">${ph.toFixed(2)}</strong>
              <span class="ml-2 px-2 py-0.5 rounded text-xs ${isPink ? 'bg-pink-500/30 text-pink-200' : isOver ? 'bg-rose-600/40 text-rose-200' : 'bg-slate-800 text-slate-300'}">
                ${isPink ? I18n.t('微粉紅終點！', 'Faint Pink!') : isOver ? I18n.t('過滴桃紅', 'Over-titrated') : I18n.t('無色酸性', 'Clear Acidic')}
              </span>
            </div>
            <div class="flex gap-1.5">
              <button data-et-drip="5" class="px-2.5 py-1.5 rounded bg-sky-500/20 border border-sky-400/40 text-xs font-mono-sci text-sky-200">+5 mL</button>
              <button data-et-drip="1" class="px-2.5 py-1.5 rounded bg-sky-500/20 border border-sky-400/40 text-xs font-mono-sci text-sky-200">+1 mL</button>
              <button data-et-drip="0.5" class="px-2.5 py-1.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono-sci text-emerald-200">+0.5</button>
              <button data-et-drip="-1" class="px-2.5 py-1.5 rounded bg-amber-500/20 border border-amber-400/40 text-xs font-mono-sci text-amber-200">-1</button>
            </div>
          </div>
        </div>
      `;
    }

    if (c.kind === 'tlc') {
      return `
        <div class="space-y-3">
          <p class="text-xs text-slate-300">${I18n.t('點擊展開 TLC 板並觀察 UV 254nm 未知毒物暗斑的 Rf 值 (展開前沿 10.0 cm)，找出吻合試管！', 'Develop the TLC plate under UV 254nm (10.0 cm front) and match the suspect vial!')}</p>
          <div class="flex items-center gap-4">
            <button id="et-tlc-run" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs">⚡ ${I18n.t('展開並開啟 UV 254nm', 'Develop + UV 254nm')}</button>
            ${c.developed ? `<span class="font-mono-sci text-sm text-emerald-300 font-bold">Unknown Spot: d = ${(c.targetRf * 10).toFixed(1)} cm → Rf = ${c.targetRf.toFixed(2)}</span>` : '<span class="text-xs text-slate-500">Waiting...</span>'}
          </div>
        </div>
      `;
    }

    // polarimetry
    const diff = c.dial - c.trueAngle;
    const matched = Math.abs(diff) <= 3;
    const leftLum = Math.max(12, Math.min(92, Math.round(52 + diff * 0.9)));
    const rightLum = Math.max(12, Math.min(92, Math.round(52 - diff * 0.9)));
    return `
      <div class="space-y-3">
        <p class="text-xs text-slate-300">${I18n.t('轉動檢偏鏡旋鈕使左右半圓亮度完全一致，測出未知膠囊的旋光角 α！', 'Rotate the analyzer until both halves match brightness, then identify the batch!')}</p>
        <div class="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-slate-950 border border-slate-800">
          <svg viewBox="0 0 120 120" class="w-28 h-28 shrink-0">
            <circle cx="60" cy="60" r="56" fill="#090d16" stroke="${matched ? '#34d399' : '#475569'}" stroke-width="4"/>
            <path d="M 60 8 A 52 52 0 0 0 60 112 Z" fill="hsl(45, 92%, ${leftLum}%)" />
            <path d="M 60 8 A 52 52 0 0 1 60 112 Z" fill="hsl(45, 92%, ${rightLum}%)" />
          </svg>
          <div class="flex-1 w-full space-y-2">
            <div class="flex justify-between text-xs font-mono-sci"><span>-60°</span><strong class="text-sky-300 text-sm">α = ${c.dial > 0 ? '+' : ''}${c.dial}° ${matched ? '✨ MATCH' : ''}</strong><span>+60°</span></div>
            <input id="et-pol-slider" type="range" min="-60" max="60" step="1" value="${c.dial}" class="w-full accent-sky-400"/>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const c = currentChallenge;
    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-5 animate-fade-up">
        <div class="anime-card anime-card-glow rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-[10px] font-mono-sci tracking-[0.25em] text-amber-400 uppercase">ENDLESS FORENSIC LAB // PROCEDURAL CHALLENGE</div>
            <h2 class="text-2xl font-serif-jp font-black text-white">🎲 ${I18n.t(c.title, c.titleEn)}</h2>
          </div>
          <div class="flex items-center gap-3">
            <div class="px-4 py-2 rounded-xl bg-slate-950 border border-emerald-500/40 text-center">
              <div class="text-[10px] text-slate-400">${I18n.t('目前連勝', 'STREAK')}</div>
              <div class="text-xl font-mono-sci font-black text-emerald-400">${streak}</div>
            </div>
            <div class="px-4 py-2 rounded-xl bg-slate-950 border border-amber-500/40 text-center">
              <div class="text-[10px] text-slate-400">${I18n.t('最高紀錄', 'BEST')}</div>
              <div class="text-xl font-mono-sci font-black text-amber-300">${bestStreak}</div>
            </div>
          </div>
        </div>

        <div class="anime-card rounded-3xl p-6">${renderApparatus()}</div>

        <div class="anime-card rounded-3xl p-6 space-y-3">
          <h3 class="text-sm font-bold text-sky-300">🔍 ${I18n.t('根據上方實測數據，指認吻合的真兇樣本：', 'Select the matching culprit sample:')}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            ${c.suspects.map((s, idx) => `
              <button data-et-guess="${idx}" class="p-4 rounded-2xl bg-slate-900 hover:bg-sky-950/70 border-2 border-slate-700 hover:border-sky-400 text-sm font-bold text-white transition-all active:scale-95">
                ${s.label}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-et-drip]').forEach(btn => btn.addEventListener('click', () => {
      c.volNaOH = Math.max(0, Math.min(50, Math.round((c.volNaOH + parseFloat(btn.getAttribute('data-et-drip'))) * 10) / 10));
      SoundFX.pipette();
      render();
    }));
    const tlcBtn = container.querySelector('#et-tlc-run');
    if (tlcBtn) tlcBtn.addEventListener('click', () => { c.developed = true; SoundFX.clueFound(); render(); });
    const polSlider = container.querySelector('#et-pol-slider');
    if (polSlider) polSlider.addEventListener('input', e => { c.dial = parseInt(e.target.value, 10); render(); });
    container.querySelectorAll('[data-et-guess]').forEach(btn => btn.addEventListener('click', () => handleGuess(parseInt(btn.getAttribute('data-et-guess'), 10))));
  }

  return { mount, rerender };
})();
