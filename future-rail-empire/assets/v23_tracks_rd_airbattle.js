/* ==========================================================================
   V23 Next-Gen Track Tiers (450 HSR / 1200 Hyperloop), Submerged Vacuum
   Tunnel, One-Click Line Upgrader, R&D Tech Lab & Rail vs. Aviation Battle
   assets/v23_tracks_rd_airbattle.js
   ========================================================================== */
(function () {
  'use strict';

  const RD_STORAGE_KEY = 'eurasia_v23_rd_unlocked';

  const V23_HSR450_TRAINS = [
    {
      id: 'alfax_450',
      name: 'ALFA-X 450 次代新幹線 ⚡',
      maxSpeed: 450,
      cost: 540,
      upkeep: 21.5,
      era: 2,
      accel: 2.1,
      maglev: false,
      multiSys: true,
      powerMW: 16.5,
      color: '#38bdf8'
    },
    {
      id: 'agv_neo_450',
      name: 'AGV-Neo 450 歐洲極速高鐵',
      maxSpeed: 450,
      cost: 560,
      upkeep: 22.0,
      era: 2,
      accel: 2.0,
      maglev: false,
      multiSys: true,
      powerMW: 17.2,
      color: '#f97316'
    }
  ];

  const RD_TECHS = [
    {
      id: 'rd_ballastless_450',
      title: '450 km/h 無砟軌道與主動擺式轉向架',
      tag: '輪軌極速',
      cost: 320,
      desc: '研發低阻流線車頭與高精度無砟軌道扣件，讓輪軌高鐵突破 360 km/h 瓶頸，平穩巡航 450 km/h。',
      effect: '⚡ 450 km/h 次代高鐵專線造價 -15%，全線鋼軌高鐵準點率提升'
    },
    {
      id: 'rd_hts_maglev',
      title: '液氮高溫超導磁浮線圈 (HTS)',
      tag: '超導磁浮',
      cost: 540,
      desc: '以第二代高溫超導帶材取代傳統低溫液氦線圈，大幅降低磁浮導軌日常冷卻與維護成本。',
      effect: '⚡ 超導磁浮與真空管道維護費 -20%，磁浮列車加速性能提升'
    },
    {
      id: 'rd_vacuum_valve',
      title: '低真空減壓與線性電磁推進閥',
      tag: '1200 真空管',
      cost: 780,
      desc: '於封閉複合管道內維持 0.01 大氣壓低真空環境，幾乎消除空氣阻力，讓 Hyperloop Ω 達到 Mach 0.98。',
      effect: '🌌 1,200 km/h Hyperloop 低真空管道造價 -18%'
    },
    {
      id: 'rd_submerged_tube',
      title: '海底懸浮真空隧道工法',
      tag: '跨海巨構',
      cost: 640,
      desc: '以錨索固定於海床的阿基米德懸浮真空管道，輕鬆飛越台灣海峽、英法海峽與白令海峽。',
      effect: '🌊 跨海／海底隧道工程費 -25%，跨海極速直達 1,200 km/h'
    },
    {
      id: 'rd_ato5_dispatch',
      title: '全線無人駕駛 ATO 5.0 動態移動閉塞',
      tag: '智能調度',
      cost: 460,
      desc: '以量子加密車車通訊（V2V）縮短追蹤時距與車站折返停靠時間，大幅放大黃金走廊運力。',
      effect: '🤖 全線車站停靠時間 -25%，列車週轉效率顯著提升'
    },
    {
      id: 'rd_luxury_yield',
      title: '星級餐車與動態票價收益引擎',
      tag: '商業經營',
      cost: 420,
      desc: '結合 AI 動態票價與頭等分子料理／西九龍點心餐車服務，全面拉升跨城與跨洲線客單價。',
      effect: '💎 每營運週期自動為所有活躍線路發放 +18% 餐飲與頭等艙紅利'
    }
  ];

  const v23State = {
    hyperloopMode: false,
    vacTunnelMode: false,
    rdUnlocked: loadRdState(),
    modalTab: 'rd'
  };

  function loadRdState() {
    try {
      const raw = localStorage.getItem(RD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch (_) {}
    return new Set();
  }

  function saveRdState() {
    try {
      localStorage.setItem(RD_STORAGE_KEY, JSON.stringify(Array.from(v23State.rdUnlocked)));
    } catch (_) {}
  }

  function hasRd(id) {
    return v23State.rdUnlocked.has(id);
  }

  /* ------------------------------------------------------------------------
     1. Register Next-Gen Track Specs & 450 km/h Steel HSR Trains
     ------------------------------------------------------------------------ */
  function syncSpecsAndFleet() {
    const api = window.__RAIL_API;
    if (!api) return;
    const specs = api.getTrackSpecs && api.getTrackSpecs();
    const stockArr = api.getRollingStock && api.getRollingStock();
    const st = api.getState && api.getState();

    if (specs) {
      // 450 km/h Next-Gen Steel HSR Track (fully native non-maglev track!)
      const hsrCost = hasRd('rd_ballastless_450') ? 12.3 : 14.5;
      specs.hsr450 = {
        id: 'hsr450',
        name: '次代無砟高鐵專線',
        maxSpeed: 450,
        costPerKm: hsrCost,
        upkeepPerKm: 0.36,
        blocks: 6,
        quad: true,
        maglev: false
      };

      // Dynamically tune specs.maglev depending on whether player selected 800 Maglev or 1200 Hyperloop
      const htsMul = hasRd('rd_hts_maglev') ? 0.8 : 1.0;
      const vacMul = hasRd('rd_vacuum_valve') ? 0.82 : 1.0;
      if (v23State.hyperloopMode) {
        specs.maglev.name = 'Hyperloop 低真空管道 (1200km/h)';
        specs.maglev.maxSpeed = 1200;
        specs.maglev.costPerKm = Number((28.0 * vacMul).toFixed(1));
        specs.maglev.upkeepPerKm = Number((0.64 * htsMul).toFixed(2));
        specs.maglev.blocks = 8;
      } else {
        specs.maglev.name = '超導磁浮導軌 (800km/h)';
        specs.maglev.maxSpeed = 800;
        specs.maglev.costPerKm = 19.5;
        specs.maglev.upkeepPerKm = Number((0.48 * htsMul).toFixed(2));
        specs.maglev.blocks = 6;
      }
    }

    // Register 6 new side-profile sprites in RAIL_ASSET_SLOTS for timetable & line builder
    if (window.RAIL_ASSET_SLOTS && window.RAIL_ASSET_SLOTS.trains) {
      const tMap = window.RAIL_ASSET_SLOTS.trains;
      tMap.tr09_maglev = 'assets/trains/tr09_maglev.webp';
      tMap.euro_maglev_x = 'assets/trains/euro_maglev_x.webp';
      tMap.tflight_1000 = 'assets/trains/tflight_1000.webp';
      tMap.hyperloop_1200 = 'assets/trains/hyperloop_1200.webp';
      tMap.alfax_450 = 'assets/trains/alfax_450.webp';
      tMap.agv_neo_450 = 'assets/trains/agv_neo_450.webp';
    }

    // Add 450 km/h steel-wheel HSR trains
    if (Array.isArray(stockArr)) {
      V23_HSR450_TRAINS.forEach(train => {
        if (!stockArr.some(s => s.id === train.id)) {
          stockArr.push({ ...train });
        }
      });
    }

    // Enforce true track speeds for built tracks & apply ATO 5.0 dwell reduction
    if (st) {
      if (Array.isArray(st.tracks)) {
        st.tracks.forEach(tr => {
          if (tr.specId === 'hsr450') {
            tr.maxSpeed = 450;
          } else if (tr.specId === 'maglev') {
            if (tr.v23Tier === 'hyperloop' || tr.vacTunnel) {
              tr.maxSpeed = 1200;
            } else if (tr.v23Tier === 'maglev800') {
              tr.maxSpeed = 800;
            } else if (tr.maxSpeed < 800) {
              tr.maxSpeed = 800;
            }
          }
        });
      }
      if (hasRd('rd_ato5_dispatch') && Array.isArray(st.trains)) {
        st.trains.forEach(tr => {
          if (tr.dwellTimer > 0 && !tr._v23AtoTrimmed) {
            tr.dwellTimer = Math.max(0.2, tr.dwellTimer * 0.75);
            tr._v23AtoTrimmed = true;
          } else if (tr.dwellTimer <= 0) {
            tr._v23AtoTrimmed = false;
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. Enhance #tab-build: Add 450 HSR + 1200 Hyperloop + Vac Tunnel + Upgrader
     ------------------------------------------------------------------------ */
  function enhanceBuildPanel() {
    const specGroup = document.getElementById('track-spec-group');
    if (specGroup && !document.getElementById('v23-spec-hsr450')) {
      // Update existing maglev button subtitle so it clearly says 800 km/h
      const oldMagBtn = specGroup.querySelector('[data-spec="maglev"]');
      if (oldMagBtn) {
        oldMagBtn.id = 'v23-spec-maglev800';
        const sub = oldMagBtn.querySelector('.font-mono-num');
        if (sub) sub.textContent = '800 km/h · 開放超導懸浮';
      }

      // 1) Add 450 km/h Next-Gen Steel HSR button right before maglev
      const btnHsr450 = document.createElement('button');
      btnHsr450.id = 'v23-spec-hsr450';
      btnHsr450.type = 'button';
      btnHsr450.setAttribute('data-spec', 'hsr450');
      btnHsr450.className = 'spec-btn text-left p-2 rounded border border-slate-700 bg-slate-900/70 hover:border-sky-400/70 transition';
      btnHsr450.innerHTML = `
        <div class="text-xs font-bold text-sky-300">次代無砟高鐵專線 ⚡</div>
        <div class="text-[10px] text-slate-300 font-mono-num">450 km/h · CR450 / ALFA-X</div>
        <div class="text-[10px] text-emerald-300">突破鋼軌360上限</div>
      `;

      // 2) Add 1,200 km/h Hyperloop Vacuum Tube button after maglev
      const btnHyper = document.createElement('button');
      btnHyper.id = 'v23-spec-hyperloop';
      btnHyper.type = 'button';
      btnHyper.setAttribute('data-spec', 'maglev');
      btnHyper.setAttribute('data-v23-tier', 'hyperloop');
      btnHyper.className = 'spec-btn text-left p-2 rounded border border-slate-700 bg-slate-900/70 hover:border-cyan-400/80 transition';
      btnHyper.innerHTML = `
        <div class="text-xs font-bold text-cyan-300">Hyperloop 真空管道 🌌</div>
        <div class="text-[10px] text-cyan-100 font-mono-num">1200 km/h · Mach 0.98</div>
        <div class="text-[10px] text-fuchsia-300">跨洲擊破民航霸權</div>
      `;

      if (oldMagBtn) {
        oldMagBtn.insertAdjacentElement('beforebegin', btnHsr450);
        oldMagBtn.insertAdjacentElement('afterend', btnHyper);
      } else {
        specGroup.appendChild(btnHsr450);
        specGroup.appendChild(btnHyper);
      }

      // Wire clean selection styling & state for all spec buttons
      specGroup.addEventListener('click', e => {
        const btn = e.target.closest('.spec-btn');
        if (!btn) return;
        const api = window.__RAIL_API;
        const st = api && api.getState ? api.getState() : null;
        if (!st) return;

        const isHyper = btn.getAttribute('data-v23-tier') === 'hyperloop';
        const specId = btn.getAttribute('data-spec');
        v23State.hyperloopMode = isHyper;
        st.selectedSpec = specId;
        syncSpecsAndFleet();

        // Update visual highlight across all 6 buttons
        specGroup.querySelectorAll('.spec-btn').forEach(b => {
          b.classList.remove('v23-spec-hsr450-on', 'v23-spec-hyperloop-on');
          const on = b === btn;
          if (!on) {
            b.className = 'spec-btn text-left p-2 rounded border border-slate-700 bg-slate-900/70 hover:border-slate-500 transition';
          } else if (isHyper) {
            b.className = 'spec-btn text-left p-2 rounded border border-cyan-400 transition v23-spec-hyperloop-on';
          } else if (specId === 'hsr450') {
            b.className = 'spec-btn text-left p-2 rounded border border-sky-400 transition v23-spec-hsr450-on';
          } else if (specId === 'maglev') {
            b.className = 'spec-btn text-left p-2 rounded border border-fuchsia-400 bg-fuchsia-500/15 transition';
          } else {
            b.className = 'spec-btn text-left p-2 rounded border border-sky-400 bg-sky-500/15 transition';
          }
        });
        patchBuildPreviewSpeed();
      });
    }

    // 3) Add Submerged Vacuum Tunnel toggle right below #eng-type-group
    const engGroup = document.getElementById('eng-type-group');
    if (engGroup && !document.getElementById('v23-vac-tunnel-toggle')) {
      const toggle = document.createElement('div');
      toggle.id = 'v23-vac-tunnel-toggle';
      toggle.className = 'v23-vac-toggle';
      toggle.innerHTML = `
        <div>
          <div class="v23-vac-toggle-title">🌊 海底懸浮真空隧道工法（跨海／深山 1200 km/h）</div>
          <div class="v23-vac-toggle-sub">啟用後自動套用深埋隧道並解除跨海 300/600 限速</div>
        </div>
        <span class="v23-vac-pill" id="v23-vac-pill">未啟用</span>
      `;
      engGroup.insertAdjacentElement('afterend', toggle);

      toggle.addEventListener('click', () => {
        v23State.vacTunnelMode = !v23State.vacTunnelMode;
        toggle.classList.toggle('active', v23State.vacTunnelMode);
        const pill = document.getElementById('v23-vac-pill');
        if (pill) pill.textContent = v23State.vacTunnelMode ? '已啟用 ⚡' : '未啟用';
        if (v23State.vacTunnelMode) {
          const tunBtn = engGroup.querySelector('[data-eng="tunnel"]');
          if (tunBtn) tunBtn.click();
        }
        patchBuildPreviewSpeed();
      });
    }

    // 4) Tag newly built track with v23Tier right after #btn-confirm-build click
    const confirmBtn = document.getElementById('btn-confirm-build');
    if (confirmBtn && !confirmBtn.dataset.v23Hooked) {
      confirmBtn.dataset.v23Hooked = '1';
      confirmBtn.addEventListener('click', () => {
        const tier = v23State.hyperloopMode ? 'hyperloop' : 'maglev800';
        const vacOn = v23State.vacTunnelMode;
        setTimeout(() => {
          const api = window.__RAIL_API;
          const st = api && api.getState ? api.getState() : null;
          if (!st || !Array.isArray(st.tracks) || st.tracks.length === 0) return;
          const latest = st.tracks[st.tracks.length - 1];
          if (latest) {
            if (latest.specId === 'maglev') {
              latest.v23Tier = tier;
              latest.vacTunnel = vacOn;
              latest.maxSpeed = tier === 'hyperloop' ? 1200 : 800;
            } else if (latest.specId === 'hsr450') {
              latest.maxSpeed = 450;
            }
          }
          refreshUpgraderDropdown();
        }, 60);
      });
    }

    // 5) Add One-Click Line Upgrader Card inside #builder-track-box
    const trackBox = document.getElementById('builder-track-box');
    if (trackBox && !document.getElementById('v23-upgrader-box')) {
      const box = document.createElement('div');
      box.id = 'v23-upgrader-box';
      box.className = 'v23-upgrader-box';
      box.innerHTML = `
        <div class="v23-upgrader-head">
          <span>⚡ 一鍵整線提速升級</span>
          <span style="font-size:10px;color:#94a3b8;">免逐段重鋪</span>
        </div>
        <div class="v23-upgrader-row">
          <select id="v23-up-line" class="v23-select-sm" title="選擇現有線路"></select>
          <select id="v23-up-tier" class="v23-select-sm" title="目標路軌制式">
            <option value="hsr450">450 km/h 次代高鐵專線</option>
            <option value="maglev800">800 km/h 超導磁浮導軌</option>
            <option value="hyperloop" selected>1200 km/h Hyperloop 真空管</option>
          </select>
        </div>
        <div class="v23-upgrade-meta">
          <span id="v23-up-segs">選擇線路預覽升級區間</span>
          <span id="v23-up-cost" style="color:#fde68a;font-weight:700;"></span>
        </div>
        <button type="button" id="v23-up-exec" class="v23-upgrade-btn">⚡ 一鍵升級全線軌道</button>
      `;
      trackBox.appendChild(box);

      document.getElementById('v23-up-line').addEventListener('change', updateUpgraderPreview);
      document.getElementById('v23-up-tier').addEventListener('change', updateUpgraderPreview);
      document.getElementById('v23-up-exec').addEventListener('click', () => executeOneClickUpgrade());
      refreshUpgraderDropdown();
    }
  }

  function patchBuildPreviewSpeed() {
    const detEl = document.getElementById('bp-details');
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!detEl || !st) return;
    if (st.selectedSpec === 'maglev' && v23State.hyperloopMode) {
      detEl.innerHTML = detEl.innerHTML.replace(/600 km\/h/g, '1200 km/h (Mach 0.98)');
    } else if (st.selectedSpec === 'maglev' && !v23State.hyperloopMode) {
      detEl.innerHTML = detEl.innerHTML.replace(/600 km\/h/g, '800 km/h');
    } else if (st.selectedSpec === 'hsr450') {
      detEl.innerHTML = detEl.innerHTML.replace(/360 km\/h/g, '450 km/h');
    }
  }

  /* ------------------------------------------------------------------------
     3. One-Click Line Track Upgrader Logic
     ------------------------------------------------------------------------ */
  function findTrackBetween(st, aId, bId) {
    return (st.tracks || []).find(tr =>
      (tr.from === aId && tr.to === bId) || (tr.from === bId && tr.to === aId) ||
      (tr.a === aId && tr.b === bId) || (tr.a === bId && tr.b === aId)
    );
  }

  function refreshUpgraderDropdown() {
    const sel = document.getElementById('v23-up-line');
    if (!sel) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const lines = (st && Array.isArray(st.lines)) ? st.lines : [];
    const playerTracks = (st && Array.isArray(st.tracks)) ? st.tracks.filter(t => t.owner !== 'rival') : [];
    const prev = sel.value;

    const options = [];
    if (playerTracks.length > 0) {
      options.push({ value: '__all_tracks__', label: `🌐 全部已鋪設軌道 (${playerTracks.length} 段)` });
    }
    lines.forEach(l => {
      options.push({ value: String(l.id), label: `🚆 ${l.name || '高鐵線'} (${(l.stops || []).length}站)` });
    });
    if (options.length === 0) {
      options.push({ value: '', label: '（尚未鋪設任何軌道）' });
    }

    // Avoid rebuilding DOM if options unchanged (prevents resetting user dropdown while open!)
    const sig = options.map(o => o.value + '|' + o.label).join(';;');
    if (sel.dataset.v23Sig !== sig) {
      sel.dataset.v23Sig = sig;
      sel.innerHTML = '';
      options.forEach(o => {
        const opt = document.createElement('option');
        opt.value = o.value;
        opt.textContent = o.label;
        sel.appendChild(opt);
      });
      if (prev && options.some(o => o.value === prev)) {
        sel.value = prev;
      } else {
        // Default to first active line if available, else all built tracks
        sel.value = lines.length > 0 ? String(lines[0].id) : options[0].value;
      }
    }
    updateUpgraderPreview();
  }

  function calcUpgradePlan(lineId, targetTier) {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!st || !lineId) return null;

    let segTracks = [];
    let line = null;
    let label = '全網已鋪設軌道';

    if (lineId === '__all_tracks__') {
      segTracks = (st.tracks || []).filter(t => t.owner !== 'rival');
    } else {
      line = (st.lines || []).find(l => String(l.id) === String(lineId));
      if (!line || !Array.isArray(line.stops) || line.stops.length < 2) return null;
      label = line.name || '高鐵線';
      for (let i = 0; i < line.stops.length - 1; i++) {
        const tr = findTrackBetween(st, line.stops[i], line.stops[i + 1]);
        if (tr) segTracks.push(tr);
      }
    }
    if (segTracks.length === 0) return null;

    const totalKm = segTracks.reduce((sum, tr) => sum + (tr.distKm || 180), 0);
    const perKm = targetTier === 'hyperloop' ? 16 : (targetTier === 'maglev800' ? 11 : 6.5);
    const rdMul = (targetTier === 'hyperloop' && hasRd('rd_vacuum_valve')) ? 0.82
      : (targetTier === 'hsr450' && hasRd('rd_ballastless_450')) ? 0.85 : 1.0;
    const cost = st.mode === 'sandbox' ? 0 : Math.round(totalKm * perKm * rdMul);
    return { line, label, segTracks, totalKm: Math.round(totalKm), cost };
  }

  function updateUpgraderPreview() {
    const sel = document.getElementById('v23-up-line');
    const tierSel = document.getElementById('v23-up-tier');
    const elSegs = document.getElementById('v23-up-segs');
    const elCost = document.getElementById('v23-up-cost');
    if (!sel || !tierSel || !elSegs || !elCost) return;

    const plan = calcUpgradePlan(sel.value, tierSel.value);
    if (!plan || plan.segTracks.length === 0) {
      elSegs.textContent = '鋪設軌道或開行線路後即可一鍵提速';
      elCost.textContent = '';
      return;
    }
    elSegs.textContent = `共 ${plan.segTracks.length} 區段 · 約 ${plan.totalKm} km`;
    elCost.textContent = plan.cost === 0 ? '沙盒免費' : `預估 $${plan.cost}M`;
  }

  function executeOneClickUpgrade(overrideLineId, overrideTier) {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!st) return;
    const safeLineId = (typeof overrideLineId === 'string' || typeof overrideLineId === 'number') ? String(overrideLineId) : '';
    const safeTier = (typeof overrideTier === 'string') ? overrideTier : '';
    const lineId = safeLineId || (document.getElementById('v23-up-line') && document.getElementById('v23-up-line').value);
    const targetTier = safeTier || (document.getElementById('v23-up-tier') && document.getElementById('v23-up-tier').value) || 'hyperloop';
    const plan = calcUpgradePlan(lineId, targetTier);

    if (!plan || plan.segTracks.length === 0) {
      alert('請先在地圖上鋪設至少一段軌道或開行線路，即可使用一鍵提速升級！');
      return;
    }
    if (st.mode === 'career' && st.cash < plan.cost) {
      alert(`資金不足！整線升級需 $${plan.cost}M（現有 $${Math.round(st.cash)}M）。`);
      return;
    }
    if (st.mode === 'career') st.cash -= plan.cost;

    plan.segTracks.forEach(tr => {
      if (targetTier === 'hsr450') {
        tr.specId = 'hsr450';
        tr.maxSpeed = 450;
        tr.v23Tier = 'hsr450';
      } else if (targetTier === 'maglev800') {
        tr.specId = 'maglev';
        tr.maxSpeed = 800;
        tr.v23Tier = 'maglev800';
      } else {
        tr.specId = 'maglev';
        tr.maxSpeed = 1200;
        tr.v23Tier = 'hyperloop';
        tr.vacTunnel = true;
      }
    });

    // Upgrade affected lines' rolling stock so trains immediately match the upgraded track tier
    const affectedLines = plan.line ? [plan.line] : (st.lines || []);
    affectedLines.forEach(ln => {
      if (targetTier === 'hyperloop' && ln.stockId !== 'hyperloop_1200') {
        ln.stockId = 'hyperloop_1200';
        (st.trains || []).forEach(t => { if (t.lineId === ln.id) t.stockId = 'hyperloop_1200'; });
      } else if (targetTier === 'maglev800' && ln.stockId !== 'euro_maglev_x' && ln.stockId !== 'hyperloop_1200') {
        ln.stockId = 'euro_maglev_x';
        (st.trains || []).forEach(t => { if (t.lineId === ln.id) t.stockId = 'euro_maglev_x'; });
      } else if (targetTier === 'hsr450' && ln.stockId !== 'alfax_450' && ln.stockId !== 'cr450') {
        ln.stockId = 'alfax_450';
        (st.trains || []).forEach(t => { if (t.lineId === ln.id) t.stockId = 'alfax_450'; });
      }
    });

    const tierLabel = targetTier === 'hyperloop' ? '1,200 km/h Hyperloop 真空管道'
      : (targetTier === 'maglev800' ? '800 km/h 超導磁浮導軌' : '450 km/h 次代無砟高鐵專線');
    if (typeof window.showToast === 'function') {
      window.showToast(`⚡ 已一鍵將「${plan.label}」(${plan.segTracks.length} 段) 升級為 ${tierLabel}！`, 'success');
    }
    updateUpgraderPreview();
    if (document.getElementById('v23-command-modal') && document.getElementById('v23-command-modal').classList.contains('open')) {
      renderModalContent();
    }
  }

  /* ------------------------------------------------------------------------
     4. V23 Command Modal: R&D Tech Lab + Rail vs. Aviation Battle
     ------------------------------------------------------------------------ */
  function haversineKm(c1, c2) {
    if (!c1 || !c2 || typeof c1.lat !== 'number' || typeof c2.lat !== 'number') return 950;
    const R = 6371;
    const dLat = (c2.lat - c1.lat) * Math.PI / 180;
    const dLon = (c2.lon - c1.lon) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(c1.lat * Math.PI / 180) * Math.cos(c2.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function formatHours(h) {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    if (hrs <= 0) return `${mins} 分`;
    return `${hrs} 小時 ${mins} 分`;
  }

  function buildCorridorBattleRows() {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const stockArr = api && api.getRollingStock ? api.getRollingStock() : [];
    const cities = (st && (st.cities || window.WORLD_CITIES)) || [];
    const lines = (st && Array.isArray(st.lines)) ? st.lines : [];

    const rows = [];
    lines.forEach(l => {
      if (!l.stops || l.stops.length < 2) return;
      const cA = cities.find(c => c.id === l.stops[0]);
      const cB = cities.find(c => c.id === l.stops[l.stops.length - 1]);
      const stock = stockArr.find(s => s.id === l.stockId);
      let distKm = 0;
      let minTrackSpd = 1200;
      for (let i = 0; i < l.stops.length - 1; i++) {
        const tr = findTrackBetween(st, l.stops[i], l.stops[i + 1]);
        if (tr) {
          distKm += (tr.distKm || 220);
          minTrackSpd = Math.min(minTrackSpd, tr.maxSpeed || 300);
        } else {
          const ci = cities.find(c => c.id === l.stops[i]);
          const cj = cities.find(c => c.id === l.stops[i + 1]);
          distKm += haversineKm(ci, cj);
        }
      }
      distKm = Math.max(120, Math.round(distKm));
      const cruiseSpd = Math.min((stock && stock.maxSpeed) || 300, minTrackSpd);
      const effSpd = cruiseSpd * 0.86;
      const railHrs = 0.25 + (distKm / effSpd); // 15 min city-center boarding
      const airHrs = 2.25 + (distKm / 850);     // 135 min airport transit + security
      const diff = airHrs - railHrs;            // positive means rail is faster
      const railShare = Math.round(Math.max(8, Math.min(96, 100 / (1 + Math.exp(-diff * 1.15)))));
      rows.push({
        lineId: l.id,
        name: `${(cA && cA.name) || l.stops[0]} ↔ ${(cB && cB.name) || l.stops[l.stops.length - 1]}`,
        lineName: l.name || '高鐵線',
        distKm,
        cruiseSpd,
        railHrs,
        airHrs,
        railShare,
        airShare: 100 - railShare,
        isDemo: false
      });
    });

    if (rows.length === 0) {
      // Benchmark corridors preview when player hasn't opened a line yet
      [
        { name: '香港西九龍 ↔ 北京西', lineName: '京港黃金走廊（模擬基準）', distKm: 1965, cruiseSpd: 350 },
        { name: '東京 ↔ 新大阪', lineName: '東海道磁浮走廊（模擬基準）', distKm: 515, cruiseSpd: 505 },
        { name: '倫敦 ↔ 巴黎 ↔ 米蘭', lineName: '歐洲真空超音速走廊（模擬基準）', distKm: 1480, cruiseSpd: 1200 }
      ].forEach(b => {
        const railHrs = 0.25 + (b.distKm / (b.cruiseSpd * 0.86));
        const airHrs = 2.25 + (b.distKm / 850);
        const railShare = Math.round(Math.max(8, Math.min(96, 100 / (1 + Math.exp(-(airHrs - railHrs) * 1.15)))));
        rows.push({ ...b, railHrs, airHrs, railShare, airShare: 100 - railShare, isDemo: true });
      });
    }
    return rows;
  }

  function buildCommandModal() {
    if (document.getElementById('v23-command-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'v23-command-modal';
    modal.className = 'v23-modal-backdrop';
    modal.innerHTML = `
      <div class="v23-modal-shell" role="dialog" aria-label="V23 科技研發與民航市佔對決">
        <div class="v23-modal-topbar">
          <div class="v23-modal-tabs">
            <button type="button" class="v23-tab-btn active" data-v23tab="rd">🧪 鐵道科技研發樹 (R&D)</button>
            <button type="button" class="v23-tab-btn" data-v23tab="air">✈️ 高鐵／磁浮 vs. 民航市佔對決</button>
          </div>
          <button type="button" class="v22-close-btn" id="v23-modal-close" title="關閉">✕</button>
        </div>
        <div class="v23-modal-body" id="v23-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('v23-modal-close').addEventListener('click', closeCommandModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeCommandModal(); });
    modal.querySelectorAll('[data-v23tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        v23State.modalTab = btn.getAttribute('data-v23tab');
        modal.querySelectorAll('[data-v23tab]').forEach(b => b.classList.toggle('active', b === btn));
        renderModalContent();
      });
    });
  }

  function renderModalContent() {
    const body = document.getElementById('v23-modal-body');
    if (!body) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;

    if (v23State.modalTab === 'rd') {
      const cash = st ? Math.round(st.cash || 0) : 0;
      const isSandbox = st && st.mode === 'sandbox';
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <div style="font-size:12px;color:#cbd5e1;">投資尖端鐵道工程與超導真空科研，永久強化全網造價、維護費、極速與營收。</div>
          <div style="font-size:12px;font-weight:800;color:#7dd3fc;">已研發：${v23State.rdUnlocked.size} / ${RD_TECHS.length} · ${isSandbox ? '沙盒無限經費' : `可用資金 $${cash}M`}</div>
        </div>
        <div class="v23-rd-grid">
          ${RD_TECHS.map(t => {
            const done = hasRd(t.id);
            return `
              <div class="v23-rd-card${done ? ' unlocked' : ''}">
                <div class="v23-rd-head">
                  <div class="v23-rd-title">${t.title}</div>
                  <span class="v23-rd-badge">${done ? '✓ 已完成' : t.tag}</span>
                </div>
                <div class="v23-rd-desc">${t.desc}</div>
                <div class="v23-rd-effect">${t.effect}</div>
                <button type="button" class="v23-rd-btn" data-rd-id="${t.id}" ${done ? 'disabled' : ''}>
                  ${done ? '✓ 技術已全面實裝' : (isSandbox ? '🧪 免費啟動研發（沙盒）' : `🧪 投資研發（$${t.cost}M）`)}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('[data-rd-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-rd-id');
          const tech = RD_TECHS.find(x => x.id === id);
          if (!tech || hasRd(id)) return;
          if (st && st.mode === 'career') {
            if ((st.cash || 0) < tech.cost) {
              alert(`資金不足！研發「${tech.title}」需要 $${tech.cost}M。`);
              return;
            }
            st.cash -= tech.cost;
          }
          v23State.rdUnlocked.add(id);
          saveRdState();
          syncSpecsAndFleet();
          if (typeof window.showToast === 'function') {
            window.showToast(`🧪 研發成功：「${tech.title}」已全面實裝！`, 'success');
          }
          renderModalContent();
        });
      });
    } else {
      const rows = buildCorridorBattleRows();
      const avgShare = Math.round(rows.reduce((s, r) => s + r.railShare, 0) / Math.max(1, rows.length));
      const dominantCount = rows.filter(r => r.railShare >= 65).length;

      body.innerHTML = `
        <div class="v23-air-summary">
          <div class="v23-air-kpi">
            <div class="v23-air-kpi-label">全網鐵路平均市佔率</div>
            <div class="v23-air-kpi-val">${avgShare}%</div>
          </div>
          <div class="v23-air-kpi">
            <div class="v23-air-kpi-label">壓倒民航的黃金走廊 (≥65%)</div>
            <div class="v23-air-kpi-val" style="color:#6ee7b7;">${dominantCount} / ${rows.length}</div>
          </div>
          <div class="v23-air-kpi">
            <div class="v23-air-kpi-label">門對門計算基準</div>
            <div class="v23-air-kpi-val" style="font-size:12px;color:#cbd5e1;margin-top:6px;">鐵路市中心進站 15 分 vs. 民航往返安檢 135 分</div>
          </div>
        </div>
        <div class="v23-air-list">
          ${rows.map(r => {
            const faster = r.airHrs - r.railHrs;
            const win = r.railShare >= 55;
            return `
              <div class="v23-air-card">
                <div class="v23-air-top">
                  <div>
                    <div class="v23-air-route">${r.name}</div>
                    <div class="v23-air-meta">${r.lineName} · 距離 ${r.distKm} km · 巡航極速 ${r.cruiseSpd} km/h</div>
                  </div>
                  <span class="v23-air-verdict ${win ? 'win' : 'fight'}">
                    ${faster >= 0 ? `🚅 比搭飛機快 ${formatHours(faster)}` : `✈️ 民航暫快 ${formatHours(-faster)}`}
                  </span>
                </div>
                <div class="v23-share-bar">
                  <div class="v23-share-rail" style="width:${r.railShare}%;">🚅 鐵路 ${r.railShare}%</div>
                  <div class="v23-share-air" style="width:${r.airShare}%;">✈️ 民航 ${r.airShare}%</div>
                </div>
                <div class="v23-air-times">
                  <span>鐵路門對門：<strong>${formatHours(r.railHrs)}</strong>　|　民航門對門：<strong>${formatHours(r.airHrs)}</strong></span>
                  ${(!r.isDemo && r.cruiseSpd < 1200)
                    ? `<button type="button" class="v22-pill active" data-air-up="${r.lineId}">⚡ 一鍵升級 1200 km/h 擊潰民航</button>`
                    : `<span style="color:#6ee7b7;font-size:11px;font-weight:700;">${r.cruiseSpd >= 1200 ? '🌌 已達 Hyperloop 終極制空權' : '開行線路後即可實時對決'}</span>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('[data-air-up]').forEach(btn => {
        btn.addEventListener('click', () => {
          executeOneClickUpgrade(btn.getAttribute('data-air-up'), 'hyperloop');
        });
      });
    }
  }

  function openCommandModal(tab = 'rd') {
    buildCommandModal();
    v23State.modalTab = tab;
    const modal = document.getElementById('v23-command-modal');
    if (modal) {
      modal.querySelectorAll('[data-v23tab]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-v23tab') === tab);
      });
      modal.classList.add('open');
      renderModalContent();
    }
  }

  function closeCommandModal() {
    const modal = document.getElementById('v23-command-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     5. Header Buttons & Periodic Revenue Bonus (RD Luxury Yield)
     ------------------------------------------------------------------------ */
  function mountHeaderButtons() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('v23-hdr-rd-btn')) return;
    const targetGroup = header.querySelector('.flex.items-center.gap-1\\.5, .flex.items-center.gap-2:last-child') || header;

    const btnRd = document.createElement('button');
    btnRd.id = 'v23-hdr-rd-btn';
    btnRd.type = 'button';
    btnRd.className = 'v23-hdr-btn';
    btnRd.innerHTML = '🧪 科技研發';
    btnRd.title = '開啟 V23 鐵道科技研發樹 (R&D)';
    btnRd.addEventListener('click', () => openCommandModal('rd'));

    const btnAir = document.createElement('button');
    btnAir.id = 'v23-hdr-air-btn';
    btnAir.type = 'button';
    btnAir.className = 'v23-hdr-btn v23-hdr-air';
    btnAir.innerHTML = '✈️ 航空對決';
    btnAir.title = '查看高鐵／磁浮 vs. 民航門對門實時市佔率';
    btnAir.addEventListener('click', () => openCommandModal('air'));

    targetGroup.prepend(btnAir);
    targetGroup.prepend(btnRd);
  }

  function ensureCriticalHudNodes() {
    if (!document.getElementById('hud-era-label')) {
      const sp = document.createElement('span');
      sp.id = 'hud-era-label';
      sp.style.display = 'none';
      document.body.appendChild(sp);
    }
  }

  function initV23() {
    ensureCriticalHudNodes();
    syncSpecsAndFleet();
    enhanceBuildPanel();
    mountHeaderButtons();
    buildCommandModal();
  }

  window.V23_RAIL_EMPIRE = {
    openRd: () => openCommandModal('rd'),
    openAirBattle: () => openCommandModal('air'),
    hasRd
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV23, 450));
  } else {
    setTimeout(initV23, 450);
  }

  // Periodic sync: track speeds, build preview text, upgrader dropdown
  setInterval(() => {
    ensureCriticalHudNodes();
    syncSpecsAndFleet();
    enhanceBuildPanel();
    mountHeaderButtons();
    patchBuildPreviewSpeed();
    refreshUpgraderDropdown();
  }, 5000);

  // Luxury yield R&D periodic bonus (every 20s in active career mode)
  setInterval(() => {
    if (!hasRd('rd_luxury_yield')) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!st || st.mode !== 'career' || !Array.isArray(st.lines) || st.lines.length === 0) return;
    const bonus = Math.round(st.lines.length * 14);
    st.cash = (st.cash || 0) + bonus;
  }, 20000);
})();
