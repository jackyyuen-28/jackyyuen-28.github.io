/* ==========================================================================
   Phase 3: Anime Deduction Showdown Engine (Bilingual)
   ========================================================================== */

const DeductionEngine = (() => {
  let currentCase = null;
  let stepIdx = 0;
  let mistakes = 0;
  let lastFeedback = null;
  let solved = false;
  let container = null;
  let onCaseCleared = null;

  function mount(caseData, containerEl, callbacks) {
    currentCase = caseData;
    container = containerEl;
    stepIdx = 0;
    mistakes = 0;
    lastFeedback = null;
    solved = false;
    onCaseCleared = callbacks.onCaseCleared;
    App.triggerCutIn(I18n.t('真相永遠只有一個！', 'There Is Only One Truth!'), `${caseData.code} // TRUTH DEDUCTION`);
    render();
  }

  function rerender() {
    if (currentCase && container) render();
  }

  function handleAnswer(option) {
    if (option.correct) {
      SoundFX.clueFound();
      lastFeedback = { ok: true, zh: option.feedback, en: option.feedbackEn };
      if (stepIdx < currentCase.deduction.steps.length - 1) {
        stepIdx++;
        render();
      } else {
        solved = true;
        SoundFX.victory();
        if (onCaseCleared) {
          const rank = mistakes === 0 ? 'S' : mistakes === 1 ? 'A' : 'B';
          onCaseCleared(currentCase.id, rank);
        }
        render();
        if (currentCase.deduction.epilogue) {
          App.showDialogue(currentCase.deduction.epilogue);
        }
      }
    } else {
      mistakes++;
      SoundFX.error();
      App.damageShield();
      lastFeedback = { ok: false, zh: option.feedback, en: option.feedbackEn };
      render();
    }
  }

  function render() {
    if (solved) {
      const rank = mistakes === 0 ? 'S' : mistakes === 1 ? 'A' : 'B';
      const rankColor = rank === 'S' ? 'text-amber-300 border-amber-400 bg-amber-500/20' : rank === 'A' ? 'text-sky-300 border-sky-400 bg-sky-500/20' : 'text-emerald-300 border-emerald-400 bg-emerald-500/20';
      const nextCaseIdx = CASES.findIndex(c => c.id === currentCase.id) + 1;
      const nextCase = CASES[nextCaseIdx] || null;

      container.innerHTML = `
        <div class="max-w-4xl mx-auto anime-card anime-card-glow rounded-3xl p-6 sm:p-8 animate-fade-up">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-6">
            <div>
              <div class="text-xs font-mono-sci tracking-[0.25em] text-emerald-400 uppercase mb-1">CASE CLOSED // ${I18n.t('案件偵破', 'SOLVED')}</div>
              <h2 class="text-3xl font-serif-jp font-black text-white">${currentCase.code}：${I18n.t(currentCase.title, currentCase.titleEn)}</h2>
              <p class="text-sm text-slate-400 mt-1">${I18n.t(currentCase.subtitle, currentCase.subtitleEn)}</p>
            </div>
            <div class="flex flex-col items-center px-6 py-3 rounded-2xl border-2 ${rankColor}">
              <span class="text-[10px] font-mono-sci tracking-widest uppercase">DETECTIVE RANK</span>
              <span class="text-5xl font-tech font-black leading-none mt-1">${rank}</span>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-slate-950/80 border border-sky-500/35 mb-6">
            <div class="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider mb-2">
              <span>🧪 ${I18n.t('本案法醫科學原理總結', 'Forensic Science Debriefing')}</span>
            </div>
            <p class="text-sm text-slate-200 leading-relaxed">${I18n.block(currentCase.deduction.scienceSummary, currentCase.deduction.scienceSummaryEn)}</p>
            <div class="flex flex-wrap gap-2 mt-3">
              ${currentCase.scienceTags.map(t => `<span class="text-[11px] px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 font-mono-sci">${t}</span>`).join('')}
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <button id="btn-back-hub" class="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-sm">
              ← ${I18n.t('返回偵探事務所總部', 'Return to HQ')}
            </button>
            ${nextCase ? `
              <button id="btn-next-case" class="px-7 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-sm shadow-lg shadow-sky-500/30">
                ${I18n.t('下一關', 'Next Case')}：${nextCase.code} ${I18n.t(nextCase.title, nextCase.titleEn)} →
              </button>
            ` : `
              <div class="px-5 py-3 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 font-bold text-sm">
                🏆 ${I18n.t(`恭喜制霸全部 ${CASES.length} 宗黑鴉組織大案！`, `All ${CASES.length} NOIR Syndicate Cases Cleared!`)}
              </div>
            `}
          </div>
        </div>
      `;

      container.querySelector('#btn-back-hub').addEventListener('click', () => App.openHub());
      const nextBtn = container.querySelector('#btn-next-case');
      if (nextBtn && nextCase) nextBtn.addEventListener('click', () => App.startCase(nextCase.id));
      return;
    }

    const step = currentCase.deduction.steps[stepIdx];
    const total = currentCase.deduction.steps.length;

    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-5 animate-fade-up">
        <div class="anime-card rounded-3xl p-6 relative overflow-hidden border-sky-500/40">
          <div class="absolute inset-0 speed-lines opacity-30 pointer-events-none"></div>
          <div class="relative z-10 flex flex-col sm:flex-row items-center gap-5">
            <div class="w-24 h-24 rounded-2xl portrait-frame shrink-0">
              <img src="assets/soma.jpg" alt="Shirohane Soma" class="w-full h-full object-cover"/>
            </div>
            <div class="flex-1 text-center sm:text-left">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[11px] font-mono-sci font-bold mb-2">
                TRUTH SHOWDOWN // ${I18n.t('推理階段', 'STEP')} ${stepIdx + 1} / ${total}
              </div>
              <h2 class="text-lg sm:text-xl font-serif-jp font-black text-white leading-snug">
                ${I18n.block(currentCase.deduction.intro, currentCase.deduction.introEn, 'text-xs font-sans text-sky-300 mt-1 block font-normal')}
              </h2>
            </div>
          </div>
        </div>

        ${lastFeedback ? `
          <div class="p-4 rounded-2xl border animate-fade-up ${
            lastFeedback.ok
              ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-950/70 border-rose-400/50 text-rose-200'
          } text-sm font-medium flex items-start gap-3">
            <span class="text-lg">${lastFeedback.ok ? '✨' : '⚠️'}</span>
            <span>${I18n.block(lastFeedback.zh, lastFeedback.en)}</span>
          </div>
        ` : ''}

        <div class="anime-card rounded-3xl p-6 sm:p-7">
          <h3 class="text-base sm:text-lg font-bold text-sky-300 mb-5 leading-relaxed">${I18n.block(step.question, step.questionEn, 'text-xs sm:text-sm text-slate-300 mt-1 block font-normal')}</h3>
          <div class="space-y-3">
            ${step.options.map((opt, idx) => `
              <button data-opt="${idx}" class="w-full text-left p-4 rounded-2xl bg-slate-900/90 hover:bg-sky-950/70 border-2 border-slate-700 hover:border-sky-400 transition-all flex items-center gap-4 group active:scale-[0.99]">
                <span class="w-9 h-9 rounded-xl bg-slate-800 group-hover:bg-sky-500 group-hover:text-slate-950 text-sky-400 font-tech font-bold text-base flex items-center justify-center shrink-0 transition-colors">
                  ${String.fromCharCode(65 + idx)}
                </span>
                <span class="text-sm sm:text-base font-medium text-slate-100 group-hover:text-white">${I18n.block(opt.text, opt.textEn, 'text-xs text-slate-400 mt-0.5 block font-normal')}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-opt'), 10);
        handleAnswer(step.options[idx]);
      });
    });
  }

  return { mount, rerender };
})();
