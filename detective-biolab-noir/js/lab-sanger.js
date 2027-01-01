/* ==========================================================================
   Lab Engine 09: Sanger DNA Sequencing (ddNTP Chain Termination) (Bilingual)
   4-Color Electropherogram comparing Wild-Type vs Evidence vs 3 Rival Labs
   Detects point mutation at Position 104: G -> A (GGA Gly -> AGA Arg)
   ========================================================================== */

const LabSanger = (() => {
  const BASE_COLORS = {
    A: { hex: '#22c55e', label: 'ddATP (Green)' },
    T: { hex: '#ef4444', label: 'ddTTP (Red)' },
    C: { hex: '#38bdf8', label: 'ddCTP (Blue)' },
    G: { hex: '#f59e0b', label: 'ddGTP (Amber)' }
  };

  const STRAINS = [
    { id: 'wt', name: '野生型參考菌株', nameEn: 'Wild-Type Ref', sub: 'Normal Plasmid', seq: 'ATCCGGAACGT' },
    { id: 'evidence', name: '現場培養液樣本', nameEn: 'Scene Broth', sub: 'Evidence Strain', seq: 'ATCCAGAACGT', highlight: true },
    { id: 'lab_a', name: '東都生技 Lab A', nameEn: 'Toto Bio Lab A', sub: 'Suspect Lab A', seq: 'ATCCGGAACGT' },
    { id: 'lab_b', name: '黑曜生技 Lab B', nameEn: 'Obsidian Lab B', sub: 'Suspect Lab B', seq: 'ATCCAGAACGT' },
    { id: 'lab_c', name: '新星生技 Lab C', nameEn: 'Nova Bio Lab C', sub: 'Suspect Lab C', seq: 'ATCCGGATCGT' }
  ];

  // Position 0..10 corresponds to nt 100..110; codon at indices 4,5,6 (nt 104,105,106) is GGA -> AGA
  let ddntpAdded = false;
  let seqDone = false;
  let activeStrainId = 'evidence';
  let inspectedPos = null;
  let container = null;
  let onLabComplete = null;

  function mount(containerEl, callbacks) {
    container = containerEl;
    onLabComplete = callbacks.onLabComplete;
    ddntpAdded = false;
    seqDone = false;
    activeStrainId = 'evidence';
    inspectedPos = null;
    render();
  }

  function rerender() {
    if (container) render();
  }

  function runSequencer() {
    if (!ddntpAdded) {
      SoundFX.error();
      App.showToast(I18n.t('請先加入四色螢光雙去氧核苷酸 (ddNTPs) 以啟動鏈終止反應！', 'Add the 4 fluorescent ddNTPs (lacking 3\'-OH) first!'), 'warning');
      return;
    }
    seqDone = true;
    SoundFX.clueFound();
    App.showToast(I18n.t('毛細管雷射電泳定序完成！請比對四色峰圖並點擊找出突變鹼基位置！', 'Capillary sequencing complete! Compare chromatograms and click the mutated base!'), 'success');
    render();
  }

  function verifyAndProceed() {
    if (!seqDone) {
      SoundFX.error();
      App.showToast(I18n.t('請先完成桑格定序反應！', 'Run Sanger sequencing first!'), 'warning');
      return;
    }
    if (inspectedPos !== 4) {
      SoundFX.error();
      App.showToast(I18n.t('請在峰圖上點擊找出與野生型參考序列不同的「突變鹼基位置 (nt 104)」！', 'Click the mutated base position (nt 104) where Evidence differs from Wild-Type!'), 'warning');
      return;
    }
    SoundFX.victory();
    App.showToast(I18n.t('成功鎖定點突變 nt 104 (G→A) 與吻合實驗室！進入推理對決！', 'Point mutation nt 104 (G→A) locked! Proceeding to Deduction!'), 'success');
    if (onLabComplete) onLabComplete();
  }

  function renderTraceSVG(seq, labelText, isRef = false) {
    const W = 540, H = 118;
    const stepX = 44;
    const startX = 48;
    const wtSeq = STRAINS[0].seq;

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-28 bg-slate-950 rounded-xl border border-slate-800">
        <line x1="20" y1="92" x2="520" y2="92" stroke="#334155" stroke-width="1"/>
        <text x="12" y="16" fill="#94a3b8" font-size="9" font-family="monospace">${labelText}</text>
        ${seq.split('').map((base, idx) => {
          const x = startX + idx * stepX;
          const col = BASE_COLORS[base].hex;
          const isDiff = !isRef && base !== wtSeq[idx];
          const isPicked = inspectedPos === idx;
          return `
            <g data-nt-pos="${idx}" class="cursor-pointer">
              ${isDiff ? `<rect x="${x - 16}" y="20" width="32" height="72" rx="4" fill="rgba(244,63,94,0.16)" stroke="#f43f5e" stroke-width="${isPicked ? 2 : 1}" stroke-dasharray="${isPicked ? 'none' : '3 2'}"/>` : ''}
              <path d="M ${x - 16} 92 Q ${x - 5} 92 ${x} 34 Q ${x + 5} 92 ${x + 16} 92" fill="${col}" fill-opacity="0.24" stroke="${col}" stroke-width="2.2"/>
              <text x="${x}" y="30" text-anchor="middle" fill="${col}" font-size="11" font-family="monospace" font-weight="bold">${base}</text>
              <text x="${x}" y="106" text-anchor="middle" fill="${isDiff ? '#fda4af' : '#64748b'}" font-size="8.5" font-family="monospace">${100 + idx}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  function render() {
    const activeStrain = STRAINS.find(s => s.id === activeStrainId) || STRAINS[1];
    const wtSeq = STRAINS[0].seq;

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-up">
        <div class="xl:col-span-4 space-y-4">
          <div class="anime-card rounded-2xl p-4 space-y-3">
            <h3 class="text-xs font-tech tracking-widest uppercase text-sky-400 font-bold">STAGE 1 // ${I18n.t('桑格鏈終止反應', 'Sanger Chain Termination')}</h3>
            <p class="text-[11px] text-slate-400 leading-relaxed">
              ${I18n.t('加入缺乏 3\'-OH 的四色螢光 ddNTP，使 DNA 合成隨機終止並透過毛細管雷射讀取序列：', 'Add 4 fluorescent ddNTPs (lacking 3\'-OH) to terminate DNA synthesis at every base:')}
            </p>
            <button id="sg-add-ddntp" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${ddntpAdded ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-200' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg'}">
              🧪 ${ddntpAdded ? `✓ ${I18n.t('已加入四色螢光 ddNTPs', '4-Color ddNTPs Added')}` : I18n.t('1. 加入四色螢光 ddNTP + DNA 聚合酶', '1. Add 4-Color ddNTPs + Polymerase')}
            </button>
            <button id="sg-run" class="w-full py-2.5 rounded-xl font-bold text-xs transition-all ${seqDone ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-200' : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg'}" ${seqDone ? 'disabled' : ''}>
              ${seqDone ? `✓ ${I18n.t('毛細管雷射定序完成', 'Sequencing Complete')}` : `⚡ ${I18n.t('2. 啟動毛細管電泳定序', '2. Run Capillary Sequencer')}`}
            </button>
          </div>

          <div class="anime-card rounded-2xl p-4 space-y-2">
            <h3 class="text-xs font-tech tracking-widest uppercase text-amber-400 font-bold">STAGE 2 // ${I18n.t('切換比對菌株峰圖', 'Compare Strain Traces')}</h3>
            <div class="space-y-1.5">
              ${STRAINS.slice(1).map(s => `
                <button data-sg-strain="${s.id}" class="w-full p-2.5 rounded-xl border text-left flex justify-between items-center transition-all ${activeStrainId === s.id ? 'bg-sky-500/20 border-sky-400 text-white font-bold' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'}">
                  <div>
                    <div class="text-xs">${I18n.t(s.name, s.nameEn)}</div>
                    <div class="text-[10px] text-slate-400 font-mono-sci">${s.sub}</div>
                  </div>
                  <span class="text-[10px] font-mono-sci text-sky-300">${seqDone ? s.seq.slice(4, 7) : '---'}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="anime-card rounded-2xl p-3.5 text-[11px] bg-slate-950/70">
            <div class="font-bold text-emerald-300 mb-1">🧬 ${I18n.t('密碼子速查表 (nt 104–106)', 'Mini Codon Table (nt 104–106)')}</div>
            <div class="font-mono-sci text-slate-300 space-y-0.5">
              <div>GGA → Gly (${I18n.t('甘胺酸・無毒野生型', 'Glycine · Harmless WT')})</div>
              <div class="text-rose-300">AGA → Arg (${I18n.t('精胺酸・NOIR 產毒突變', 'Arginine · Toxin Mutant')})</div>
              <div>GGT / GGC → Gly (${I18n.t('同義突變', 'Silent')})</div>
            </div>
          </div>
        </div>

        <div class="xl:col-span-8 flex flex-col gap-4">
          <div class="anime-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-300">
              ${inspectedPos !== null
                ? `<span class="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400 text-rose-200 font-mono-sci font-bold">nt ${100 + inspectedPos}: WT(${wtSeq[inspectedPos]}) → ${I18n.t(activeStrain.name, activeStrain.nameEn)}(${activeStrain.seq[inspectedPos]})</span>`
                : `<span class="text-slate-400">${I18n.t('定序後，點擊下方峰圖中標記差異的鹼基位置！', 'After sequencing, click the mutated base peak below!')}</span>`
              }
            </div>
            <button id="sg-verify" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg">✓ ${I18n.t('鎖定突變位點 → 進入推理', 'Confirm Mutation → Deduce')}</button>
          </div>

          <div class="anime-card rounded-2xl p-4 sm:p-5 space-y-4 mobile-scroll-x">
            <div class="min-w-[460px] space-y-4">
            <div class="flex flex-wrap gap-3 text-[10px] font-mono-sci">
              <span class="text-emerald-400">● A (ddATP)</span>
              <span class="text-rose-400">● T (ddTTP)</span>
              <span class="text-sky-400">● C (ddCTP)</span>
              <span class="text-amber-400">● G (ddGTP)</span>
            </div>
            ${seqDone ? `
              <div>
                <div class="text-xs font-bold text-slate-400 mb-1.5">REF // ${I18n.t('野生型參考序列', 'Wild-Type Reference')} (nt 100–110)</div>
                ${renderTraceSVG(wtSeq, 'WILD-TYPE REF', true)}
              </div>
              <div>
                <div class="text-xs font-bold text-sky-300 mb-1.5">SAMPLE // ${I18n.t(activeStrain.name, activeStrain.nameEn)} (nt 100–110)</div>
                ${renderTraceSVG(activeStrain.seq, activeStrain.nameEn.toUpperCase(), false)}
              </div>
            ` : `
              <div class="h-60 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-700 rounded-xl">
                ${I18n.t('請先於左側加入四色 ddNTP 並啟動毛細管定序儀', 'Add 4-color ddNTPs and run the capillary sequencer on the left')}
              </div>
            `}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#sg-add-ddntp').addEventListener('click', () => { ddntpAdded = true; SoundFX.pipette(); render(); });
    container.querySelector('#sg-run').addEventListener('click', runSequencer);
    container.querySelectorAll('[data-sg-strain]').forEach(btn => btn.addEventListener('click', () => { activeStrainId = btn.getAttribute('data-sg-strain'); SoundFX.click(); render(); }));
    container.querySelectorAll('[data-nt-pos]').forEach(el => el.addEventListener('click', () => {
      inspectedPos = parseInt(el.getAttribute('data-nt-pos'), 10);
      SoundFX.clueFound();
      render();
    }));
    container.querySelector('#sg-verify').addEventListener('click', verifyAndProceed);
  }

  return { mount, rerender };
})();
