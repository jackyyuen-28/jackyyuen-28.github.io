// Bio-Type: Tactical Lab — Japanese Manga Edition Game Engine

(function () {
  const G = {
    lang: 'zh',
    screen: 'setup',
    player: {
      id: 'player', label: 'Player', mbti: null, roster: [], activeIdx: 0,
      res: { atp: 3, mat: 3 }, hand: [], slots: [[], [], []], mbtiCd: 0
    },
    ai: {
      id: 'ai', label: 'AI', persona: null, mbti: null, roster: [], activeIdx: 0,
      res: { atp: 3, mat: 3 }, hand: [], slots: [[], [], []], mbtiCd: 0
    },
    deck: [],
    turn: 'player',
    round: 1,
    gameMode: 'ladder',
    ladderStage: 1,
    turnData: { recycled: false, switched: false, ejected: false, intpMat: false },
    selHandIdx: null,
    manualTab: 0,
    previewOrgId: 'ecoli',
    lastReport: null
  };
  const MAX_SHIELD = 45;

  window.setGameMode = function (mode) {
    G.gameMode = mode === 'quick' ? 'quick' : 'ladder';
    if (G.gameMode === 'ladder') G.ladderStage = 1;
    const bL = document.getElementById('mode-btn-ladder');
    const bQ = document.getElementById('mode-btn-quick');
    if (bL && bQ) {
      bL.className = `manga-btn py-2 px-3 rounded-xl font-black text-xs sm:text-sm ${G.gameMode === 'ladder' ? 'bg-amber-300 text-slate-900' : 'bg-white text-slate-700'}`;
      bQ.className = `manga-btn py-2 px-3 rounded-xl font-black text-xs sm:text-sm ${G.gameMode === 'quick' ? 'bg-cyan-300 text-slate-900' : 'bg-white text-slate-700'}`;
    }
    if (window.SFX) window.SFX.play('click');
  };

  window.nextLadderStage = function () {
    document.getElementById('modal-end').classList.add('hidden');
    if (G.ladderStage < 4) {
      G.ladderStage++;
      startGame(true);
    }
  };

  function getEscalationMult() {
    if (G.round < 10) return 1.0;
    const tiers = Math.floor((G.round - 10) / 3);
    return Math.min(1.65, 1.2 + tiers * 0.15);
  }

  window.G = G;

  window.imgFallback = function (imgEl, label) {
    if (!imgEl || imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = '1';
    imgEl.onerror = null;
    const safe = String(label || 'BIO').replace(/[<>&"']/g, '').slice(0, 14);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><defs><pattern id="d" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#111827" opacity="0.14"/></pattern></defs><rect width="160" height="160" fill="#fef3c7"/><rect width="160" height="160" fill="url(#d)"/><circle cx="80" cy="70" r="42" fill="#38bdf8" stroke="#111827" stroke-width="5"/><circle cx="80" cy="70" r="20" fill="#facc15" stroke="#111827" stroke-width="4"/><rect x="10" y="122" width="140" height="26" rx="6" fill="#111827"/><text x="80" y="139" font-family="monospace" font-weight="bold" font-size="13" fill="#fde047" text-anchor="middle">${safe}</text></svg>`;
    imgEl.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  function t(key) {
    return (window.I18N[G.lang] && window.I18N[G.lang][key]) || key;
  }

  function resolveInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'zh') return q;
    try {
      const saved = localStorage.getItem('jy_portal_lang');
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    return 'zh';
  }

  window.setLanguage = function (lang) {
    G.lang = lang === 'en' ? 'en' : 'zh';
    try { localStorage.setItem('jy_portal_lang', G.lang); } catch (_) {}
    document.documentElement.lang = G.lang === 'zh' ? 'zh-Hant' : 'en';

    const btnZh = document.getElementById('lang-btn-zh');
    const btnEn = document.getElementById('lang-btn-en');
    if (btnZh && btnEn) {
      btnZh.className = `px-3 py-1 rounded-md text-xs font-black transition ${G.lang === 'zh' ? 'bg-slate-900 text-amber-300' : 'text-slate-700 hover:bg-slate-200'}`;
      btnEn.className = `px-3 py-1 rounded-md text-xs font-black transition ${G.lang === 'en' ? 'bg-slate-900 text-amber-300' : 'text-slate-700 hover:bg-slate-200'}`;
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (window.I18N[G.lang][k] !== undefined) {
        el.textContent = window.I18N[G.lang][k];
      }
    });

    updateSoundButton();
    renderBgmSelector();
    if (G.screen === 'setup') {
      renderSetup();
    } else if (G.screen === 'battle') {
      updateBattleUI();
    } else if (G.screen === 'end') {
      updateBattleUI();
      renderEndModal(G.ai.roster.every((o) => o.hp <= 0));
    }
    if (!document.getElementById('modal-manual').classList.contains('hidden')) {
      renderManual();
    }
    if (!document.getElementById('modal-report').classList.contains('hidden') && G.lastReport) {
      renderPlasmidReport();
    }
  };

  window.toggleSound = function () {
    if (window.SFX) window.SFX.toggleMute();
    updateSoundButton();
    renderBgmSelector();
  };

  function updateSoundButton() {
    const btn = document.getElementById('btn-sound');
    if (!btn) return;
    const muted = window.SFX ? window.SFX.isMuted() : false;
    btn.innerHTML = `${muted ? '🔇' : '🔊'} <span>${muted ? t('soundOff') : t('soundOn')}</span>`;
  }

  function renderBgmSelector() {
    const sel = document.getElementById('bgm-select');
    if (!sel || !window.BGM) return;
    const current = window.BGM.getCurrentId();
    const tracks = window.BGM.getTracks();
    sel.innerHTML = tracks.map((tr) =>
      `<option value="${tr.id}" ${tr.id === current ? 'selected' : ''}>${G.lang === 'zh' ? tr.zh : tr.en}</option>`
    ).join('');
  }

  window.selectBgm = function (trackId) {
    if (window.BGM) {
      window.BGM.select(trackId);
    }
    if (window.SFX && trackId !== 'mute') {
      window.SFX.play('click');
    }
  };

  // ---------------- SETUP SCREEN ----------------
  function renderSetup() {
    renderSetupMbti();
    renderMbtiProfile();
    renderSetupOrganisms();
    renderSetupRoster();
    renderOrgPreview();
    updateSynergyBanner();
    checkSetupReady();
  }

  function renderSetupMbti() {
    const grid = document.getElementById('setup-mbti-grid');
    if (!grid) return;
    grid.innerHTML = '';
    window.MBTI_ROSTER.forEach((m) => {
      const school = window.MBTI_TYPES[m.type];
      const skill = window.MBTI_SKILLS[m.skill];
      const isSel = G.player.mbti && G.player.mbti.id === m.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `mbti-card school-${m.type} p-2 text-left flex flex-col gap-1 ${isSel ? 'is-selected' : ''}`;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-1">
          <span class="text-[9.5px] font-black px-1.5 py-0.5 rounded border-2 border-slate-900" style="background: var(--school-bg); color: var(--school-color);">${m.type}</span>
          <span class="font-mono-lab text-xs font-extrabold text-slate-900">${m.id}</span>
        </div>
        <div class="flex items-center gap-2">
          <img src="${m.img}" alt="${m.id}" onerror="this.onerror=null; this.src='${m.fallbackImg || school.img}';" class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 border-slate-900 object-cover shrink-0 bg-white shadow-[2px_2px_0_#111827]"/>
          <div class="min-w-0">
            <div class="text-xs font-black text-slate-900 truncate">${G.lang === 'zh' ? m.charZh : m.charEn}</div>
            <div class="text-[10px] font-bold text-slate-700 truncate">${G.lang === 'zh' ? m.zh : m.en}</div>
          </div>
        </div>
        <div class="mt-auto text-[9.5px] font-bold px-1.5 py-0.5 rounded border border-slate-900/30 bg-slate-100 text-slate-800 truncate">
          ⚡ ${G.lang === 'zh' ? skill.zh : skill.en}
        </div>
      `;
      card.onclick = () => {
        if (window.SFX) window.SFX.play('click');
        G.player.mbti = m;
        renderSetupMbti();
        renderMbtiProfile();
        updateSynergyBanner();
        checkSetupReady();
      };
      grid.appendChild(card);
    });
  }

  function renderMbtiProfile() {
    const box = document.getElementById('setup-mbti-profile');
    if (!box) return;
    const m = G.player.mbti;
    if (!m) {
      box.innerHTML = `<div class="text-xs font-bold text-slate-600 py-3 text-center">${t('profileEmptyHint')}</div>`;
      return;
    }
    const zh = G.lang === 'zh';
    const school = window.MBTI_TYPES[m.type];
    const skill = window.MBTI_SKILLS[m.skill];
    const careers = (zh ? m.careersZh : m.careersEn).split('·').map((c) => c.trim());

    box.innerHTML = `
      <div class="flex items-center justify-between gap-2 border-b-2 border-slate-900 pb-1.5 mb-2">
        <span class="text-[10px] font-mono-lab font-black uppercase tracking-wider text-slate-700">${t('profileTitle')}</span>
        <span class="text-[10px] font-black px-2 py-0.5 rounded border border-slate-900 school-${m.type}" style="background: var(--school-bg); color: var(--school-color);">${m.id} · ${zh ? school.zh : school.en}</span>
      </div>
      <div class="flex items-start gap-3">
        <img src="${m.img}" alt="${m.charEn}" onerror="this.onerror=null; this.src='${m.fallbackImg || school.img}';" class="w-28 h-28 sm:w-36 sm:h-36 rounded-xl border-2 border-slate-900 shadow-[4px_4px_0_#111827] object-cover shrink-0 bg-white"/>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-sm sm:text-base font-black text-slate-900">${zh ? m.charZh : m.charEn}</span>
            <span class="text-[10px] font-mono-lab font-bold px-1.5 py-0.5 rounded bg-slate-900 text-amber-300">${m.age}y</span>
            <span class="text-xs font-bold text-slate-700">${zh ? m.zh : m.en}</span>
          </div>
          <div class="text-[11px] font-bold text-sky-800">${zh ? m.originZh : m.originEn}</div>
          <div class="text-[11px] text-slate-700 leading-snug">${zh ? m.descZh : m.descEn}</div>
        </div>
      </div>
      <div class="mt-2.5 p-2 rounded-xl border-2 border-slate-900 bg-amber-50 text-xs font-bold text-slate-900 italic">
        💬 ${zh ? m.quoteZh : m.quoteEn}
      </div>
      <div class="mt-2 space-y-1.5 text-[11px]">
        <div class="p-1.5 rounded-lg border border-slate-900/25 bg-cyan-50">
          <span class="font-black text-cyan-950">🧬 ${t('profileSpecialty')}: </span>
          <span class="font-bold text-slate-800">${zh ? m.synbioZh : m.synbioEn}</span>
        </div>
        <div class="p-1.5 rounded-lg border border-slate-900/25 bg-emerald-50">
          <div class="font-black text-emerald-950 mb-1">🎓 ${t('profileCareers')}:</div>
          <div class="flex flex-wrap gap-1">
            ${careers.map((c) => `<span class="px-1.5 py-0.5 rounded border border-slate-900/40 bg-white text-[10px] font-bold text-slate-800">${c}</span>`).join('')}
          </div>
        </div>
        <div class="p-1.5 rounded-lg border border-slate-900/25 bg-violet-50">
          <span class="font-black text-violet-950">⚡ ${t('profileSkill')}: ${zh ? skill.zh : skill.en}</span> — <span class="text-slate-700">${zh ? skill.descZh : skill.descEn}</span>
        </div>
        ${m.passiveZh ? `
        <div class="p-1.5 rounded-lg border border-slate-900/25 bg-amber-50">
          <span class="font-black text-amber-900">✦ ${t('passiveLbl')}: </span>
          <span class="font-bold text-slate-800">${zh ? m.passiveZh : m.passiveEn}</span>
        </div>` : ''}
      </div>
    `;
  }

  function renderSetupOrganisms() {
    const grid = document.getElementById('setup-org-grid');
    if (!grid) return;
    grid.innerHTML = '';
    window.ORGANISMS.forEach((o) => {
      const k = window.KINGDOMS[o.kingdom];
      const selIdx = G.player.roster.findIndex((x) => x.id === o.id);
      const isSel = selIdx > -1;
      const card = document.createElement('div');
      card.className = `org-card ${k.badgeClass} p-2.5 flex items-center gap-3 ${isSel ? 'is-selected' : ''}`;
      card.innerHTML = `
        <div class="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl border-2 border-slate-900 overflow-hidden bg-white shadow-[2px_2px_0_#111827]">
          <img src="${o.img}" alt="${o.en}" onerror="imgFallback(this, '${o.id}')" class="w-full h-full object-cover"/>
          ${isSel ? `<span class="absolute top-0.5 right-0.5 bg-emerald-500 text-white border border-slate-900 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">${selIdx + 1}</span>` : ''}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1 mb-0.5">
            <span class="text-xs font-black text-slate-900 truncate">${G.lang === 'zh' ? o.zh : o.en}</span>
            <span class="text-[9px] font-black px-1.5 py-0.5 rounded border border-slate-900 shrink-0" style="background: var(--kgd-bg); color: var(--kgd-color);">${G.lang === 'zh' ? k.shortZh : k.shortEn}</span>
          </div>
          <div class="flex items-center gap-2 text-[11px] font-mono-lab font-bold text-slate-800 mb-0.5">
            <span class="text-rose-600">♥ ${o.hp}</span>
            <span class="text-amber-600">⚔ ${o.atk}</span>
          </div>
          <div class="text-[10px] text-slate-600 leading-tight line-clamp-1">${G.lang === 'zh' ? o.descZh : o.descEn}</div>
        </div>
      `;
      card.onmouseenter = () => {
        if (G.previewOrgId !== o.id) {
          G.previewOrgId = o.id;
          renderOrgPreview();
        }
      };
      card.onclick = () => {
        if (window.SFX) window.SFX.play('click');
        G.previewOrgId = o.id;
        const idx = G.player.roster.findIndex((x) => x.id === o.id);
        if (idx > -1) {
          G.player.roster.splice(idx, 1);
        } else if (G.player.roster.length < 3) {
          G.player.roster.push(cloneOrg(o));
        }
        renderSetupOrganisms();
        renderSetupRoster();
        renderOrgPreview();
        updateSynergyBanner();
        checkSetupReady();
      };
      grid.appendChild(card);
    });
  }

  function renderOrgPreview() {
    const box = document.getElementById('setup-org-preview');
    if (!box) return;
    const o = window.ORGANISMS.find((x) => x.id === G.previewOrgId) || window.ORGANISMS[0];
    const k = window.KINGDOMS[o.kingdom];
    box.innerHTML = `
      <div class="flex items-center gap-3 mb-2">
        <img src="${o.img}" alt="${o.en}" onerror="imgFallback(this, '${o.id}')" class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0_#111827] object-cover bg-white shrink-0"/>
        <div class="min-w-0">
          <div class="text-xs font-black text-slate-900">${G.lang === 'zh' ? o.zh : o.en} · <span class="text-slate-600 italic">${o.latin || ''}</span></div>
          <div class="text-[10px] text-slate-600">${G.lang === 'zh' ? k.zh : k.en} — ${G.lang === 'zh' ? o.descZh : o.descEn}</div>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        ${o.skills.map((s) => {
          const fxFile = FX_BG_MAP[s.fx] || 'slash';
          return `
          <div class="p-1.5 rounded-lg border border-slate-900/25 bg-white text-[10px] flex items-start gap-2">
            <img src="assets/fx/${fxFile}.jpg" alt="${fxFile}" class="w-11 h-11 rounded-md border border-slate-900 object-cover shrink-0 bg-slate-900"/>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between font-black text-slate-900 gap-1">
                <span class="truncate">${G.lang === 'zh' ? s.zh : s.en}</span>
                <span class="font-mono-lab text-[9px] text-amber-700 shrink-0">⚡${s.cost.atp} 🧪${s.cost.mat}</span>
              </div>
              <div class="text-[9px] text-slate-600 leading-snug mt-0.5">${G.lang === 'zh' ? s.descZh : s.descEn}</div>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    `;
  }

  function renderSetupRoster() {
    const el = document.getElementById('setup-roster');
    if (!el) return;
    const slots = [0, 1, 2].map((i) => {
      const o = G.player.roster[i];
      if (!o) {
        return `<div class="flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-dashed border-slate-400 bg-white/60 text-slate-500 text-xs font-bold">${i + 1}. ${t('emptySlot')}</div>`;
      }
      return `
        <div class="flex items-center gap-2 px-2.5 py-1 rounded-xl border-2 border-slate-900 bg-emerald-100 shadow-[2px_2px_0_#111827]">
          <img src="${o.img}" alt="${o.en}" class="w-12 h-12 rounded-xl border-2 border-slate-900 object-cover bg-white"/>
          <span class="text-xs font-black text-slate-900">${G.lang === 'zh' ? o.zh.split(' ')[0] : o.en}</span>
        </div>
      `;
    }).join('');
    el.innerHTML = `<span class="text-xs font-black text-slate-700 uppercase tracking-wider">${t('yourSquad')}:</span> ${slots}`;
  }

  function updateSynergyBanner() {
    const el = document.getElementById('setup-synergy-banner');
    if (!el) return;
    if (!G.player.mbti) {
      el.innerHTML = `<span class="text-slate-600">${t('synergyNone')}</span>`;
      return;
    }
    const type = G.player.mbti.type;
    const school = window.MBTI_TYPES[type];
    const matchMap = { NT: 'Virus', NF: 'Plant', SJ: 'Bacteria', SP: 'Fungi' };
    const matched = G.player.roster.some((o) => o.kingdom === matchMap[type]);
    el.innerHTML = matched
      ? `<span class="inline-flex items-center gap-1.5 font-black text-emerald-800">✨ [${t('synergyActive')}] ${G.lang === 'zh' ? school.synergyZh : school.synergyEn}</span>`
      : `<span class="text-slate-700">${G.lang === 'zh' ? school.synergyZh : school.synergyEn}</span>`;
  }

  function checkSetupReady() {
    const btn = document.getElementById('btn-start');
    if (btn) btn.disabled = !(G.player.mbti && G.player.roster.length === 3);
  }

  window.randomDraft = function () {
    if (window.SFX) window.SFX.play('click');
    G.player.mbti = window.MBTI_ROSTER[Math.floor(Math.random() * window.MBTI_ROSTER.length)];
    const picked = [...window.ORGANISMS].sort(() => Math.random() - 0.5).slice(0, 3);
    G.player.roster = picked.map(cloneOrg);
    G.previewOrgId = picked[0].id;
    renderSetup();
  };

  function cloneOrg(o) {
    return {
      ...o,
      maxHp: o.hp,
      status: { bleed: 0, weaken: 0, weakenImmune: 0, shield: 0, regen: 0, overcharge: 0, burn: 0, tagInBoost: 0 },
      plasmids: [],
      lastSkillIdx: -1
    };
  }

  // ---------------- DECK & START ----------------
  function buildDeck() {
    G.deck = [];
    Object.values(window.CARDS).forEach((card) => {
      for (let i = 0; i < card.qty; i++) {
        G.deck.push({ ...card, uid: `${card.id}_${i}_${Math.random()}` });
      }
    });
    for (let i = G.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [G.deck[i], G.deck[j]] = [G.deck[j], G.deck[i]];
    }
  }

  function drawCard(side) {
    if (side.hand.length >= 7) return;
    if (G.deck.length === 0) buildDeck();
    side.hand.push(G.deck.pop());
    if (side === G.player && window.SFX) window.SFX.play('cardDraw');
  }

  window.startGame = function (keepStage = false) {
    if (!(G.player.mbti && G.player.roster.length === 3)) return;
    if (window.SFX) window.SFX.play('mbtiSkill');

    if (G.gameMode === 'ladder' && !keepStage) G.ladderStage = 1;

    // Reset player roster HP/status cleanly for each match/stage
    G.player.roster = G.player.roster.map((o) => {
      const base = window.ORGANISMS.find((x) => x.id === o.id) || o;
      return cloneOrg(base);
    });
    G.player.activeIdx = 0;
    G.player.res = { atp: 3, mat: 3 };
    G.player.hand = [];
    G.player.slots = [[], [], []];
    G.player.mbtiCd = 0;

    if (G.gameMode === 'ladder' && window.LADDER_STAGES) {
      const st = window.LADDER_STAGES[G.ladderStage - 1] || window.LADDER_STAGES[0];
      G.ai.roster = st.rosterIds.map((id) => cloneOrg(window.ORGANISMS.find((x) => x.id === id) || window.ORGANISMS[0]));
      G.ai.mbti = window.MBTI_ROSTER.find((m) => m.id === st.mbtiId) || window.MBTI_ROSTER[0];
      G.ai.persona = window.AI_PERSONAS.find((p) => p.id === st.personaId) || window.AI_PERSONAS[0];
    } else {
      const aiDraft = [...window.ORGANISMS].sort(() => Math.random() - 0.5).slice(0, 3);
      G.ai.roster = aiDraft.map(cloneOrg);
      G.ai.mbti = window.MBTI_ROSTER[Math.floor(Math.random() * window.MBTI_ROSTER.length)];
      G.ai.persona = window.AI_PERSONAS[Math.floor(Math.random() * window.AI_PERSONAS.length)];
    }
    G.ai.activeIdx = 0;
    G.ai.res = { atp: 3, mat: 3 };
    G.ai.hand = [];
    G.ai.slots = [[], [], []];
    G.ai.mbtiCd = 0;

    // Passive Synergy SJ + Bacteria (+15 MaxHP & HP) + ISTJ opening shield
    [G.player, G.ai].forEach((side) => {
      if (side.mbti.type === 'SJ') {
        side.roster.forEach((o) => {
          if (o.kingdom === 'Bacteria') {
            o.maxHp += 15;
            o.hp += 15;
          }
        });
      }
      if (side.mbti.id === 'ISTJ' && side.roster[0]) {
        side.roster[0].status.shield = Math.min(MAX_SHIELD, side.roster[0].status.shield + 10);
      }
    });

    buildDeck();
    for (let i = 0; i < 5; i++) {
      drawCard(G.player);
      drawCard(G.ai);
    }
    // ENFP micro-passive: +1 opening card
    if (G.player.mbti.id === 'ENFP') drawCard(G.player);
    if (G.ai.mbti.id === 'ENFP') drawCard(G.ai);
    // Guarantee at least 1 Backbone [B] vector in opening hand to prevent early plasmid deadlocks
    [G.player, G.ai].forEach((side) => {
      if (!side.hand.some((c) => c.type === 'B')) {
        const bIdx = G.deck.findIndex((c) => c.type === 'B');
        if (bIdx !== -1 && side.hand.length > 0) {
          const [vec] = G.deck.splice(bIdx, 1);
          const replaced = side.hand.pop();
          G.deck.unshift(replaced);
          side.hand.push(vec);
        }
      }
    });

    G.screen = 'battle';
    G.turn = 'player';
    G.round = 1;
    G.turnData = { recycled: false, switched: false, ejected: false, intpMat: false };
    G.selHandIdx = null;

    document.getElementById('screen-setup').classList.add('hidden');
    document.getElementById('screen-battle').classList.remove('hidden');

    logSys(t('battleInitLog'));
    aiTalk(G.lang === 'zh' ? G.ai.persona.introZh : G.ai.persona.introEn);
    updateBattleUI();
  };

  // ---------------- DAMAGE & COUNTERS ----------------
  function getActAtk(org) {
    return org.status.weaken > 0 ? Math.floor(org.atk * 0.7) : org.atk;
  }

  function calcSkillPreview(atkSide, defSide, skill) {
    const aOrg = atkSide.roster[atkSide.activeIdx];
    const dOrg = defSide.roster[defSide.activeIdx];
    const actAtk = getActAtk(aOrg);
    const synergyBonus = (atkSide.mbti.type === 'NT' && aOrg.kingdom === 'Virus') ? 5 : 0;
    let condBonus = 0;
    if (skill.executeBonus && dOrg && dOrg.hp < dOrg.maxHp * 0.5) condBonus += skill.executeBonus;
    if (skill.selfLowBonus && aOrg && aOrg.hp < aOrg.maxHp * 0.5) condBonus += skill.selfLowBonus;
    if (atkSide.mbti.id === 'ENTJ' && dOrg && dOrg.hp < dOrg.maxHp * 0.5) condBonus += 4;
    if (atkSide.mbti.id === 'ESTJ' && G.round <= 5) condBonus += 3;
    if (atkSide.mbti.id === 'ESTP' && (skill.multiHit || 1) > 1) condBonus += 2;
    const fKingdom = window.KINGDOMS[aOrg.kingdom].beats === dOrg.kingdom ? 1.5 : 1.0;
    const fMbti = window.MBTI_TYPES[atkSide.mbti.type].beats === defSide.mbti.type ? 1.2 : 1.0;
    const fOver = aOrg.status.overcharge > 0 ? 1.4 : 1.0;
    const fTag = aOrg.status.tagInBoost > 0 ? 1.2 : 1.0;
    const fEsc = getEscalationMult();
    const hits = skill.multiHit || 1;
    const perHitDmg = skill.dmgBase ? Math.floor((skill.dmgBase + actAtk + synergyBonus + condBonus) * fKingdom * fMbti * fOver * fTag * fEsc) : 0;
    const finalDmg = perHitDmg * hits;
    return { actAtk, synergyBonus, condBonus, fKingdom, fMbti, fOver, fTag, fEsc, hits, perHitDmg, finalDmg };
  }

  // ---------------- VFX & MANGA CUT-INS ----------------
  function triggerArenaShake() {
    const arena = document.getElementById('battle-arena');
    if (!arena) return;
    arena.classList.remove('arena-shake');
    void arena.offsetWidth;
    arena.classList.add('arena-shake');
    setTimeout(() => arena.classList.remove('arena-shake'), 380);
  }

  const FX_BG_MAP = {
    flurry: 'flurry',
    pierce: 'pierce',
    slash: 'slash',
    toxin: 'toxin',
    burn: 'burn',
    shield: 'shield',
    regen: 'regen',
    heal: 'regen',
    overcharge: 'overcharge',
    drain: 'drain',
    beam: 'beam',
    debuff: 'debuff',
    nuke: 'nuke',
    cardDraw: 'cardDraw',
    energy: 'energy'
  };

  let fxPreloaded = false;
  function preloadBattleFxAssets() {
    if (fxPreloaded) return;
    fxPreloaded = true;
    const files = Array.from(new Set(Object.values(FX_BG_MAP)));
    files.forEach((name) => {
      const im = new Image();
      im.src = `assets/fx/${name}.jpg`;
    });
  }
  preloadBattleFxAssets();

  function showMangaCutIn(imgSrc, title, subtitle, sfxText, isAi = false, tagline = '', fxKey = '') {
    const host = document.getElementById('cutin-host');
    if (!host) return;
    const bgName = fxKey && FX_BG_MAP[fxKey] ? FX_BG_MAP[fxKey] : '';
    const bgLayer = bgName
      ? `<div class="cutin-fx-bg" style="background-image:url('assets/fx/${bgName}.jpg')"></div>`
      : '';
    host.innerHTML = `
      <div class="cutin-overlay">
        <div class="cutin-strip ${isAi ? 'is-ai' : ''} ${bgName ? 'has-fx-bg' : ''}">
          ${bgLayer}
          <div class="cutin-speedlines"></div>
          <img src="${imgSrc}" alt="" class="w-28 h-28 sm:w-32 sm:h-32 rounded-xl border-4 border-white object-cover bg-white relative z-10 shadow-lg shrink-0"/>
          <div class="relative z-10 min-w-0 flex-1">
            <div class="font-manga-display text-xl sm:text-3xl text-amber-300 tracking-wider drop-shadow-[2px_2px_0_#000]">${sfxText}</div>
            <div class="text-lg sm:text-2xl font-black text-white truncate drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">${title}</div>
            <div class="text-xs sm:text-sm font-bold text-cyan-300 truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">${subtitle}</div>
            ${tagline ? `<div class="text-[11px] font-black text-amber-200 italic truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">${tagline}</div>` : ''}
          </div>
        </div>
      </div>
    `;
    setTimeout(() => { host.innerHTML = ''; }, 1250);
  }

  function getFxSvg(fxType) {
    const svgs = {
      slash: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><path d="M16,104 L104,16" stroke="#facc15" stroke-width="12" stroke-linecap="round"/><path d="M16,104 L104,16" stroke="#111827" stroke-width="4" stroke-linecap="round"/><path d="M28,28 L92,92" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/></svg>',
      flurry: '<svg class="w-32 h-32 fx-anim" viewBox="0 0 120 120"><path d="M14,92 L96,14" stroke="#facc15" stroke-width="9" stroke-linecap="round"/><path d="M24,108 L108,32" stroke="#38bdf8" stroke-width="9" stroke-linecap="round"/><path d="M18,32 L102,96" stroke="#f43f5e" stroke-width="8" stroke-linecap="round"/></svg>',
      pierce: '<svg class="w-32 h-32 fx-anim" viewBox="0 0 120 120"><polygon points="60,6 76,54 114,60 76,66 60,114 44,66 6,60 44,54" fill="#22d3ee" stroke="#111827" stroke-width="4"/><circle cx="60" cy="60" r="14" fill="#ffffff"/></svg>',
      toxin: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><circle cx="42" cy="48" r="18" fill="#a855f7" stroke="#111827" stroke-width="4"/><circle cx="76" cy="40" r="14" fill="#22c55e" stroke="#111827" stroke-width="4"/><circle cx="62" cy="78" r="22" fill="#9333ea" stroke="#111827" stroke-width="4"/></svg>',
      burn: '<svg class="w-32 h-32 fx-anim" viewBox="0 0 120 120"><path d="M60,8 C78,34 98,48 90,78 C84,100 36,104 30,78 C24,52 44,36 60,8 Z" fill="#f97316" stroke="#111827" stroke-width="4"/><path d="M60,34 C70,52 78,62 72,80 C66,94 50,94 46,80 C42,66 52,52 60,34 Z" fill="#fef08a"/></svg>',
      shield: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><polygon points="60,10 104,28 96,76 60,110 24,76 16,28" fill="#38bdf8" stroke="#111827" stroke-width="5"/><polygon points="60,24 88,36 82,72 60,96 38,72 32,36" fill="#e0f2fe"/></svg>',
      regen: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><circle cx="60" cy="60" r="42" fill="none" stroke="#10b981" stroke-width="10" stroke-dasharray="18 8"/><rect x="50" y="28" width="20" height="64" rx="4" fill="#34d399" stroke="#111827" stroke-width="3"/><rect x="28" y="50" width="64" height="20" rx="4" fill="#34d399" stroke="#111827" stroke-width="3"/></svg>',
      overcharge: '<svg class="w-32 h-32 fx-anim" viewBox="0 0 120 120"><polygon points="68,8 22,62 56,62 44,112 98,52 64,52" fill="#facc15" stroke="#111827" stroke-width="4.5"/><circle cx="60" cy="60" r="46" fill="none" stroke="#f59e0b" stroke-width="6" stroke-dasharray="10 6"/></svg>',
      cardDraw: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><rect x="24" y="28" width="46" height="66" rx="6" transform="rotate(-10 47 61)" fill="#e0f2fe" stroke="#111827" stroke-width="4"/><rect x="48" y="24" width="46" height="66" rx="6" transform="rotate(8 71 57)" fill="#fde047" stroke="#111827" stroke-width="4"/></svg>',
      heal: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><rect x="48" y="20" width="24" height="80" rx="5" fill="#34d399" stroke="#111827" stroke-width="4"/><rect x="20" y="48" width="80" height="24" rx="5" fill="#34d399" stroke="#111827" stroke-width="4"/></svg>',
      energy: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><polygon points="68,12 28,64 58,64 46,108 92,52 62,52" fill="#facc15" stroke="#111827" stroke-width="4"/></svg>',
      beam: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="#38bdf8" opacity="0.85" stroke="#111827" stroke-width="4"/><circle cx="60" cy="60" r="22" fill="#ffffff"/></svg>',
      debuff: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><polygon points="60,96 22,38 46,38 46,18 74,18 74,38 98,38" fill="#7c3aed" stroke="#111827" stroke-width="4"/></svg>',
      drain: '<svg class="w-28 h-28 fx-anim" viewBox="0 0 120 120"><circle cx="60" cy="60" r="38" fill="none" stroke="#e11d48" stroke-width="10" stroke-dasharray="16 8"/><circle cx="60" cy="60" r="18" fill="#fb7185" stroke="#111827" stroke-width="4"/></svg>',
      nuke: '<svg class="w-32 h-32 fx-anim" viewBox="0 0 120 120"><polygon points="60,4 74,36 108,18 90,52 118,68 88,82 104,112 70,96 60,118 48,94 14,110 30,80 4,66 32,50 14,18 46,36" fill="#ef4444" stroke="#111827" stroke-width="4"/><circle cx="60" cy="60" r="20" fill="#fef08a"/></svg>'
    };
    return svgs[fxType] || svgs.slash;
  }

  function showFxOnSide(side, fxType) {
    const id = side === G.ai ? 'ai-fx-layer' : 'p-fx-layer';
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = getFxSvg(fxType);
    setTimeout(() => { el.innerHTML = ''; }, 600);
  }

  function showDmgPopup(side, text, colorClass = 'bg-amber-300 text-slate-900', yOffset = 8) {
    const hostId = side === G.ai ? 'ai-ava-wrap' : 'p-ava-wrap';
    const host = document.getElementById(hostId);
    if (!host) return;
    const pop = document.createElement('div');
    pop.className = `dmg-burst ${colorClass}`;
    pop.style.top = `${yOffset}px`;
    pop.style.right = '-8px';
    pop.textContent = text;
    host.appendChild(pop);
    setTimeout(() => pop.remove(), 920);
  }

  function triggerAnim(side, animClass) {
    const el = document.getElementById(side === G.ai ? 'ai-ava-wrap' : 'p-ava-wrap');
    if (!el) return;
    el.classList.remove(animClass);
    void el.offsetWidth;
    el.classList.add(animClass);
    setTimeout(() => el.classList.remove(animClass), 600);
  }

  function dealDmg(targetSide, amt, isTrue = false, opts = {}) {
    const org = targetSide.roster[targetSide.activeIdx];
    if (!org || org.hp <= 0) return 0;
    let remaining = amt;
    if (!isTrue && !opts.pierce && org.status.shield > 0) {
      const absorbed = Math.min(org.status.shield, remaining);
      org.status.shield -= absorbed;
      remaining -= absorbed;
      if (absorbed > 0) {
        showDmgPopup(targetSide, `🛡-${absorbed}`, 'bg-sky-300 text-slate-900', -10);
      }
    }
    if (remaining > 0) {
      org.hp = Math.max(0, org.hp - remaining);
      triggerAnim(targetSide, 'anim-dmg');
      showFxOnSide(targetSide, opts.fx || (isTrue ? 'nuke' : 'slash'));
      const label = opts.pierce ? `⚡-${remaining}` : `-${remaining}`;
      showDmgPopup(targetSide, label, isTrue || opts.pierce ? 'bg-rose-500 text-white' : 'bg-amber-300 text-slate-900', opts.yOffset || 8);
    } else {
      showFxOnSide(targetSide, 'shield');
    }
    return remaining;
  }

  function healOrg(side, amt) {
    const org = side.roster[side.activeIdx];
    if (!org || org.hp <= 0) return;
    const before = org.hp;
    org.hp = Math.min(org.maxHp, org.hp + amt);
    const gained = org.hp - before;
    triggerAnim(side, 'anim-heal');
    showFxOnSide(side, 'heal');
    if (gained > 0) showDmgPopup(side, `+${gained}`, 'bg-emerald-400 text-slate-900');
  }

  function makeEffectContext() {
    return {
      lang: G.lang,
      drawCard,
      dealDmg,
      healOrg,
      resolvePlasmid,
      fxOnSide: showFxOnSide,
      log: logSys
    };
  }

  // ---------------- UI UPDATE ----------------
  function updateBattleUI() {
    if (G.screen === 'setup') return;
    const pOrg = G.player.roster[G.player.activeIdx];
    const aiOrg = G.ai.roster[G.ai.activeIdx];

    // Top Turn Badge
    const turnEl = document.getElementById('ui-turn');
    if (turnEl) {
      turnEl.textContent = G.turn === 'player' ? t('playerTurn') : t('aiTurn');
      turnEl.className = `px-3 py-1 rounded-lg border-2 border-slate-900 text-xs font-black tracking-wide ${G.turn === 'player' ? 'bg-cyan-300 text-slate-900' : 'bg-rose-400 text-white'}`;
    }
    document.getElementById('btn-endturn').disabled = G.turn !== 'player' || G.screen === 'end';
    document.getElementById('btn-recycle').disabled = G.turn !== 'player' || G.turnData.recycled || G.screen === 'end';

    // AI Info
    if (aiOrg) {
      const kAi = window.KINGDOMS[aiOrg.kingdom];
      const aiImg = document.getElementById('ai-ava-img');
      delete aiImg.dataset.fallbackApplied;
      aiImg.onerror = () => window.imgFallback(aiImg, aiOrg.id);
      aiImg.src = aiOrg.img;
      document.getElementById('ai-name').textContent = G.lang === 'zh' ? aiOrg.zh : aiOrg.en;
      const aiKgd = document.getElementById('ai-kgd');
      aiKgd.textContent = G.lang === 'zh' ? kAi.shortZh : kAi.shortEn;
      aiKgd.className = `text-[10px] font-black px-1.5 py-0.5 rounded border-2 border-slate-900 shrink-0 whitespace-nowrap ${kAi.badgeClass}`;
      aiKgd.style.background = 'var(--kgd-bg)';
      aiKgd.style.color = 'var(--kgd-color)';
      document.getElementById('ai-hp').textContent = aiOrg.hp;
      document.getElementById('ai-maxhp').textContent = aiOrg.maxHp;
      document.getElementById('ai-hp-bar').style.width = `${Math.max(0, (aiOrg.hp / aiOrg.maxHp) * 100)}%`;
      document.getElementById('ai-atk').textContent = getActAtk(aiOrg);
      document.getElementById('ai-status').innerHTML = renderStatusHtml(aiOrg);
      document.getElementById('ai-plasmids').innerHTML = renderPlasmidsHtml(aiOrg);
    }

    if (G.ai.persona && G.ai.mbti) {
      const aiSchool = window.MBTI_TYPES[G.ai.mbti.type];
      document.getElementById('ai-rival-img').src = G.ai.persona.img;
      document.getElementById('ai-persona-name').textContent = G.lang === 'zh' ? G.ai.persona.zh : G.ai.persona.en;
      document.getElementById('ai-persona-role').textContent = G.lang === 'zh' ? G.ai.persona.roleZh : G.ai.persona.roleEn;
      document.getElementById('ai-mbti-name').textContent = G.ai.mbti.id;
      const aiBadge = document.getElementById('ai-mbti-badge');
      aiBadge.textContent = G.ai.mbti.type;
      aiBadge.className = `school-${G.ai.mbti.type} text-[10px] font-black px-1.5 py-0.5 rounded border border-slate-900`;
      aiBadge.style.background = 'var(--school-bg)';
      aiBadge.style.color = 'var(--school-color)';
      document.getElementById('ai-bench-dots').innerHTML = G.ai.roster.map((o, i) => `
        <span class="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-slate-900 text-[10px] font-black ${i === G.ai.activeIdx ? 'bg-amber-300 ring-2 ring-rose-500' : (o.hp > 0 ? 'bg-emerald-300' : 'bg-slate-400 opacity-50 line-through')}">${o.hp > 0 ? i + 1 : '×'}</span>
      `).join('');
    }

    // Player Info
    if (pOrg) {
      const kP = window.KINGDOMS[pOrg.kingdom];
      const pImg = document.getElementById('p-ava-img');
      delete pImg.dataset.fallbackApplied;
      pImg.onerror = () => window.imgFallback(pImg, pOrg.id);
      pImg.src = pOrg.img;
      document.getElementById('p-name').textContent = G.lang === 'zh' ? pOrg.zh : pOrg.en;
      const pKgd = document.getElementById('p-kgd');
      pKgd.textContent = G.lang === 'zh' ? kP.shortZh : kP.shortEn;
      pKgd.className = `text-[10px] font-black px-1.5 py-0.5 rounded border-2 border-slate-900 shrink-0 whitespace-nowrap ${kP.badgeClass}`;
      pKgd.style.background = 'var(--kgd-bg)';
      pKgd.style.color = 'var(--kgd-color)';
      document.getElementById('p-hp').textContent = pOrg.hp;
      document.getElementById('p-maxhp').textContent = pOrg.maxHp;
      document.getElementById('p-hp-bar').style.width = `${Math.max(0, (pOrg.hp / pOrg.maxHp) * 100)}%`;
      document.getElementById('p-atk').textContent = getActAtk(pOrg);
      document.getElementById('p-status').innerHTML = renderStatusHtml(pOrg);
      document.getElementById('p-plasmids').innerHTML = renderPlasmidsHtml(pOrg);
    }

    document.getElementById('p-atp').textContent = G.player.res.atp;
    document.getElementById('p-mat').textContent = G.player.res.mat;

    // Counter Banner in VS Center
    renderCounterBanner();

    // Player Bench
    const benchEl = document.getElementById('p-bench');
    benchEl.innerHTML = '';
    G.player.roster.forEach((o, i) => {
      if (i === G.player.activeIdx) return;
      const dead = o.hp <= 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = dead || G.turn !== 'player';
      btn.className = `manga-btn flex items-center gap-2 px-2 py-1 rounded-xl bg-white text-left ${dead ? 'opacity-45 grayscale' : ''}`;
      btn.innerHTML = `
        <img src="${o.img}" alt="${o.en}" onerror="imgFallback(this, '${o.id}')" class="w-8 h-8 rounded-lg border border-slate-900 object-cover"/>
        <div class="text-[10px] leading-tight">
          <div class="font-black text-slate-900">${G.lang === 'zh' ? o.zh.split(' ')[0] : o.en}</div>
          <div class="font-mono-lab font-bold ${dead ? 'text-rose-600' : 'text-emerald-700'}">${dead ? 'KO' : `${o.hp}/${o.maxHp}`}</div>
        </div>
      `;
      if (!dead) btn.onclick = () => switchOrganism(G.player, i);
      benchEl.appendChild(btn);
    });

    // Player MBTI Commander Panel
    const pSchool = window.MBTI_TYPES[G.player.mbti.type];
    const pSkill = window.MBTI_SKILLS[G.player.mbti.skill];
    const cmdImg = document.getElementById('p-cmd-img');
    cmdImg.onerror = () => { cmdImg.onerror = null; cmdImg.src = G.player.mbti.fallbackImg || pSchool.img; };
    cmdImg.src = G.player.mbti.img || pSchool.img;
    document.getElementById('p-mbti-id').textContent = `${G.player.mbti.id} · ${G.lang === 'zh' ? G.player.mbti.charZh : G.player.mbti.charEn}`;
    document.getElementById('p-mbti-skill-name').textContent = G.lang === 'zh' ? pSkill.zh : pSkill.en;
    document.getElementById('p-mbti-skill-desc').textContent = G.lang === 'zh' ? pSkill.descZh : pSkill.descEn;
    const mBtn = document.getElementById('btn-mbti');
    const cdBadge = document.getElementById('p-mbti-cd');
    if (G.player.mbtiCd > 0) {
      cdBadge.textContent = `${t('cdLabel')}: ${G.player.mbtiCd}`;
      cdBadge.className = 'text-[10px] font-mono-lab font-black px-2 py-0.5 rounded bg-slate-800 text-slate-200';
      mBtn.disabled = true;
    } else {
      cdBadge.textContent = t('ready');
      cdBadge.className = 'text-[10px] font-mono-lab font-black px-2 py-0.5 rounded bg-amber-300 text-slate-900 border border-slate-900';
      mBtn.disabled = G.turn !== 'player' || G.screen === 'end';
    }

    renderSkills(pOrg);
    renderSlots();
    renderHand();
    const stageEl = document.getElementById('ui-stage');
    if (stageEl) {
      if (G.gameMode === 'ladder' && window.LADDER_STAGES) {
        const st = window.LADDER_STAGES[G.ladderStage - 1];
        stageEl.textContent = st ? (G.lang === 'zh' ? st.zh : st.en) : `STAGE ${G.ladderStage}/4`;
        stageEl.classList.remove('hidden');
      } else {
        stageEl.classList.add('hidden');
      }
    }
    const roundEl = document.getElementById('ui-round');
    if (roundEl) {
      const fEsc = getEscalationMult();
      if (fEsc > 1.0) {
        const pct = Math.round((fEsc - 1) * 100);
        roundEl.textContent = G.lang === 'zh' ? `R${G.round} · 🔥過熱+${pct}%` : `R${G.round} · 🔥+${pct}%`;
        roundEl.className = 'px-2.5 py-1 rounded-lg border-2 border-slate-900 bg-orange-400 text-slate-900 text-[11px] font-mono-lab font-black';
      } else {
        roundEl.textContent = `R${G.round}`;
        roundEl.className = 'px-2.5 py-1 rounded-lg border-2 border-slate-900 bg-slate-900 text-amber-300 text-[11px] font-mono-lab font-black';
      }
    }
  }

  function renderCounterBanner() {
    const el = document.getElementById('vs-counter-badge');
    if (!el) return;
    const pOrg = G.player.roster[G.player.activeIdx];
    const aiOrg = G.ai.roster[G.ai.activeIdx];
    if (!pOrg || !aiOrg) return;
    const kBeats = window.KINGDOMS[pOrg.kingdom].beats === aiOrg.kingdom;
    const mBeats = window.MBTI_TYPES[G.player.mbti.type].beats === G.ai.mbti.type;
    if (kBeats && mBeats) {
      el.textContent = t('counterBoth');
      el.className = 'px-3 py-1 rounded-full border-2 border-slate-900 bg-amber-300 text-slate-900 text-[11px] font-black shadow-[2px_2px_0_#111827]';
    } else if (kBeats) {
      el.textContent = t('counterUp15');
      el.className = 'px-3 py-1 rounded-full border-2 border-slate-900 bg-emerald-300 text-slate-900 text-[11px] font-black shadow-[2px_2px_0_#111827]';
    } else if (mBeats) {
      el.textContent = t('counterUp12');
      el.className = 'px-3 py-1 rounded-full border-2 border-slate-900 bg-violet-300 text-slate-900 text-[11px] font-black shadow-[2px_2px_0_#111827]';
    } else {
      el.textContent = 'VS';
      el.className = 'font-manga-display px-4 py-1 rounded-full border-2 border-slate-900 bg-white text-slate-900 text-base shadow-[2px_2px_0_#111827]';
    }
  }

  function renderStatusHtml(o) {
    let html = '';
    if (o.status.shield > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-sky-200 text-sky-950 text-[10px] font-black">🛡 ${t('shieldTag')} ${o.status.shield}</span>`;
    }
    if (o.status.overcharge > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-amber-300 text-slate-900 text-[10px] font-black">⚡ ${t('overchargeTag')}</span>`;
    }
    if (o.status.regen > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-emerald-200 text-emerald-950 text-[10px] font-black">💚 ${t('regenTag')} ${o.status.regen}</span>`;
    }
    if (o.status.burn > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-orange-300 text-orange-950 text-[10px] font-black">🔥 ${t('burnTag')} ${o.status.burn}</span>`;
    }
    if (o.status.bleed > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-rose-200 text-rose-900 text-[10px] font-black">🩸 ${t('bleedTag')} ${o.status.bleed}</span>`;
    }
    if (o.status.weaken > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-purple-200 text-purple-900 text-[10px] font-black">📉 ${t('weakenTag')} ${o.status.weaken}</span>`;
    }
    if (o.status.weakenImmune > 0) {
      html += `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-emerald-200 text-emerald-900 text-[10px] font-black">🛡 ${t('immuneTag')}</span>`;
    }
    return html;
  }

  function getSkillTagsHtml(s) {
    const pills = [];
    if (s.multiHit) pills.push(`<span class="px-1 py-0.2 rounded bg-amber-300 border border-slate-900/50 text-[8.5px] font-black text-slate-900">${s.multiHit}-HIT</span>`);
    if (s.pierce) pills.push(`<span class="px-1 py-0.2 rounded bg-cyan-200 border border-slate-900/50 text-[8.5px] font-black text-cyan-950">PIERCE</span>`);
    if (s.overcharge) pills.push(`<span class="px-1 py-0.2 rounded bg-yellow-200 border border-slate-900/50 text-[8.5px] font-black text-amber-900">×1.4</span>`);
    if (s.shield) pills.push(`<span class="px-1 py-0.2 rounded bg-sky-200 border border-slate-900/50 text-[8.5px] font-black text-sky-900">🛡+${s.shield}</span>`);
    if (s.burn) pills.push(`<span class="px-1 py-0.2 rounded bg-orange-200 border border-slate-900/50 text-[8.5px] font-black text-orange-900">🔥${s.burn}T</span>`);
    if (s.regen) pills.push(`<span class="px-1 py-0.2 rounded bg-emerald-200 border border-slate-900/50 text-[8.5px] font-black text-emerald-900">💚${s.regen}T</span>`);
    if (s.drawCards) pills.push(`<span class="px-1 py-0.2 rounded bg-indigo-200 border border-slate-900/50 text-[8.5px] font-black text-indigo-900">+${s.drawCards} CARD</span>`);
    if (s.stealAtp || s.stealMat) pills.push(`<span class="px-1 py-0.2 rounded bg-fuchsia-200 border border-slate-900/50 text-[8.5px] font-black text-fuchsia-900">STEAL</span>`);
    return pills.join('');
  }

  function renderPlasmidsHtml(o) {
    return o.plasmids.map((p) => `<span class="px-1.5 py-0.5 rounded border border-slate-900 bg-cyan-100 text-slate-900 text-[9px] font-mono-lab font-bold">${p}</span>`).join('');
  }

  function renderSkills(org) {
    const cont = document.getElementById('p-skills');
    cont.innerHTML = '';
    if (!org) return;
    const anyNonRepeatAffordable = org.skills.some((s, i) => {
      let cm = s.cost.mat;
      if (G.player.mbti.type === 'SP' && org.kingdom === 'Fungi') cm = Math.max(0, cm - 1);
      return i !== org.lastSkillIdx && G.player.res.atp >= s.cost.atp && G.player.res.mat >= cm;
    });
    org.skills.forEach((s, idx) => {
      let costMat = s.cost.mat;
      if (G.player.mbti.type === 'SP' && org.kingdom === 'Fungi') {
        costMat = Math.max(0, costMat - 1);
      }
      const canAfford = G.player.res.atp >= s.cost.atp && G.player.res.mat >= costMat;
      const isRepeatCd = (idx === org.lastSkillIdx) && anyNonRepeatAffordable;
      const disabled = G.turn !== 'player' || !canAfford || isRepeatCd || G.screen === 'end';
      const preview = calcSkillPreview(G.player, G.ai, s);
      const dmgLabel = preview.hits > 1 ? `${preview.perHitDmg}×${preview.hits}` : `${preview.finalDmg}`;

      const fxFile = FX_BG_MAP[s.fx] || 'slash';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = disabled;
      btn.className = `manga-btn w-full text-left px-2 py-2 rounded-xl flex items-center gap-2.5 ${disabled ? 'bg-slate-200' : 'bg-white hover:bg-amber-50'}`;
      btn.innerHTML = `
        <img src="assets/fx/${fxFile}.jpg" alt="${fxFile}" class="w-14 h-14 rounded-lg border-2 border-slate-900 object-cover shrink-0 bg-slate-900 shadow-[2px_2px_0_#111827]"/>
        <div class="min-w-0 flex-1 flex flex-col justify-between gap-1">
          <div class="flex items-start justify-between gap-1.5 w-full">
            <span class="text-[11px] font-black text-slate-900 leading-tight">${G.lang === 'zh' ? s.zh : s.en}</span>
            <div class="shrink-0 font-mono-lab text-[10px] font-black flex items-center gap-1">
              ${isRepeatCd ? `<span class="px-1 py-0.5 rounded bg-slate-700 text-amber-300 border border-slate-900 text-[9px]">↻1T</span>` : ''}
              ${s.cost.atp > 0 ? `<span class="px-1 py-0.5 rounded bg-amber-200 border border-slate-900 text-slate-900">⚡${s.cost.atp}</span>` : ''}
              ${costMat > 0 ? `<span class="px-1 py-0.5 rounded bg-emerald-200 border border-slate-900 text-slate-900">🧪${costMat}</span>` : ''}
              ${s.cost.atp === 0 && costMat === 0 ? `<span class="px-1 py-0.5 rounded bg-cyan-200 border border-slate-900 text-slate-900">${t('freeLbl')}</span>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-1 flex-wrap">
            ${s.dmgBase ? `<span class="text-[9px] font-mono-lab font-black px-1 py-0.2 rounded bg-rose-100 border border-slate-900/40 text-rose-800">${t('estDmg')}: ${dmgLabel}</span>` : ''}
            ${getSkillTagsHtml(s)}
          </div>
          <div class="text-[9.5px] text-slate-600 leading-tight">${G.lang === 'zh' ? s.descZh : s.descEn}</div>
        </div>
      `;
      if (!disabled) {
        btn.onclick = () => {
          useAttack(G.player, G.ai, s, costMat, idx);
          endTurn();
        };
      }
      cont.appendChild(btn);
    });
  }

  function renderSlots() {
    const cont = document.getElementById('p-slots');
    cont.innerHTML = '';
    G.player.slots.forEach((slot, idx) => {
      const selCard = G.selHandIdx !== null ? G.player.hand[G.selHandIdx] : null;
      const isActive = G.turn === 'player' && selCard && canEquip(slot, selCard);
      const el = document.createElement('div');
      el.className = `plasmid-slot flex-1 ${slot.length > 0 ? 'is-filled' : ''} ${isActive ? 'can-equip' : ''}`;

      if (slot.length === 0) {
        el.innerHTML = `
          <div class="text-[10px] font-mono-lab font-bold text-slate-500">SLOT ${idx + 1}</div>
          <div class="text-[11px] font-black text-center ${isActive ? 'text-sky-700' : 'text-slate-400'}">${isActive ? t('clickToEquip') : t('emptyPlasmidSlot')}</div>
          <div class="text-[9px] text-center font-mono-lab text-slate-400">[B]→[P]→[G×3~4]→[T]</div>
        `;
      } else {
        const cap = slot[0].cap || 3;
        const gCount = slot.filter((c) => c.type === 'G').length;
        const activeOrg = G.player.roster[G.player.activeIdx];
        let effDomain = (activeOrg && activeOrg.domain) || 'prokaryote';
        if (activeOrg && activeOrg.id === 'phage') effDomain = 'prokaryote';
        else if (activeOrg && (activeOrg.id === 'lenti' || activeOrg.id === 'aav')) effDomain = 'eukaryote';
        const hasMismatch = slot.some((c) => (c.type === 'B' || c.type === 'P' || c.type === 'T') && c.hostDomain && c.hostDomain !== 'universal' && c.hostDomain !== effDomain);
        const gIds = new Set(slot.filter((c) => c.type === 'G').map((g) => g.id));
        const hasCombo = (gIds.has('G_CAS9') && gIds.has('G_HEAL')) || (gIds.has('G_GFP') && (gIds.has('G_MCHERRY') || gIds.has('G_LUC'))) || (gIds.has('G_AMP') && (gIds.has('G_INS') || gIds.has('G_TOX') || gIds.has('G_CAS9'))) || (gIds.has('G_INS') && gIds.has('G_HEAL'));
        const canEject = G.turn === 'player' && !G.turnData.ejected;
        el.innerHTML = `
          <div class="flex items-center justify-between text-[9px] font-mono-lab font-bold text-slate-600 mb-1 gap-1">
            <span>SLOT ${idx + 1}</span>
            <span class="${hasMismatch ? 'text-rose-700' : 'text-emerald-700'} font-black">${hasMismatch ? t('compatWarn') : t('compatOk')}</span>
            <span>G:${gCount}/${cap}</span>
          </div>
          <div class="flex flex-col gap-0.5">
            ${slot.map((c) => `
              <div class="text-[9px] font-black px-1.5 py-0.5 rounded border border-slate-900 truncate card-type-${c.type}" style="background: var(--card-tint);">
                [${c.type}] ${G.lang === 'zh' ? c.zh : c.en}
              </div>
            `).join('')}
          </div>
          ${hasCombo ? `<div class="text-[9px] font-black text-center text-emerald-700 mt-0.5">${t('comboReady')}</div>` : ''}
          ${isActive ? `<div class="text-[9px] font-black text-center text-sky-700 mt-0.5">${t('clickToEquip')}</div>` : ''}
          ${canEject ? `<button type="button" onclick="event.stopPropagation(); ejectSlot(${idx})" class="mt-1 w-full py-0.5 rounded border border-slate-900/40 bg-slate-100 hover:bg-rose-100 text-[8.5px] font-black text-slate-700">${t('ejectBtn')}</button>` : ''}
        `;
      }
      if (isActive) el.onclick = () => tryEquip(idx);
      cont.appendChild(el);
    });
  }

  function renderHand() {
    const cont = document.getElementById('p-hand');
    cont.innerHTML = '';
    G.player.hand.forEach((c, idx) => {
      const isSel = G.selHandIdx === idx;
      const isAct = c.type === 'R' || c.type === 'E';
      const cardEl = document.createElement('div');
      cardEl.className = `manga-card card-type-${c.type} ${isSel ? 'is-selected' : ''}`;
      cardEl.innerHTML = `
        <div class="card-art-window">
          <img src="${c.img}" alt="${c.en}" onerror="imgFallback(this, '${c.id}')"/>
          <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded border border-slate-900 text-[9px] font-mono-lab font-black text-white" style="background: var(--card-accent);">[${c.type}]</span>
        </div>
        <div class="p-1.5 flex-1 flex flex-col justify-between bg-[#fffdf8]">
          <div>
            <div class="text-[10px] font-black text-slate-900 leading-tight truncate">${G.lang === 'zh' ? c.zh : c.en}</div>
            <div class="text-[8.5px] text-slate-600 leading-snug mt-0.5 line-clamp-3">${G.lang === 'zh' ? c.descZh : c.descEn}</div>
          </div>
          <div class="text-[8.5px] font-black text-center py-0.5 rounded border border-slate-900/30" style="background: var(--card-tint); color: var(--card-accent);">
            ${isAct ? `⚡ ${t('clickToCast')}` : `[${c.type}]`}
          </div>
        </div>
      `;
      cardEl.onclick = () => {
        if (G.turn !== 'player' || G.screen === 'end') return;
        if (isAct) {
          if (window.SFX) window.SFX.play(c.type === 'E' ? 'superEffective' : 'heal');
          const ctx = makeEffectContext();
          c.effect(G.player, G.ai, ctx);
          if (G.player.mbti && G.player.mbti.id === 'ENTP') {
            dealDmg(G.ai, 4, true, { fx: 'pierce' });
          }
          G.player.hand.splice(idx, 1);
          G.selHandIdx = null;
          const cardFx = c.id === 'E_CRISPR' ? 'pierce' : c.id === 'E_NUKE' ? 'nuke' : c.id === 'R_OVERDRIVE' ? 'overcharge' : 'energy';
          showMangaCutIn(c.img, G.lang === 'zh' ? c.zh : c.en, G.lang === 'zh' ? c.descZh : c.descEn, c.sfx || 'ACTION!!', false, '', cardFx);
          logSys(G.lang === 'zh' ? `發動卡牌：${c.zh}` : `Played card: ${c.en}`);
          checkDeath(G.ai);
          checkDeath(G.player);
          updateBattleUI();
        } else {
          if (window.SFX) window.SFX.play('click');
          G.selHandIdx = G.selHandIdx === idx ? null : idx;
          updateBattleUI();
        }
      };
      cont.appendChild(cardEl);
    });
  }

  // ---------------- PLASMID WORKBENCH ----------------
  function canEquip(slot, card) {
    if (!card) return false;
    const len = slot.length;
    if (len === 0) return card.type === 'B';
    if (len === 1) return card.type === 'P';
    if (len >= 2) {
      const cap = slot[0].cap || 3;
      const gCount = slot.filter((c) => c.type === 'G').length;
      if (card.type === 'G') return gCount < cap;
      if (card.type === 'T') return gCount > 0;
    }
    return false;
  }

  function tryEquip(slotIdx) {
    const c = G.player.hand[G.selHandIdx];
    if (!c) return;
    if (window.SFX) window.SFX.play('equip');
    G.player.slots[slotIdx].push(c);
    G.player.hand.splice(G.selHandIdx, 1);
    G.selHandIdx = null;
    logSys(G.lang === 'zh' ? `裝入質粒組件：${c.zh}` : `Equipped part: ${c.en}`);
    if (c.type === 'T') {
      resolvePlasmid(G.player, slotIdx, false);
    } else {
      updateBattleUI();
    }
  }

  function evaluateRecombinantPlasmid(slot, org, statsSummary) {
    const vec = slot.find((c) => c.type === 'B');
    const prom = slot.find((c) => c.type === 'P');
    const genes = slot.filter((c) => c.type === 'G');
    const term = slot.find((c) => c.type === 'T');

    const totalBp = slot.reduce((acc, c) => acc + (c.bp || 0), 0);
    const geneStr = genes.length ? genes.map((g) => g.shortCode || g.id).join('-') : 'MCS';
    const constructName = `${vec.shortCode || vec.id}::${prom.shortCode || prom.id}-${geneStr}-${term.shortCode || term.id}`;

    // Determine effective host machinery domain (Phage uses bacterial host; Lenti/AAV9 use eukaryotic host)
    let effDomain = org.domain || 'prokaryote';
    if (org.id === 'phage') effDomain = 'prokaryote';
    else if (org.id === 'lenti' || org.id === 'aav') effDomain = 'eukaryote';

    // 1. Host-Part Compatibility (max 25)
    let hostScore = 1;
    const mismatches = [];
    [vec, prom, term].forEach((part) => {
      const hd = part.hostDomain || 'universal';
      if (hd === 'universal' || hd === effDomain) {
        hostScore += 8;
      } else {
        hostScore += 3;
        mismatches.push(part);
      }
    });
    const hostNoteZh = mismatches.length === 0
      ? `所有調控元件與 ${org.latin}（${effDomain === 'prokaryote' ? '原核' : '真核'}轉錄／轉譯系統）完全相容！`
      : `偵測到跨界元件（${mismatches.map((m) => m.shortCode || m.zh).join('、')}）與 ${org.latin} 存在原核／真核啟動或複製差異，建議搭配穿梭載體或對應宿主元件。`;
    const hostNoteEn = mismatches.length === 0
      ? `All backbone/promoter/terminator parts match ${org.latin} (${effDomain} machinery) cleanly!`
      : `Cross-domain mismatch on ${mismatches.map((m) => m.shortCode || m.en).join(', ')} for ${org.latin}; consider matching host-specific elements or a Shuttle Vector.`;

    // 2. Transcriptional Architecture (max 25)
    const txScore = Math.min(25, ((vec.tier || 1) * 3) + ((prom.tier || 1) * 3) + ((term.tier || 1) * 3) + 1);
    const txNoteZh = `採用 ${prom.shortCode} 啟動子驅動轉錄並由 ${term.shortCode} 終止，搭配 ${vec.shortCode} 骨架（理論容量 ${vec.cap || 3} 基因）。`;
    const txNoteEn = `Transcription driven by ${prom.shortCode} and terminated at ${term.shortCode} on ${vec.shortCode} (Cap: ${vec.cap || 3} genes).`;

    // 3. Operon Synergy & Metabolic Load (max 25)
    const gIds = new Set(genes.map((g) => g.id));
    const combos = [];
    let comboPts = 0;
    if (gIds.has('G_CAS9') && gIds.has('G_HEAL')) {
      comboPts += 6;
      combos.push({
        zh: '🔬 CRISPR-HDR 精準編輯套組（SpCas9 + 修復酶）：雙鏈切割耦合高保真同源修復！',
        en: '🔬 CRISPR-HDR Precision Kit (SpCas9 + Repair Enzyme): DSB coupled with high-fidelity repair!'
      });
    }
    if (gIds.has('G_GFP') && (gIds.has('G_MCHERRY') || gIds.has('G_LUC'))) {
      comboPts += 5;
      combos.push({
        zh: '🌈 雙通道光學報告電路（GFP + mCherry/Luc）：支援多靶點定量與冷光校正！',
        en: '🌈 Dual-Channel Optical Reporter (GFP + mCherry/Luc): Multiplexed ratiometric readout!'
      });
    }
    if (gIds.has('G_AMP') && (gIds.has('G_INS') || gIds.has('G_TOX') || gIds.has('G_CAS9'))) {
      comboPts += 5;
      combos.push({
        zh: '🛡️ 抗性篩選穩定表達盒（AmpR + 功效載荷）：有效防止高表達負荷下的質粒丟失！',
        en: '🛡️ Selection-Stabilized Expression Cassette (AmpR + Payload): Prevents plasmid loss under metabolic load!'
      });
    }
    if (gIds.has('G_INS') && gIds.has('G_HEAL')) {
      comboPts += 5;
      combos.push({
        zh: '💉 醫療級合成代謝修復操縱子（Insulin + 修復酶）：兼具合成代謝與基因組穩態保護！',
        en: '💉 Therapeutic Anabolic Operon (Insulin + Repair Enzyme): Combines metabolic recovery with DNA stability!'
      });
    }
    const operonScore = Math.min(25, 10 + genes.length * 3 + comboPts);
    const loadZh = genes.length >= 3
      ? `串聯 ${genes.length} 個目的基因（多順反子操縱子），代謝負荷較高但功能高度整合。`
      : `串聯 ${genes.length} 個目的基因，細胞代謝負荷輕微、表達穩定度高。`;
    const loadEn = genes.length >= 3
      ? `${genes.length}-gene polycistronic operon: higher metabolic load offset by strong functional integration.`
      : `${genes.length}-gene cassette: low metabolic burden with high expression stability.`;

    // 4. Functional Payload & Yield (max 25)
    const rawPower = statsSummary.atk * 2.1 + statsSummary.maxHp * 0.35 + statsSummary.res * 2.5 + genes.length * 2;
    const yieldScore = Math.max(10, Math.min(25, Math.round(rawPower)));
    const yieldNoteZh = `累計永久增益：ATK +${statsSummary.atk}、MaxHP +${statsSummary.maxHp}、即時能量補給 +${statsSummary.res}。`;
    const yieldNoteEn = `Net permanent gains: ATK +${statsSummary.atk}, MaxHP +${statsSummary.maxHp}, Resource surge +${statsSummary.res}.`;

    const totalScore = Math.min(100, hostScore + txScore + operonScore + yieldScore);
    let grade = 'C';
    let gradeColor = '#64748b';
    if (totalScore >= 92) { grade = 'S+'; gradeColor = '#f59e0b'; }
    else if (totalScore >= 80) { grade = 'S'; gradeColor = '#10b981'; }
    else if (totalScore >= 70) { grade = 'A'; gradeColor = '#0284c7'; }
    else if (totalScore >= 58) { grade = 'B'; gradeColor = '#7c3aed'; }

    return {
      constructName,
      totalBp,
      org,
      effDomain,
      parts: [...slot],
      rubrics: [
        { titleKey: 'rubricHost', score: hostScore, noteZh: hostNoteZh, noteEn: hostNoteEn, color: '#0284c7' },
        { titleKey: 'rubricTx', score: txScore, noteZh: txNoteZh, noteEn: txNoteEn, color: '#d97706' },
        { titleKey: 'rubricOperon', score: operonScore, noteZh: loadZh, noteEn: loadEn, color: '#7c3aed' },
        { titleKey: 'rubricYield', score: yieldScore, noteZh: yieldNoteZh, noteEn: yieldNoteEn, color: '#10b981' }
      ],
      combos,
      totalScore,
      grade,
      gradeColor,
      peerBonus: totalScore >= 85,
      statsSummary
    };
  }

  function buildPlasmidSvgMap(report) {
    const cx = 105, cy = 105, r = 74;
    const total = Math.max(1, report.totalBp);
    const palette = {
      B: '#475569',
      P: '#f59e0b',
      G: ['#2563eb', '#10b981', '#9333ea', '#e11d48'],
      T: '#dc2626'
    };

    let angle = -90;
    let geneIdx = 0;
    const arcs = report.parts.map((part) => {
      // Give small regulatory parts a minimum visual arc so they are clearly visible on the map
      const rawFrac = (part.bp || 100) / total;
      const minDeg = part.type === 'B' ? 95 : 22;
      const span = Math.max(minDeg, rawFrac * 360);
      return { part, span };
    });
    const sumSpan = arcs.reduce((s, a) => s + a.span, 0);

    const paths = arcs.map((item) => {
      const deg = (item.span / sumSpan) * 360;
      const startRad = (angle * Math.PI) / 180;
      const endRad = ((angle + deg - 3) * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);
      const largeArc = deg - 3 > 180 ? 1 : 0;
      let stroke = palette[item.part.type] || '#334155';
      if (item.part.type === 'G') {
        stroke = palette.G[geneIdx % palette.G.length];
        geneIdx++;
      }
      const midRad = ((angle + deg / 2) * Math.PI) / 180;
      const lx = cx + (r + 18) * Math.cos(midRad);
      const ly = cy + (r + 18) * Math.sin(midRad);
      angle += deg;
      return `
        <path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="14" stroke-linecap="butt"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-family="monospace" font-size="8.5" font-weight="bold" fill="#111827" text-anchor="middle" dominant-baseline="middle">${item.part.shortCode || item.part.type}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 210 210" class="w-44 h-44 mx-auto shrink-0">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="16"/>
        ${paths}
        <circle cx="${cx}" cy="${cy}" r="42" fill="#fffdf8" stroke="#111827" stroke-width="2.5"/>
        <text x="${cx}" y="${cy - 6}" font-family="monospace" font-size="11" font-weight="bold" fill="#111827" text-anchor="middle">${report.totalBp} bp</text>
        <text x="${cx}" y="${cy + 10}" font-family="monospace" font-size="9" font-weight="bold" fill="#0284c7" text-anchor="middle">(${(report.totalBp / 1000).toFixed(2)} kb)</text>
      </svg>
    `;
  }

  function renderPlasmidReport() {
    const r = G.lastReport;
    const body = document.getElementById('report-body');
    if (!r || !body) return;
    const zh = G.lang === 'zh';

    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center manga-panel-sm p-3 bg-white">
        <div class="sm:col-span-5 flex flex-col items-center">
          ${buildPlasmidSvgMap(r)}
        </div>
        <div class="sm:col-span-7 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-[10px] font-black uppercase text-slate-500">${t('constructNameLbl')}</div>
              <div class="font-mono-lab text-xs sm:text-sm font-black text-slate-900 break-all">${r.constructName}</div>
            </div>
            <div class="px-3 py-1.5 rounded-xl border-2 border-slate-900 text-center shadow-[3px_3px_0_#111827] shrink-0" style="background:${r.gradeColor}; color:#fff;">
              <div class="text-[9px] font-black uppercase">${t('scoreLbl')}</div>
              <div class="font-manga-display text-2xl leading-none">${r.grade}</div>
              <div class="font-mono-lab text-[10px] font-bold">${r.totalScore}/100</div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-2 rounded-lg border border-slate-900/25 bg-slate-50">
              <div class="text-[10px] font-bold text-slate-500">${t('hostChassisLbl')}</div>
              <div class="font-black text-slate-900 truncate">${zh ? r.org.zh : r.org.en}</div>
              <div class="text-[10px] italic text-slate-600 truncate">${r.org.latin || ''}</div>
            </div>
            <div class="p-2 rounded-lg border border-slate-900/25 bg-slate-50">
              <div class="text-[10px] font-bold text-slate-500">${t('constructSizeLbl')}</div>
              <div class="font-mono-lab font-black text-slate-900">${r.totalBp.toLocaleString()} bp</div>
              <div class="text-[10px] font-mono-lab text-sky-700">${(r.totalBp / 1000).toFixed(2)} kb · ${r.parts.length} parts</div>
            </div>
          </div>
          ${r.peerBonus ? `<div class="p-2 rounded-lg border-2 border-slate-900 bg-amber-200 text-xs font-black text-slate-900">${t('peerReviewBonus')}</div>` : ''}
        </div>
      </div>

      ${r.combos.length > 0 ? `
        <div class="manga-panel-sm p-3 bg-emerald-50 space-y-1">
          <div class="text-xs font-black text-emerald-900">✨ ${t('comboDetectedLbl')}</div>
          ${r.combos.map((c) => `<div class="text-xs font-bold text-slate-800">${zh ? c.zh : c.en}</div>`).join('')}
        </div>
      ` : ''}

      <div class="manga-panel-sm p-3 bg-white space-y-2.5">
        ${r.rubrics.map((rb) => `
          <div>
            <div class="flex items-center justify-between text-xs font-black mb-1">
              <span class="text-slate-900">${t(rb.titleKey)}</span>
              <span class="font-mono-lab">${rb.score} / 25</span>
            </div>
            <div class="h-2.5 rounded-full bg-slate-200 border border-slate-900 overflow-hidden mb-1">
              <div class="h-full transition-all" style="width:${(rb.score / 25) * 100}%; background:${rb.color};"></div>
            </div>
            <div class="text-[11px] text-slate-600 leading-snug">${zh ? rb.noteZh : rb.noteEn}</div>
          </div>
        `).join('')}
      </div>

      <div class="manga-panel-sm p-3 bg-slate-50 space-y-2">
        <div class="text-xs font-black text-slate-900">🧬 ${t('partBreakdownLbl')}</div>
        <div class="space-y-1.5">
          ${r.parts.map((c) => `
            <div class="p-2 rounded-lg border border-slate-900/25 bg-white flex items-start gap-2.5">
              <img src="${c.img}" alt="${c.en}" onerror="imgFallback(this, '${c.id}')" class="w-10 h-10 rounded-lg border border-slate-900 object-cover shrink-0"/>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-1">
                  <span class="text-xs font-black text-slate-900">[${c.type}] ${zh ? c.zh : c.en}</span>
                  <span class="font-mono-lab text-[10px] font-bold text-slate-600">${c.shortCode || c.id} · ${c.bp || 0} bp</span>
                </div>
                <div class="text-[11px] font-bold text-indigo-800 mt-0.5">${zh ? c.descZh : c.descEn}</div>
                <div class="text-[10.5px] text-slate-600 mt-0.5">${zh ? (c.bioNoteZh || '') : (c.bioNoteEn || '')}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.ejectSlot = function (slotIdx) {
    if (G.turn !== 'player' || G.turnData.ejected || G.screen === 'end') return;
    const slot = G.player.slots[slotIdx];
    if (!slot || slot.length === 0) return;
    if (window.SFX) window.SFX.play('click');
    const popped = slot.pop();
    if (G.player.hand.length < 7) G.player.hand.push(popped);
    G.turnData.ejected = true;
    logSys(G.lang === 'zh' ? `拆解組件：${popped.zh}` : `Ejected part: ${popped.en}`);
    updateBattleUI();
  };

  function resolvePlasmid(side, slotIdx, isBurst) {
    const slot = side.slots[slotIdx];
    if (isBurst) {
      if (!slot.find((c) => c.type === 'P')) slot.push({ ...window.CARDS.P_LAC });
      if (!slot.find((c) => c.type === 'T')) slot.push({ ...window.CARDS.T_STD });
    }
    const org = side.roster[side.activeIdx];
    const tags = [];
    const beforeAtk = org.atk;
    const beforeMaxHp = org.maxHp;
    const beforeRes = side.res.atp + side.res.mat;

    slot.forEach((c) => {
      if (c.onComplete) c.onComplete(org, side);
      if (c.stat) {
        org.atk += c.stat.atk || 0;
        if (c.stat.hp) {
          org.maxHp += c.stat.hp;
          org.hp += c.stat.hp;
        }
      }
      if (c.type === 'G') tags.push(G.lang === 'zh' ? c.zh : c.en);
    });

    const statsSummary = {
      atk: Math.max(0, org.atk - beforeAtk),
      maxHp: Math.max(0, org.maxHp - beforeMaxHp),
      res: Math.max(0, (side.res.atp + side.res.mat) - beforeRes)
    };

    const report = evaluateRecombinantPlasmid(slot, org, statsSummary);
    if (side.mbti && side.mbti.id === 'INTJ') org.atk += 1;
    if (side.mbti && side.mbti.id === 'INFP') healOrg(side, 10);
    if (side.mbti && side.mbti.id === 'ISTP' && slot.filter((c) => c.type === 'G').length >= 2) org.atk += 2;
    if (report.peerBonus) {
      side.res.atp = Math.min(10, side.res.atp + 1);
      side.res.mat = Math.min(10, side.res.mat + 1);
    }

    org.plasmids.push(tags.length ? `[${tags.join('+')} · ${report.grade}]` : `[Plasmid · ${report.grade}]`);
    side.slots[slotIdx] = [];

    if (window.SFX) window.SFX.play((report.grade === 'S+' || report.grade === 'S') ? 'gradeS' : 'plasmidComplete');
    triggerAnim(side, 'anim-heal');
    showFxOnSide(side, 'energy');

    if (side === G.player) {
      G.lastReport = report;
      renderPlasmidReport();
      document.getElementById('modal-report').classList.remove('hidden');
    }
    updateBattleUI();
  }

  window.closeReport = function () {
    document.getElementById('modal-report').classList.add('hidden');
  };

  // ---------------- COMBAT ACTIONS ----------------
  function useAttack(atkSide, defSide, skill, overrideMat, skillIdx = -1) {
    atkSide.res.atp -= skill.cost.atp;
    atkSide.res.mat -= (overrideMat !== undefined ? overrideMat : skill.cost.mat);

    const aOrg = atkSide.roster[atkSide.activeIdx];
    const dOrg = defSide.roster[defSide.activeIdx];
    if (skillIdx >= 0) aOrg.lastSkillIdx = skillIdx;
    const isAi = atkSide === G.ai;
    const tagline = G.lang === 'zh' ? (skill.taglineZh || '') : (skill.taglineEn || '');

    triggerAnim(atkSide, isAi ? 'anim-atk-ai' : 'anim-atk');
    showMangaCutIn(
      aOrg.img,
      G.lang === 'zh' ? aOrg.zh : aOrg.en,
      G.lang === 'zh' ? skill.zh : skill.en,
      skill.sfx || 'ATTACK!!',
      isAi,
      tagline,
      skill.fx || ''
    );
    logSys(G.lang === 'zh' ? `${aOrg.zh} 發動【${skill.zh}】！` : `${aOrg.en} used ${skill.en}!`);

    setTimeout(() => {
      if (G.screen === 'end') return;
      let totalDealt = 0;

      if (skill.dmgBase) {
        const preview = calcSkillPreview(atkSide, defSide, skill);
        const isSuper = preview.fKingdom > 1 || preview.fMbti > 1;
        if (preview.fOver > 1) aOrg.status.overcharge = 0;
        if (preview.fTag > 1) aOrg.status.tagInBoost = 0;

        if (isSuper || (skill.dmgBase >= 25) || preview.hits > 1) {
          triggerArenaShake();
        }
        if (window.SFX) window.SFX.play(isSuper ? 'superEffective' : 'attack');

        if (preview.hits > 1) {
          for (let h = 0; h < preview.hits; h++) {
            setTimeout(() => {
              if (G.screen === 'end' || dOrg.hp <= 0) return;
              const dealt = dealDmg(defSide, preview.perHitDmg, false, { pierce: !!skill.pierce, fx: skill.fx || 'flurry', yOffset: -6 + h * 18 });
              totalDealt += dealt;
              if (h === preview.hits - 1) {
                checkDeath(defSide);
                updateBattleUI();
              }
            }, h * 140);
          }
        } else {
          totalDealt = dealDmg(defSide, preview.finalDmg, false, { pierce: !!skill.pierce, fx: skill.fx || 'slash' });
        }

        if (isSuper) {
          logSys(G.lang === 'zh' ? `💥 屬性克制！總傷害 ${preview.finalDmg}！` : `💥 Counter Hit! ${preview.finalDmg} total damage!`);
        }
        if (skill.lifesteal) {
          const healed = Math.floor(preview.finalDmg * skill.lifesteal);
          healOrg(atkSide, healed);
        }
      } else {
        if (window.SFX) window.SFX.play(skill.heal || skill.regen ? 'heal' : 'equip');
        showFxOnSide(atkSide, skill.fx || 'energy');
      }

      if (skill.heal) healOrg(atkSide, skill.heal);
      if (skill.shield) {
        const bonusSh = (atkSide.mbti && atkSide.mbti.id === 'ISFJ') ? 4 : 0;
        const beforeSh = aOrg.status.shield;
        aOrg.status.shield = Math.min(MAX_SHIELD, aOrg.status.shield + skill.shield + bonusSh);
        const gainedSh = aOrg.status.shield - beforeSh;
        showFxOnSide(atkSide, 'shield');
        showDmgPopup(atkSide, gainedSh > 0 ? `+🛡${gainedSh}` : `🛡MAX`, 'bg-sky-300 text-slate-900', -6);
      }
      if (skill.regen) aOrg.status.regen = Math.max(aOrg.status.regen, skill.regen);
      if (skill.overcharge) {
        aOrg.status.overcharge = 1;
        showFxOnSide(atkSide, 'overcharge');
      }
      if (skill.clearSelfWeaken) aOrg.status.weaken = 0;
      if (skill.giveAtp) atkSide.res.atp = Math.min(10, atkSide.res.atp + skill.giveAtp);
      if (skill.giveMat) atkSide.res.mat = Math.min(10, atkSide.res.mat + skill.giveMat);
      if (skill.drawCards) {
        for (let d = 0; d < skill.drawCards; d++) drawCard(atkSide);
        if (atkSide === G.player && atkSide.mbti && atkSide.mbti.id === 'INTP' && !G.turnData.intpMat) {
          atkSide.res.mat = Math.min(10, atkSide.res.mat + 1);
          G.turnData.intpMat = true;
        }
      }
      if (skill.stealAtp) {
        const stolenA = Math.min(defSide.res.atp, skill.stealAtp);
        defSide.res.atp -= stolenA;
        atkSide.res.atp = Math.min(10, atkSide.res.atp + stolenA);
      }
      if (skill.stealMat) {
        const stolenM = Math.min(defSide.res.mat, skill.stealMat);
        defSide.res.mat -= stolenM;
        atkSide.res.mat = Math.min(10, atkSide.res.mat + stolenM);
      }
      if (skill.burn) {
        dOrg.status.burn = Math.max(dOrg.status.burn, skill.burn);
        showFxOnSide(defSide, 'burn');
      }
      if (skill.effect) {
        if (skill.effect.type === 'weaken' && dOrg.status.weakenImmune > 0) {
          logSys(G.lang === 'zh' ? `${dOrg.zh} 免疫了虛弱效果！` : `${dOrg.en} resisted Weaken!`);
        } else {
          dOrg.status[skill.effect.type] = skill.effect.val;
          if (window.SFX) window.SFX.play('debuff');
        }
      }

      checkDeath(defSide);
      updateBattleUI();
    }, 260);
  }

  function checkDeath(side) {
    const o = side.roster[side.activeIdx];
    if (!o || o.hp > 0) return;

    logSys(G.lang === 'zh' ? `💀 ${o.zh} 倒下了！` : `💀 ${o.en} was neutralized!`, true);
    if (side === G.ai && G.ai.persona) {
      aiTalk(G.lang === 'zh' ? G.ai.persona.koZh : G.ai.persona.koEn);
    }
    const nextIdx = side.roster.findIndex((x) => x.hp > 0);
    if (nextIdx === -1) {
      endGame(side === G.ai);
    } else {
      side.activeIdx = nextIdx;
      const nextOrg = side.roster[nextIdx];
      logSys(G.lang === 'zh' ? `🔄 ${nextOrg.zh} 緊急上場！` : `🔄 ${nextOrg.en} switched in!`);
    }
  }

  function switchOrganism(side, idx) {
    if (side === G.player && G.turn !== 'player') return;
    if (side === G.player && G.turnData.switched) {
      logSys(t('switchLimitLbl'), true);
      return;
    }
    if (!side.roster[idx] || side.roster[idx].hp <= 0 || idx === side.activeIdx) return;
    if (window.SFX) window.SFX.play('click');
    side.activeIdx = idx;
    const incoming = side.roster[idx];
    const opp = side === G.player ? G.ai : G.player;
    const oppOrg = opp.roster[opp.activeIdx];
    if (side.mbti && side.mbti.id === 'ENFJ') healOrg(side, 8);
    if (oppOrg && window.KINGDOMS[incoming.kingdom].beats === oppOrg.kingdom) {
      side.res.atp = Math.min(10, side.res.atp + 1);
      incoming.status.tagInBoost = 1;
      if (side === G.player) {
        if (window.SFX) window.SFX.play('overcharge');
        showDmgPopup(side, 'TAG-IN! +1ATP', 'bg-amber-300 text-slate-900', -8);
        logSys(t('tagInBreak'));
      }
    } else {
      logSys(G.lang === 'zh' ? `陣線切換：${incoming.zh}` : `Switched to ${incoming.en}`);
    }
    if (side === G.player) {
      G.turnData.switched = true;
      G.selHandIdx = null;
    }
    updateBattleUI();
  }

  window.useMbtiSkill = function () {
    if (G.turn !== 'player' || G.player.mbtiCd > 0 || G.screen === 'end') return;
    const skill = window.MBTI_SKILLS[G.player.mbti.skill];
    const school = window.MBTI_TYPES[G.player.mbti.type];
    const ok = skill.effect(G.player, G.ai, makeEffectContext());
    if (ok === false) return;
    if (window.SFX) window.SFX.play('mbtiSkill');
    const mbtiFxMap = { NT: 'cardDraw', NF: 'regen', SJ: 'shield', SP: 'overcharge' };
    showMangaCutIn(G.player.mbti.img || school.img, `${G.player.mbti.id} · ${G.lang === 'zh' ? skill.zh : skill.en}`, G.lang === 'zh' ? skill.descZh : skill.descEn, skill.sfx, false, '', mbtiFxMap[G.player.mbti.type] || 'overcharge');
    if (G.player.mbti.id === 'ESFP') G.player.res.atp = Math.min(10, G.player.res.atp + 1);
    if (G.player.mbti.id === 'INTP' && G.player.mbti.skill === 'NT_DRAW' && !G.turnData.intpMat) {
      G.player.res.mat = Math.min(10, G.player.res.mat + 1);
      G.turnData.intpMat = true;
    }
    G.player.mbtiCd = 3;
    checkDeath(G.ai);
    updateBattleUI();
  };

  window.recycleHand = function () {
    if (G.turn !== 'player' || G.turnData.recycled || G.screen === 'end') return;
    if (G.selHandIdx !== null && G.player.hand[G.selHandIdx]) {
      G.player.hand.splice(G.selHandIdx, 1);
      drawCard(G.player);
    } else {
      G.player.hand = [];
      drawCard(G.player);
      drawCard(G.player);
      drawCard(G.player);
    }
    G.turnData.recycled = true;
    G.selHandIdx = null;
    updateBattleUI();
  };

  function processUpkeep(side) {
    if (side.mbtiCd > 0) side.mbtiCd--;
    side.res.atp = Math.min(10, side.res.atp + 2);
    side.res.mat = Math.min(10, side.res.mat + 2);
    drawCard(side);
    drawCard(side);

    const o = side.roster[side.activeIdx];
    if (!o || o.hp <= 0) return;

    if (side.mbti.type === 'NF' && o.kingdom === 'Plant') {
      healOrg(side, 10);
    }
    if (side.mbti.id === 'INFJ' && o.hp < o.maxHp * 0.5) healOrg(side, 6);
    if (side.mbti.id === 'ESFJ') healOrg(side, 4);
    const oppSide = side === G.player ? G.ai : G.player;
    const dotBonus = (oppSide.mbti && oppSide.mbti.id === 'ISFP') ? 2 : 0;
    if (o.status.regen > 0) {
      healOrg(side, 10);
      o.status.regen--;
    }
    if (o.status.burn > 0 && o.hp > 0) {
      const bDmg = 6 + dotBonus;
      dealDmg(side, bDmg, true, { fx: 'burn' });
      logSys(G.lang === 'zh' ? `🔥 ${o.zh} 受到 ${bDmg} 點灼燒傷害` : `🔥 ${o.en} took ${bDmg} Burn damage`, true);
      o.status.burn--;
      checkDeath(side);
    }
    if (o.status.bleed > 0 && o.hp > 0) {
      const blDmg = 5 + dotBonus;
      dealDmg(side, blDmg, true, { fx: 'toxin' });
      logSys(G.lang === 'zh' ? `🩸 ${o.zh} 受到 ${blDmg} 點流血傷害` : `🩸 ${o.en} took ${blDmg} Bleed damage`, true);
      o.status.bleed--;
      checkDeath(side);
    }
    if (o.status.shield > 0) {
      const decay = Math.max(5, Math.ceil(o.status.shield * 0.25));
      o.status.shield = Math.max(0, o.status.shield - decay);
    }
    if (o.status.weaken > 0) o.status.weaken--;
    if (o.status.weakenImmune > 0) o.status.weakenImmune--;
  }

  window.endTurn = function () {
    if (G.turn !== 'player' || G.screen === 'end') return;
    G.selHandIdx = null;
    G.turn = 'ai';
    updateBattleUI();
    setTimeout(runAI, 850);
  };

  function passTurnToPlayer() {
    if (G.screen === 'end') return;
    G.round++;
    G.turn = 'player';
    G.turnData = { recycled: false, switched: false, ejected: false, intpMat: false };
    processUpkeep(G.player);
    updateBattleUI();
  }

  function runAI() {
    try {
      if (G.screen === 'end') return;
      processUpkeep(G.ai);
      if (G.screen === 'end') return;

      let acts = 0;
      const aiOrg = G.ai.roster[G.ai.activeIdx];
      const pOrgCur = G.player.roster[G.player.activeIdx];
      if (aiOrg && pOrgCur && (aiOrg.hp < 35 || window.KINGDOMS[pOrgCur.kingdom].beats === aiOrg.kingdom)) {
        let bestIdx = -1;
        let bestScore = -999;
        G.ai.roster.forEach((o, i) => {
          if (o.hp <= 0) return;
          let sc = (o.hp / o.maxHp) * 25;
          if (window.KINGDOMS[o.kingdom].beats === pOrgCur.kingdom) sc += 40;
          if (window.KINGDOMS[pOrgCur.kingdom].beats === o.kingdom) sc -= 30;
          if (o.hp < 35) sc -= 35;
          if (sc > bestScore) { bestScore = sc; bestIdx = i; }
        });
        if (bestIdx !== -1 && bestIdx !== G.ai.activeIdx && (aiOrg.hp < 35 || bestScore >= 30)) {
          switchOrganism(G.ai, bestIdx);
          acts++;
        }
      }

      if (G.ai.mbtiCd === 0 && G.ai.mbti) {
        const skill = window.MBTI_SKILLS[G.ai.mbti.skill];
        const ok = skill.effect(G.ai, G.player, makeEffectContext());
        if (ok !== false) {
          G.ai.mbtiCd = 3;
          acts++;
          checkDeath(G.player);
          if (G.screen === 'end') return;
        }
      }

      let loops = 0;
      let played = true;
      while (played && loops < 5) {
        played = false;
        loops++;
        const spIdx = G.ai.hand.findIndex((c) => {
          if (c.type !== 'R' && c.type !== 'E') return false;
          const myOrg = G.ai.roster[G.ai.activeIdx];
          const oppOrg = G.player.roster[G.player.activeIdx];
          if (c.id === 'R_ATP' && G.ai.res.atp > 6) return false;
          if (c.id === 'R_MAT' && G.ai.res.mat > 6) return false;
          if (c.id === 'R_OVERDRIVE' && !(myOrg && (myOrg.status.weakenImmune > 0 || G.ai.res.atp < 3))) return false;
          if (c.id === 'E_NUKE' && !(myOrg && oppOrg && oppOrg.hp <= 20 && myOrg.hp > 22)) return false;
          return true;
        });
        if (spIdx !== -1) {
          const c = G.ai.hand.splice(spIdx, 1)[0];
          c.effect(G.ai, G.player, makeEffectContext());
          logSys(G.lang === 'zh' ? `敵方發動：${c.zh}` : `AI played: ${c.en}`);
          played = true;
          checkDeath(G.player);
          checkDeath(G.ai);
          if (G.screen === 'end') return;
          continue;
        }
        for (let s = 0; s < 3; s++) {
          const hIdx = G.ai.hand.findIndex((c) => canEquip(G.ai.slots[s], c));
          if (hIdx !== -1) {
            const c = G.ai.hand.splice(hIdx, 1)[0];
            G.ai.slots[s].push(c);
            if (c.type === 'T') {
              resolvePlasmid(G.ai, s, false);
              aiTalk(G.lang === 'zh' ? '質粒轉錄完成，戰力大幅強化！' : 'Plasmid completed—power surging!');
            }
            played = true;
            break;
          }
        }
      }
      updateBattleUI();

      setTimeout(() => {
        try {
          if (G.screen === 'end') return;
          const org = G.ai.roster[G.ai.activeIdx];
          if (!org) {
            passTurnToPlayer();
            return;
          }
          let bestS = null;
          let bestIdx = -1;
          let bestMat = 0;
          let maxScore = -999;
          const oppOrg = G.player.roster[G.player.activeIdx];
          const anyNonRepeat = org.skills.some((s, i) => {
            const cm = (G.ai.mbti.type === 'SP' && org.kingdom === 'Fungi') ? Math.max(0, s.cost.mat - 1) : s.cost.mat;
            return i !== org.lastSkillIdx && G.ai.res.atp >= s.cost.atp && G.ai.res.mat >= cm;
          });
          org.skills.forEach((s, idx) => {
            let costMat = s.cost.mat;
            if (G.ai.mbti.type === 'SP' && org.kingdom === 'Fungi') costMat = Math.max(0, costMat - 1);
            if (idx === org.lastSkillIdx && anyNonRepeat) return;
            if (G.ai.res.atp >= s.cost.atp && G.ai.res.mat >= costMat) {
              const prev = calcSkillPreview(G.ai, G.player, s);
              let sc = prev.finalDmg * 1.25;
              if (oppOrg && prev.finalDmg >= oppOrg.hp + (s.pierce ? 0 : oppOrg.status.shield)) sc += 180;
              if (s.heal) sc += Math.min(org.maxHp - org.hp, s.heal) * 1.1;
              if (s.shield) sc += Math.min(MAX_SHIELD - org.status.shield, s.shield) * (org.hp < org.maxHp * 0.75 ? 0.95 : 0.55);
              if (s.burn && oppOrg && oppOrg.status.burn === 0) sc += s.burn * 5;
              if (s.effect && s.effect.type === 'bleed' && oppOrg && oppOrg.status.bleed === 0) sc += s.effect.val * 4.5;
              if (s.effect && s.effect.type === 'weaken' && oppOrg && oppOrg.status.weaken === 0 && oppOrg.status.weakenImmune === 0) sc += s.effect.val * 5;
              if (s.overcharge && !org.status.overcharge) sc += 13;
              if (s.drawCards) sc += Math.min(7 - G.ai.hand.length, s.drawCards) * 5;
              if (s.giveAtp) sc += Math.min(10 - G.ai.res.atp, s.giveAtp) * 3.5;
              if (s.giveMat) sc += Math.min(10 - G.ai.res.mat, s.giveMat) * 3.0;
              if (s.stealAtp) sc += Math.min(G.player.res.atp, s.stealAtp) * 5;
              if (s.stealMat) sc += Math.min(G.player.res.mat, s.stealMat) * 5;
              if (s.lifesteal) sc += Math.min(org.maxHp - org.hp, Math.floor(prev.finalDmg * s.lifesteal)) * 1.05;
              sc -= (s.cost.atp * 1.1 + costMat * 1.1);
              if (sc > maxScore) {
                maxScore = sc;
                bestS = s;
                bestIdx = idx;
                bestMat = costMat;
              }
            }
          });
          if (bestS) {
            useAttack(G.ai, G.player, bestS, bestMat, bestIdx);
          } else {
            logSys(G.lang === 'zh' ? '敵方資源不足，結束回合。' : 'AI lacks resources and ends turn.');
          }
          setTimeout(passTurnToPlayer, 1000);
        } catch (err) {
          console.error(err);
          passTurnToPlayer();
        }
      }, acts > 0 ? 1150 : 750);
    } catch (err) {
      console.error(err);
      passTurnToPlayer();
    }
  }

  function aiTalk(msg) {
    const b = document.getElementById('ai-speech');
    if (!b) return;
    b.textContent = msg;
    b.classList.add('show');
    clearTimeout(b._timer);
    b._timer = setTimeout(() => b.classList.remove('show'), 4200);
  }

  function endGame(playerWins) {
    G.screen = 'end';
    if (window.SFX) window.SFX.play(playerWins ? 'victory' : 'defeat');
    renderEndModal(playerWins);
    document.getElementById('modal-end').classList.remove('hidden');
  }

  function renderEndModal(playerWins) {
    const isChamp = playerWins && G.gameMode === 'ladder' && G.ladderStage >= 4;
    const hasNext = playerWins && G.gameMode === 'ladder' && G.ladderStage < 4;
    document.getElementById('end-icon').textContent = isChamp ? '👑' : (playerWins ? '🏆' : '💥');
    document.getElementById('end-title').textContent = isChamp ? t('championTitle') : (playerWins ? t('victoryTitle') : t('defeatTitle'));
    document.getElementById('end-title').className = `font-manga-display text-4xl sm:text-5xl mb-2 ${playerWins ? 'text-amber-300' : 'text-rose-400'}`;
    document.getElementById('end-desc').textContent = isChamp ? t('championDesc') : (playerWins ? t('victoryDesc') : t('defeatDesc'));
    const nextBtn = document.getElementById('btn-next-stage');
    if (nextBtn) {
      nextBtn.classList.toggle('hidden', !hasNext);
      if (hasNext) nextBtn.textContent = `${t('nextStageBtn')} (${G.ladderStage + 1}/4)`;
    }
  }

  function logSys(msg, isErr = false) {
    const el = document.getElementById('ui-log');
    if (!el) return;
    el.textContent = msg;
    el.className = `flex-1 mx-2 px-3 py-1 rounded-lg border-2 border-slate-900 text-[11px] font-mono-lab font-bold truncate text-center ${isErr ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-slate-900'}`;
  }

  // ---------------- OFFICIAL BILINGUAL MANUAL ----------------
  window.openManual = function (tabIdx = 0) {
    if (window.SFX) window.SFX.play('click');
    G.manualTab = tabIdx;
    document.getElementById('modal-manual').classList.remove('hidden');
    renderManual();
  };

  window.closeManual = function () {
    document.getElementById('modal-manual').classList.add('hidden');
  };

  window.switchManualTab = function (idx) {
    if (window.SFX) window.SFX.play('click');
    G.manualTab = idx;
    renderManual();
  };

  function renderManual() {
    const tabsEl = document.getElementById('manual-tabs');
    const bodyEl = document.getElementById('manual-body');
    const tabs = t('manualTabs');
    tabsEl.innerHTML = tabs.map((label, idx) => `
      <button type="button" onclick="switchManualTab(${idx})" class="manga-btn px-3 py-1.5 rounded-lg text-xs font-black ${G.manualTab === idx ? 'bg-amber-300 text-slate-900' : 'bg-white text-slate-700'}">
        ${label}
      </button>
    `).join('');

    const zh = G.lang === 'zh';
    if (G.manualTab === 0) {
      bodyEl.innerHTML = `
        <div class="space-y-4 text-sm text-slate-800">
          <div class="manga-panel-sm p-4 bg-amber-50">
            <h3 class="font-black text-base mb-2">${zh ? '1. 遊戲流程與資源系統 (Resources & Turn SOP)' : '1. Resources & Turn SOP'}</h3>
            <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>${zh ? '開局雙方擁有 3 ATP 與 3 MAT（上限各 10 點），並從 152 張牌庫抽取 5 張初始手牌（手牌上限 7 張）。' : 'Both sides start with 3 ATP & 3 MAT (cap 10 each) and 5 starting cards from the 152-card deck (hand limit 7).'}</li>
              <li>${zh ? '回合開始自動補給：科研官技能 CD -1、+2 ATP & +2 MAT、抽 2 張牌、觸發 NF+植物(+10 HP)、結算流血（每回合 5 點真實傷害，層數 -1）與虛弱（層數 -1）。' : 'Start-of-turn upkeep: MBTI CD -1, +2 ATP & +2 MAT, draw 2 cards, NF+Plant (+10 HP), Bleed (5 True DMG, -1), Weaken (-1).'}</li>
              <li>${zh ? '自由行動階段（不結束回合）：打出手牌資源/事件卡、裝入質粒組件、切換備戰區生物、發動 MBTI 主動技（CD 3 回合）、或每回合 1 次「回收重抽」（選牌棄 1 抽 1；不選則棄全手牌抽 3）。' : 'Free actions (do not end turn): play R/E cards, equip plasmid parts, switch Bench organisms, trigger MBTI skill (CD 3), or Recycle & Redraw once per turn.'}</li>
              <li>${zh ? '生物主動技能：施放生物三大招式後將自動結束你的回合；率先擊倒敵方全部 3 隻生物者獲勝！' : 'Organism Skills: Using an organism skill ends your turn. Knock out all 3 enemy organisms to win!'}</li>
            </ul>
          </div>
          <div class="manga-panel-sm p-4 bg-cyan-50">
            <h3 class="font-black text-base mb-2">${zh ? '2. 精準傷害公式與雙重克制鏈 (Exact Damage Math)' : '2. Exact Damage Formula & Counter Chains'}</h3>
            <div class="font-mono-lab text-xs bg-slate-900 text-amber-300 p-3 rounded-lg mb-3">
              ActATK = Weaken ? floor(ATK × 0.7) : ATK<br/>
              FinalDmg = floor((DmgBase + ActATK + SynergyBonus) × F_kingdom × F_mbti)
            </div>
            <p class="text-xs font-bold mb-1">🧬 ${zh ? '五界門克制循環 (×1.5)：細菌 → 植物 → 真菌 → 動物 → 病毒 → 細菌' : 'Kingdom Counter (×1.5): Bacteria → Plant → Fungi → Animal → Virus → Bacteria'}</p>
            <p class="text-xs font-bold mb-1">🧠 ${zh ? '四大學派克制循環 (×1.2)：理性派 NT → 理想派 NF → 護衛派 SJ → 藝術派 SP → 理性派 NT（雙重克制共 ×1.8！）' : 'School Counter (×1.2): NT → NF → SJ → SP → NT (Both stacked = ×1.8!)'}</p>
            <p class="text-xs text-slate-600 mt-2">${zh ? '註：事件卡與科研官主動技造成的真實傷害無視防禦與克制倍率。' : 'Note: True Damage from Event cards & MBTI skills ignores multipliers.'}</p>
          </div>
          <div class="manga-panel-sm p-4 bg-emerald-50">
            <h3 class="font-black text-base mb-2">${zh ? '3. 重組質粒組裝與學術評分系統' : '3. 3-Slot Plasmid Assembly & Academic Grading'}</h3>
            <p class="text-xs sm:text-sm mb-2">${zh ? '每個槽位須遵守線性轉錄順序：[B] 載體骨架 → [P] 啟動子 → [G] 目的基因（標準載體上限 3 個，pUC19 上限 4 個）→ [T] 終止子。放入 [T] 後會立即啟動「重組質粒評鑑報告」（包含質粒圖譜、原核／真核相容性、轉錄架構、操縱子組合與總長 bp 分析，需手動關閉）。' : 'Linear order: [B] Vector → [P] Promoter → [G] Target Genes (up to 3, or 4 on pUC19) → [T] Terminator. Completing a plasmid opens the Academic Plasmid Dossier (circular vector map, host compatibility, transcriptional design, operon combos, and bp size—manual close required).'}</p>
            <p class="text-xs font-bold text-emerald-900">🏆 ${zh ? '同儕審查傑出獎勵：評分達 S / S+（≥ 85 分）額外獲得 +1 ATP 與 +1 MAT！' : 'Peer-Review Excellence: Scoring Grade S or S+ (≥85/100) grants +1 ATP & +1 MAT!'}</p>
          </div>
        </div>
      `;
    } else if (G.manualTab === 1) {
      bodyEl.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${window.ORGANISMS.map((o) => {
            const k = window.KINGDOMS[o.kingdom];
            return `
              <div class="manga-panel-sm p-3 bg-white flex flex-col gap-2">
                <div class="flex items-center gap-3">
                  <img src="${o.img}" alt="${o.en}" onerror="imgFallback(this, '${o.id}')" class="w-20 h-20 rounded-xl border-2 border-slate-900 object-cover shrink-0 shadow-[2px_2px_0_#111827]"/>
                  <div class="min-w-0">
                    <div class="font-black text-sm text-slate-900">${zh ? o.zh : o.en}</div>
                    <div class="text-xs font-mono-lab font-bold text-slate-700">${zh ? k.zh : k.en} | ♥ ${o.hp} | ⚔ ${o.atk}</div>
                    <div class="text-[11px] text-slate-600">${zh ? o.descZh : o.descEn}</div>
                  </div>
                </div>
                <div class="space-y-1 text-[11px]">
                  ${o.skills.map((s, idx) => `
                    <div class="p-1.5 rounded bg-slate-100 border border-slate-900/20">
                      <span class="font-black">${idx + 1}. ${zh ? s.zh : s.en}</span>
                      <span class="font-mono-lab text-[10px] text-amber-700 ml-1">(⚡${s.cost.atp} 🧪${s.cost.mat})</span>:
                      <span class="text-slate-700">${zh ? s.descZh : s.descEn}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (G.manualTab === 2) {
      bodyEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${Object.values(window.MBTI_TYPES).map((s) => `
              <div class="manga-panel-sm school-${s.id} p-3 flex items-center gap-3 bg-white">
                <img src="${s.img}" alt="${s.id}" class="w-20 h-20 rounded-xl border-2 border-slate-900 object-cover shrink-0 shadow-[2px_2px_0_#111827]"/>
                <div>
                  <div class="font-black text-sm" style="color: var(--school-color);">${zh ? s.zh : s.en}</div>
                  <div class="text-xs text-slate-700">${zh ? s.synergyZh : s.synergyEn}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${window.MBTI_ROSTER.map((m) => {
              const sk = window.MBTI_SKILLS[m.skill];
              const sc = window.MBTI_TYPES[m.type];
              const crs = (zh ? m.careersZh : m.careersEn).split('·').map((c) => c.trim());
              return `
                <div class="manga-panel-sm p-3 bg-white text-xs space-y-1.5">
                  <div class="flex items-start gap-2.5">
                    <img src="${m.img}" alt="${m.charEn}" onerror="this.onerror=null; this.src='${m.fallbackImg || sc.img}';" class="w-20 h-20 rounded-xl border-2 border-slate-900 object-cover shrink-0 shadow-[2px_2px_0_#111827]"/>
                    <div class="min-w-0 flex-1">
                      <div class="font-black text-slate-900">${m.id} · ${zh ? m.charZh : m.charEn} (${m.age}y)</div>
                      <div class="text-[11px] font-bold text-sky-800">${zh ? m.originZh : m.originEn} · ${zh ? m.zh : m.en}</div>
                      <div class="text-[10.5px] text-slate-600 mt-0.5">${zh ? m.descZh : m.descEn}</div>
                    </div>
                  </div>
                  <div class="p-1.5 rounded bg-amber-50 border border-slate-900/20 text-[10.5px] italic text-slate-800">${zh ? m.quoteZh : m.quoteEn}</div>
                  <div class="text-[10.5px]"><strong class="text-cyan-900">🧬 ${t('profileSpecialty')}:</strong> ${zh ? m.synbioZh : m.synbioEn}</div>
                  <div class="flex flex-wrap gap-1">${crs.map((c) => `<span class="px-1.5 py-0.5 rounded bg-emerald-50 border border-slate-900/25 text-[9.5px] font-bold">${c}</span>`).join('')}</div>
                  <div class="text-[10.5px] font-bold text-indigo-800">⚡ ${zh ? sk.zh : sk.en} (CD 3): ${zh ? sk.descZh : sk.descEn}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      bodyEl.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${Object.values(window.CARDS).map((c) => `
            <div class="manga-panel-sm p-2.5 bg-white flex items-center gap-3">
              <img src="${c.img}" alt="${c.en}" onerror="imgFallback(this, '${c.id}')" class="w-14 h-14 rounded-lg border-2 border-slate-900 object-cover shrink-0"/>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 text-[10px] font-mono-lab font-black">[${c.type}]</span>
                  <span class="font-black text-xs text-slate-900">${zh ? c.zh : c.en}</span>
                  <span class="text-[10px] font-mono-lab text-slate-500">×${c.qty}${c.bp ? ` · ${c.bp}bp` : ''}</span>
                </div>
                <div class="text-[11px] text-slate-700 mt-1">${zh ? c.descZh : c.descEn}</div>
                ${c.bioNoteZh ? `<div class="text-[10px] text-slate-500 mt-0.5">${zh ? c.bioNoteZh : c.bioNoteEn}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    setLanguage(resolveInitialLang());
    const startBgmOnce = () => {
      if (window.BGM) window.BGM.ensureStarted();
      document.removeEventListener('pointerdown', startBgmOnce);
    };
    document.addEventListener('pointerdown', startBgmOnce, { once: true });
  });
})();
