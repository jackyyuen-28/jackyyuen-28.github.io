/* ==========================================================================
   Phase 3: Anime Deduction Showdown
   - Stage 0: Ace-Attorney / Conan Cross-Examination ("⚡ 異議！出示證物")
   - Dynamic Anime Suspect Silhouette (Confident -> Sweating -> Broken)
   - Stages 1-3: Shuffled Scientific Reasoning Chain + Expert S+ Rank
   ========================================================================== */

const DeductionEngine = (() => {
  // Decisive cross-examination testimonies & evidence match per case
  const CROSS_EXAM = {
    case1: {
      suspect: '甜點師 貝蒂', suspectEn: 'Patissier Betty',
      lie: '「我的香草蛋糕全程天然無毒！只是最後淋糖霜時我獨自在後台完成，沒人能證明糖霜有問題！」',
      lieEn: '"My vanilla cake is 100% toxin-free! I poured the glaze alone backstage—you have zero proof the glaze was tainted!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 Sandwich ELISA 實驗報告', labTitleEn: '🧪 Sandwich ELISA Lab Report',
      labDesc: '僅「貝蒂香草糖霜」與陽性對照組顯色 (OD₄₅₀ = 1.96)，蛋糕麵團與亞倫蘋果派皆陰性。',
      labDescEn: 'Only Betty’s Vanilla Glaze & Pos Ctrl turned blue/yellow (OD₄₅₀ = 1.96); cake dough & Alan’s pie are negative.'
    },
    case2: {
      suspect: '黑田 研究員', suspectEn: 'Dr. Kuroda',
      lie: '「案發時我在地下停車場講電話，實驗袍袖口破掉只是勾到車門，我根本沒進過反鎖的實驗室！」',
      lieEn: '"I was on a call in the garage! My lab coat tore on a car door—I never stepped inside that locked lab!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 PCR & DNA 電泳鑑定報告', labTitleEn: '🧪 PCR & DNA Gel Report',
      labDesc: '反鎖實驗室桌角碎布上的微量血跡 (850 / 520 / 280 bp) 與黑田研究員 DNA 100% 吻合！',
      labDescEn: 'Trace blood on the lab-bench coat scrap (850/520/280 bp) matches Dr. Kuroda’s DNA 100%!'
    },
    case3: {
      suspect: '銀髮紳士（苦艾）', suspectEn: 'Silver-Haired Guest (Absinthe)',
      lie: '「我的銀色隨身瓶裝的只是薄荷漱口精！這場宴會這麼多人，你憑什麼指認我下毒？」',
      lieEn: '"My silver flask only holds mint mouthwash! Prove it has anything to do with the poisoned wine!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 TLC 層析與 UV-Vis 毒理報告', labTitleEn: '🧪 TLC & UV-Vis Report',
      labDesc: 'Vial C 銀色隨身瓶與毒酒萃取液、NOIR-V 標準品同為 Rf = 0.74 且 λmax = 285 nm！',
      labDescEn: 'Vial C matches the Wine Extract and NOIR-V Standard identically at Rf = 0.74 and λmax = 285 nm!'
    },
    case4: {
      suspect: '搬運工 龍二', suspectEn: 'Ryu (Driver)',
      lie: '「木箱上的血絕對不是我的！我明明是 O 型血，別想把破壞黑鴉貨櫃的罪名賴給我！」',
      lieEn: '"The blood on that crate isn’t mine! I’m Type O—stop blaming me for sabotaging the cargo!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 ABO / Rh 血型凝集報告', labTitleEn: '🧪 ABO / Rh Typing Report',
      labDesc: 'Anti-A、Anti-B、Anti-D 三孔全凝集！現場血跡與龍二本人真實血型皆為 AB⁺！',
      labDescEn: 'All three wells (Anti-A, Anti-B, Anti-D) agglutinated—both Scene Blood and Ryu are AB⁺!'
    },
    case5: {
      suspect: '姪子 浩二', suspectEn: 'Dr. Koji',
      lie: '「我雖然知道保險箱密碼，但豪宅裡那麼多瓶鹽酸，你根本證明不了地上那攤是我的 0.120 M 鹽酸！」',
      lieEn: '"I knew the safe code, sure—but you can’t prove that acid puddle matches my 0.120 M HCl bottle!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 酸鹼中和滴定定量報告', labTitleEn: '🧪 Titration Stoichiometry Report',
      labDesc: '25.0 mL 殘酸耗用 30.0 mL 之 0.100 M NaOH 達當量點，精算出濃度恰為 0.120 M！',
      labDescEn: '25.0 mL acid required 30.0 mL of 0.100 M NaOH at equivalence—exact concentration 0.120 M!'
    },
    case6: {
      suspect: '隨行醫師 桐生', suspectEn: 'Dr. Kiryu',
      lie: '「包廂裡只有薰衣草香氛，我醫療箱裡也只有氯仿 (MW 119)，怎麼可能有什麼神秘毒氣？」',
      lieEn: '"Only lavender mist was in that cabin, and my kit only holds chloroform (MW 119)!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 GC-MS 氣相層析質譜報告', labTitleEn: '🧪 GC-MS Spectral Report',
      labDesc: 'tR = 9.2 min 未知波峰測得 M⁺ = 152、基峰 m/z = 120，99.8% 吻合 NOIR-GAS 152！',
      labDescEn: 'Peak at tR = 9.2 min yields M⁺ = 152 & Base Peak 120—99.8% match with NOIR-GAS 152!'
    },
    case7: {
      suspect: '苦艾 (Absinthe)', suspectEn: 'Absinthe',
      lie: '「NOIR-OMEGA 已經徹底破壞了酵素結構！就算你提高受質或競爭活化劑濃度也救不回 Vmax！」',
      lieEn: '"NOIR-OMEGA destroyed AChE’s structure! Raising activator concentration can never restore Vmax!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 米氏動力學與雙倒數圖報告', labTitleEn: '🧪 Enzyme Kinetics Report',
      labDesc: '雙倒數圖兩線交於 Y 軸：Vmax 維持 100 μmol/min 不變、僅 Km 升至 8.0 mM（純競爭性抑制）！',
      labDescEn: 'Lineweaver-Burk lines intersect on Y-axis: Vmax unchanged (100), Km rose to 8.0 mM (Competitive)!'
    },
    case8: {
      suspect: '森田 研究員', suspectEn: 'Morita',
      lie: '「快篩 ELISA 只是被 68 kDa 白蛋白干擾誤判罷了！我經手的 Batch #B 裡根本沒有 42 kDa 毒蛋白！」',
      lieEn: '"ELISA only cross-reacted with 68 kDa albumin! My Batch #B contains zero 42 kDa toxin!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 Western Blot (ECL) 印跡報告', labTitleEn: '🧪 Western Blot ECL Report',
      labDesc: 'SDS-PAGE 分離後，唯獨現場針筒與森田 Vial B 在 42 kDa 處呈現強烈 ECL 亮帶！',
      labDescEn: 'After SDS-PAGE separation, both Victim Syringe and Morita’s Vial B glow intensely at 42 kDa!'
    },
    case9: {
      suspect: '黑曜生技代表', suspectEn: 'Obsidian Lab Rep',
      lie: '「溫室外洩的只是無害野生型大腸桿菌！我們實驗室從未改動過 nt 104 號鹼基！」',
      lieEn: '"That spill was harmless wild-type E. coli! Obsidian Lab never edited nucleotide 104!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 桑格四色螢光定序報告', labTitleEn: '🧪 Sanger Sequencing Trace',
      labDesc: '現場毒菌與黑曜生技 Lab B 皆於 nt 104 呈現 G→A 錯義突變 (GGA Gly → AGA Arg)！',
      labDescEn: 'Both Scene Broth and Obsidian Lab B carry the exact G→A missense mutation at nt 104!'
    },
    case10: {
      suspect: '苦艾 (Absinthe)', suspectEn: 'Absinthe',
      lie: '「這顆膠囊的熔點、TLC、質譜全和救命心臟藥分毫不差！你沒有任何科學證據能說它是毒藥！」',
      lieEn: '"This capsule has the exact same melting point, TLC, and MS as heart medicine! You have zero proof!"',
      decisiveId: 'lab_report',
      labTitle: '🧪 旋光儀手性鑑定報告', labTitleEn: '🧪 Optical Polarimetry Report',
      labDesc: '現場膠囊旋光度 α = −42.0°（純左旋 (S)-神經毒），與 +42.0° 的 (R)-救命藥完全相反！',
      labDescEn: 'Victim Capsule rotated polarized light to α = −42.0°—pure lethal (S)-enantiomer, not +42.0° medicine!'
    }
  };

  let currentCase = null;
  let phaseMode = 'objection'; // 'objection' | 'questions'
  let selectedEvidenceId = null;
  let suspectMood = 'confident'; // 'confident' | 'sweating' | 'broken'
  let stepIdx = 0;
  let mistakes = 0;
  let lastFeedback = null;
  let solved = false;
  let failedOut = false;
  let shuffledSteps = [];
  let container = null;
  let onCaseCleared = null;
  let keyHandler = null;

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function prepareSteps() {
    shuffledSteps = currentCase.deduction.steps.map(s => ({
      ...s,
      options: shuffleArray(s.options)
    }));
  }

  function buildEvidenceDeck() {
    const cx = CROSS_EXAM[currentCase.id];
    const items = currentCase.hotspots.slice(0, 3).map(h => ({
      id: h.id,
      title: h.evidenceTitle,
      titleEn: h.evidenceTitleEn,
      desc: h.evidenceDesc,
      descEn: h.evidenceDescEn,
      isLab: false
    }));
    items.push({
      id: 'lab_report',
      title: cx.labTitle,
      titleEn: cx.labTitleEn,
      desc: cx.labDesc,
      descEn: cx.labDescEn,
      isLab: true
    });
    return items;
  }

  function renderSuspectSilhouetteSVG(mood) {
    const eyeColor = mood === 'broken' ? '#facc15' : mood === 'sweating' ? '#38bdf8' : '#f43f5e';
    const rim = mood === 'broken' ? '#facc15' : mood === 'sweating' ? '#38bdf8' : '#f43f5e';
    return `
      <svg viewBox="0 0 120 120" class="w-full h-full bg-slate-950 rounded-2xl">
        <defs>
          <radialGradient id="silBg" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stop-color="${rim}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#050814" stop-opacity="1"/>
          </radialGradient>
        </defs>
        <rect width="120" height="120" fill="url(#silBg)"/>
        ${mood === 'broken' ? `<g stroke="#facc15" stroke-width="1.5" opacity="0.6"><line x1="10" y1="15" x2="35" y2="40"/><line x1="110" y1="15" x2="85" y2="40"/><line x1="8" y1="70" x2="30" y2="65"/><line x1="112" y1="70" x2="90" y2="65"/></g>` : ''}
        <!-- Anime Silhouette -->
        <path d="M24 120 L34 84 L50 76 L60 88 L70 76 L86 84 L96 120 Z" fill="#0f172a" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.5"/>
        <ellipse cx="60" cy="48" rx="22" ry="26" fill="#0f172a" stroke="${rim}" stroke-opacity="0.65" stroke-width="1.5"/>
        <!-- Glowing Anime Eyes -->
        <path d="M46 46 Q52 43 56 46 Q52 49 46 46 Z" fill="${eyeColor}"/>
        <path d="M64 46 Q68 43 74 46 Q68 49 64 46 Z" fill="${eyeColor}"/>
        <!-- Mouth expression -->
        ${mood === 'confident' ? `<path d="M52 60 Q60 65 69 58" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>` : ''}
        ${mood === 'sweating' ? `<path d="M52 62 Q60 58 68 62" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><path d="M84 32 Q89 40 84 44 Q79 40 84 32 Z" fill="#38bdf8" class="animate-bounce"/>` : ''}
        ${mood === 'broken' ? `<ellipse cx="60" cy="61" rx="7" ry="5" fill="#1e293b" stroke="#facc15" stroke-width="1.5"/><path d="M84 28 Q89 36 84 40 Q79 36 84 28 Z" fill="#38bdf8"/>` : ''}
      </svg>
    `;
  }

  function attachKeys() {
    detachKeys();
    keyHandler = (e) => {
      if (solved || failedOut || phaseMode !== 'questions') return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const vnBar = document.getElementById('vn-dialogue-bar');
      if (vnBar && !vnBar.classList.contains('hidden')) return;
      const modal = document.getElementById('modal-encyclopedia');
      if (modal && !modal.classList.contains('hidden')) return;

      const key = e.key.toLowerCase();
      const idx = key === '1' || key === 'a' ? 0 : key === '2' || key === 'b' ? 1 : key === '3' || key === 'c' ? 2 : -1;
      if (idx >= 0 && shuffledSteps[stepIdx] && shuffledSteps[stepIdx].options[idx]) {
        e.preventDefault();
        handleAnswer(shuffledSteps[stepIdx].options[idx]);
      }
    };
    window.addEventListener('keydown', keyHandler);
  }

  function detachKeys() {
    if (keyHandler) {
      window.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
  }

  function mount(caseData, containerEl, callbacks) {
    currentCase = caseData;
    container = containerEl;
    phaseMode = CROSS_EXAM[caseData.id] ? 'objection' : 'questions';
    selectedEvidenceId = null;
    suspectMood = 'confident';
    stepIdx = 0;
    mistakes = 0;
    lastFeedback = null;
    solved = false;
    failedOut = false;
    onCaseCleared = callbacks.onCaseCleared;
    prepareSteps();
    attachKeys();
    App.triggerCutIn(I18n.t('真相永遠只有一個！', 'There Is Only One Truth!'), `${caseData.code} // TRUTH DEDUCTION`);
    render();
  }

  function rerender() {
    if (currentCase && container) render();
  }

  function retryShowdown() {
    phaseMode = CROSS_EXAM[currentCase.id] ? 'objection' : 'questions';
    selectedEvidenceId = null;
    suspectMood = 'confident';
    stepIdx = 0;
    mistakes = 0;
    lastFeedback = null;
    failedOut = false;
    if (App.resetShields) App.resetShields();
    prepareSteps();
    SoundFX.cutIn();
    render();
  }

  function handlePresentEvidence() {
    if (!selectedEvidenceId) {
      SoundFX.error();
      App.showToast(I18n.t('請先從下方證物列選取一張決定性證據！', 'Select a decisive piece of evidence below first!'), 'warning');
      return;
    }
    const cx = CROSS_EXAM[currentCase.id];
    if (selectedEvidenceId === cx.decisiveId) {
      suspectMood = 'sweating';
      phaseMode = 'questions';
      lastFeedback = {
        ok: true,
        zh: '⚡ 異議成立！實驗室科學報告直接粉碎了對方的偽證！趁勝追擊完成最終邏輯鎖鏈！',
        en: '⚡ OBJECTION SUSTAINED! The lab report shattered their lie! Complete the final logic chain!'
      };
      App.triggerCutIn(I18n.t('異議あり！這句證詞有矛盾！', 'OBJECTION! Contradiction Exposed!'), 'EVIDENCE PRESENTED');
      if (typeof VoiceActor !== 'undefined') {
        VoiceActor.speak('soma', '異議！這份生化實驗報告徹底粉碎了你的謊言！', 'Objection! This forensic lab report shatters your lie!');
      }
      render();
    } else {
      mistakes++;
      SoundFX.error();
      const remaining = App.damageShield ? App.damageShield() : Math.max(0, 3 - mistakes);
      lastFeedback = {
        ok: false,
        zh: '這項現場證物還不足以直接推翻對方的辯詞！請出示你在「生化實驗室」親手測出的決定性科學報告！',
        en: 'That scene clue alone doesn’t refute their claim! Present your decisive Biochemical Lab Report!'
      };
      if (remaining <= 0) failedOut = true;
      render();
      const card = container.querySelector('#deduction-question-card');
      if (card) {
        card.classList.remove('animate-shake');
        void card.offsetWidth;
        card.classList.add('animate-shake');
      }
    }
  }

  function handleAnswer(option) {
    if (option.correct) {
      SoundFX.clueFound();
      lastFeedback = { ok: true, zh: option.feedback, en: option.feedbackEn };
      if (stepIdx < shuffledSteps.length - 1) {
        stepIdx++;
        render();
      } else {
        solved = true;
        suspectMood = 'broken';
        detachKeys();
        SoundFX.victory();
        if (onCaseCleared) {
          const isExpert = App.isExpertMode && App.isExpertMode();
          const rank = mistakes === 0 ? (isExpert ? 'S+' : 'S') : mistakes === 1 ? 'A' : 'B';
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
      const remaining = App.damageShield ? App.damageShield() : Math.max(0, 3 - mistakes);
      lastFeedback = { ok: false, zh: option.feedback, en: option.feedbackEn };
      if (remaining <= 0) failedOut = true;
      render();
      const card = container.querySelector('#deduction-question-card');
      if (card) {
        card.classList.remove('animate-shake');
        void card.offsetWidth;
        card.classList.add('animate-shake');
      }
    }
  }

  function render() {
    if (failedOut) {
      container.innerHTML = `
        <div class="max-w-2xl mx-auto anime-card rounded-3xl p-8 text-center border-2 border-rose-500/60 animate-fade-up">
          <div class="text-5xl mb-3">💔</div>
          <div class="text-xs font-mono-sci tracking-[0.25em] text-rose-400 uppercase mb-2">DEDUCTION BROKEN // 推理信心歸零</div>
          <h2 class="text-2xl sm:text-3xl font-serif-jp font-black text-white mb-3">${I18n.t('兇手趁機脫身了……', 'The Culprit Slipped Away…')}</h2>
          <p class="text-sm text-slate-300 leading-relaxed mb-6">${I18n.block(lastFeedback ? lastFeedback.zh : '請重新檢視實驗數據，整理邏輯後再次挑戰！', lastFeedback ? lastFeedback.en : 'Review the lab data and challenge the deduction again!')}</p>
          <div class="flex flex-wrap justify-center gap-3">
            <button id="btn-retry-deduction" class="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-sm shadow-lg">↺ ${I18n.t('重整邏輯・再戰推理', 'Retry Deduction')}</button>
            <button id="btn-return-lab" class="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-sm">🧪 ${I18n.t('返回實驗室覆核數據', 'Review Lab Data')}</button>
          </div>
        </div>
      `;
      container.querySelector('#btn-retry-deduction').addEventListener('click', retryShowdown);
      container.querySelector('#btn-return-lab').addEventListener('click', () => { detachKeys(); if (App.jumpToPhase) App.jumpToPhase('lab'); });
      return;
    }

    if (solved) {
      const isExpert = App.isExpertMode && App.isExpertMode();
      const rank = mistakes === 0 ? (isExpert ? 'S+' : 'S') : mistakes === 1 ? 'A' : 'B';
      const rankColor = rank.startsWith('S')
        ? 'text-amber-300 border-amber-400 bg-amber-500/20 rank-s-glow'
        : rank === 'A'
        ? 'text-sky-300 border-sky-400 bg-sky-500/20'
        : 'text-emerald-300 border-emerald-400 bg-emerald-500/20';
      const nextCaseIdx = CASES.findIndex(c => c.id === currentCase.id) + 1;
      const nextCase = CASES[nextCaseIdx] || null;
      const archiveUnlocked = rank.startsWith('S');

      container.innerHTML = `
        <div class="max-w-4xl mx-auto anime-card anime-card-glow rounded-3xl p-6 sm:p-8 animate-fade-up relative">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-6">
            <div>
              <div class="text-xs font-mono-sci tracking-[0.25em] text-emerald-400 uppercase mb-1">CASE CLOSED // ${I18n.t('案件偵破', 'SOLVED')}</div>
              <h2 class="text-3xl font-serif-jp font-black text-white">${currentCase.code}：${I18n.t(currentCase.title, currentCase.titleEn)}</h2>
              <p class="text-sm text-slate-400 mt-1">${I18n.t(currentCase.subtitle, currentCase.subtitleEn)}</p>
              ${archiveUnlocked ? `<div class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-bold">📁 ${I18n.t('已解鎖黑鴉機密檔案！可於總部查閱', 'NOIR Secret Archive Unlocked in HQ!')}</div>` : ''}
            </div>
            <div class="flex flex-col items-center px-6 py-3 rounded-2xl border-2 ${rankColor}">
              <span class="text-[10px] font-mono-sci tracking-widest uppercase">${isExpert ? 'EXPERT RANK' : 'DETECTIVE RANK'}</span>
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
            <button id="btn-back-hub" class="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-sm">← ${I18n.t('返回偵探事務所總部', 'Return to HQ')}</button>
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

    // --- STAGE 0: CROSS-EXAMINATION ("⚡ 異議！出示證物") ---
    if (phaseMode === 'objection') {
      const cx = CROSS_EXAM[currentCase.id];
      const deck = buildEvidenceDeck();

      container.innerHTML = `
        <div class="max-w-4xl mx-auto space-y-5 animate-fade-up">
          <div class="anime-card rounded-3xl p-6 relative overflow-hidden border-rose-500/45">
            <div class="absolute inset-0 speed-lines opacity-20 pointer-events-none"></div>
            <div class="relative z-10 flex flex-col sm:flex-row items-center gap-5">
              <div class="w-24 h-24 rounded-2xl border-2 border-rose-400/60 overflow-hidden shrink-0 shadow-lg">
                ${renderSuspectSilhouetteSVG(suspectMood)}
              </div>
              <div class="flex-1 text-center sm:text-left">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[11px] font-mono-sci font-bold mb-2">
                  CROSS-EXAMINATION // ${I18n.t('證詞訊問：找出矛盾並出示證物！', 'PRESENT DECISIVE EVIDENCE!')}
                </div>
                <div class="text-xs font-bold text-amber-300 mb-1">${I18n.t(cx.suspect, cx.suspectEn)}：</div>
                <h2 class="text-base sm:text-lg font-serif-jp font-black text-white leading-snug">
                  ${I18n.block(cx.lie, cx.lieEn, 'text-xs font-sans text-rose-200/80 mt-1 block font-normal italic')}
                </h2>
              </div>
            </div>
          </div>

          ${lastFeedback ? `
            <div class="p-4 rounded-2xl border animate-fade-up ${lastFeedback.ok ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200' : 'bg-rose-950/70 border-rose-400/50 text-rose-200'} text-sm font-medium flex items-start gap-3">
              <span class="text-lg">${lastFeedback.ok ? '✨' : '⚠️'}</span>
              <span>${I18n.block(lastFeedback.zh, lastFeedback.en)}</span>
            </div>
          ` : ''}

          <div id="deduction-question-card" class="anime-card rounded-3xl p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm sm:text-base font-bold text-sky-300">📦 ${I18n.t('從證物袋與實驗室報告中，選擇能直接擊破這句偽證的證據：', 'Select the decisive evidence to shatter this testimony:')}</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${deck.map(item => {
                const picked = selectedEvidenceId === item.id;
                return `
                  <button data-ev-id="${item.id}" class="p-3.5 rounded-2xl border-2 text-left transition-all ${
                    picked
                      ? 'bg-sky-500/20 border-sky-400 shadow-lg shadow-sky-500/20 scale-[1.01]'
                      : item.isLab
                      ? 'bg-slate-900/95 border-emerald-500/35 hover:border-emerald-400'
                      : 'bg-slate-900/90 border-slate-700 hover:border-slate-500'
                  }">
                    <div class="text-xs font-bold ${item.isLab ? 'text-emerald-300' : 'text-white'} mb-1">${I18n.t(item.title, item.titleEn)}</div>
                    <div class="text-[11px] text-slate-400 leading-relaxed">${I18n.block(item.desc, item.descEn, 'text-[10px] text-slate-500 mt-0.5 block')}</div>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="flex justify-end pt-2">
              <button id="btn-objection-present" class="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-amber-500 to-rose-600 hover:brightness-110 text-white font-black text-sm sm:text-base shadow-xl shadow-rose-600/30 tracking-wider transition-all active:scale-95">
                ⚡ ${I18n.t('異議！出示證物！', 'OBJECTION! Present Evidence!')}
              </button>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-ev-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedEvidenceId = btn.getAttribute('data-ev-id');
          SoundFX.click();
          render();
        });
      });
      container.querySelector('#btn-objection-present').addEventListener('click', handlePresentEvidence);
      return;
    }

    // --- STAGES 1-3: SCIENTIFIC DEDUCTION CHAIN ---
    const step = shuffledSteps[stepIdx];
    const total = shuffledSteps.length;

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
            <div class="w-20 h-20 rounded-2xl border border-sky-400/50 overflow-hidden shrink-0 hidden sm:block">
              ${renderSuspectSilhouetteSVG(suspectMood)}
            </div>
          </div>
        </div>

        ${lastFeedback ? `
          <div class="p-4 rounded-2xl border animate-fade-up ${lastFeedback.ok ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200' : 'bg-rose-950/70 border-rose-400/50 text-rose-200'} text-sm font-medium flex items-start gap-3">
            <span class="text-lg">${lastFeedback.ok ? '✨' : '⚠️'}</span>
            <span>${I18n.block(lastFeedback.zh, lastFeedback.en)}</span>
          </div>
        ` : ''}

        <div id="deduction-question-card" class="anime-card rounded-3xl p-6 sm:p-7">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-mono-sci text-slate-400">⌨️ ${I18n.t('快捷鍵：按 1/2/3 或 A/B/C 作答', 'Shortcuts: 1/2/3 or A/B/C')}</span>
          </div>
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

  return { mount, rerender, detachKeys };
})();
