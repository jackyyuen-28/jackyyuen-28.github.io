/* ==========================================================================
   V46.0 Live Line Rerouting (No Demolition) &
   Multi-Strategy Smart Route Planner on Built Tracks
   assets/v46_reroute_and_smart_planner.js
   ========================================================================== */
(function () {
  if (window.__V46_LOADED) return;
  window.__V46_LOADED = true;

  const PALETTE = [
    '#e11d48', '#0284c7', '#059669', '#d97706', '#7c3aed',
    '#0891b2', '#db2777', '#4f46e5', '#16a34a', '#ea580c',
    '#2563eb', '#9333ea', '#0d9488', '#b91c1c'
  ];

  let activeTab = 'reroute';
  let selectedLineId = null;
  let draftStops = [];
  let selectedStrategyId = 'cost_optimal';

  function isEnglishUI() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const qLang = (sp.get('lang') || '').toLowerCase();
      if (qLang.startsWith('zh')) return false;
      if (qLang.startsWith('en')) return true;
      const docLang = (document.documentElement.lang || '').toLowerCase();
      if (docLang.startsWith('zh')) return false;
      if (docLang.startsWith('en')) return true;
      const stored = (localStorage.getItem('rail_lang') || '').toLowerCase();
      if (stored.startsWith('en')) return true;
      if (stored.startsWith('zh')) return false;
    } catch (e) {}
    return false;
  }

  function getState() {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        return window.__RAIL_API.getState();
      }
    } catch (e) {}
    return null;
  }

  function getRollingStock() {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.getRollingStock === 'function') {
        return window.__RAIL_API.getRollingStock() || [];
      }
    } catch (e) {}
    return [];
  }

  function canUseTrack(tr, st) {
    return !!(tr && (tr.owner === 'player' || (st && st.rivalStatus !== 'hostile')));
  }

  function isMaglevLine(line) {
    const stocks = getRollingStock();
    const s = stocks.find((x) => x.id === line.stockId);
    return !!(s && s.maglev);
  }

  function getCityName(st, id) {
    if (!st || !Array.isArray(st.cities)) return String(id);
    const c = st.cities.find((x) => x.id === id);
    if (!c) return String(id);
    return isEnglishUI() ? (c.en || c.name || String(id)) : (c.name || c.zh || String(id));
  }

  function getTrackDist(st, a, b) {
    if (!st || !Array.isArray(st.tracks)) return 260;
    const tr = st.tracks.find((t) => (t.a === a && t.b === b) || (t.a === b && t.b === a));
    return tr && tr.distKm ? Math.round(tr.distKm) : 260;
  }

  function calcRouteKm(st, stops) {
    let total = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      total += getTrackDist(st, stops[i], stops[i + 1]);
    }
    return total;
  }

  /* ------------------------------------------------------------------------
     GRAPH UTILITIES ON BUILT TRACKS (STRICTLY RESPECTS STEEL VS MAGLEV)
     ------------------------------------------------------------------------ */
  function buildTrackGraph(st, maglevOnly) {
    const adj = new Map();
    const edges = [];
    if (!st || !Array.isArray(st.tracks)) return { adj, edges, nodes: [] };
    st.tracks.forEach((tr) => {
      if (!canUseTrack(tr, st)) return;
      const trMag = tr.specId === 'maglev';
      if (typeof maglevOnly === 'boolean' && trMag !== maglevOnly) return;
      if (!adj.has(tr.a)) adj.set(tr.a, []);
      if (!adj.has(tr.b)) adj.set(tr.b, []);
      const dist = tr.distKm || 250;
      if (!adj.get(tr.a).some((e) => e.to === tr.b)) {
        adj.get(tr.a).push({ to: tr.b, dist, maglev: trMag });
        adj.get(tr.b).push({ to: tr.a, dist, maglev: trMag });
        edges.push({ a: tr.a, b: tr.b, dist, maglev: trMag });
      }
    });
    return { adj, edges, nodes: Array.from(adj.keys()) };
  }

  function shortestPath(adj, start, goal, forbiddenSet) {
    if (start === goal) return [start];
    if (!adj.has(start) || !adj.has(goal)) return null;
    const q = [[start]];
    const vis = new Set([start]);
    while (q.length) {
      const path = q.shift();
      const cur = path[path.length - 1];
      const nbrs = adj.get(cur) || [];
      for (let i = 0; i < nbrs.length; i++) {
        const nxt = nbrs[i].to;
        if (nxt === goal) return path.concat(nxt);
        if (vis.has(nxt)) continue;
        if (forbiddenSet && forbiddenSet.has(nxt)) continue;
        vis.add(nxt);
        q.push(path.concat(nxt));
      }
    }
    return null;
  }

  function getConnectedComponents(adj) {
    const vis = new Set();
    const comps = [];
    adj.forEach((_, node) => {
      if (vis.has(node)) return;
      const comp = [];
      const q = [node];
      vis.add(node);
      while (q.length) {
        const u = q.shift();
        comp.push(u);
        (adj.get(u) || []).forEach((e) => {
          if (!vis.has(e.to)) { vis.add(e.to); q.push(e.to); }
        });
      }
      comps.push(comp);
    });
    return comps;
  }

  /* ------------------------------------------------------------------------
     1. LIVE LINE REROUTING ENGINE (IN-PLACE, ZERO DEMOLITION)
     ------------------------------------------------------------------------ */
  function validateStopsOnTracks(st, stops, maglev) {
    if (!Array.isArray(stops) || stops.length < 2) return false;
    const { adj } = buildTrackGraph(st, maglev);
    for (let i = 0; i < stops.length - 1; i++) {
      const nbrs = adj.get(stops[i]) || [];
      if (!nbrs.some((e) => e.to === stops[i + 1])) return false;
    }
    return true;
  }

  function reanchorLineTrains(st, line) {
    if (!st || !Array.isArray(st.trains)) return;
    const legs = Math.max(1, line.stops.length - 1);
    const lineTrains = st.trains.filter((t) => t.lineId === line.id);
    lineTrains.forEach((tr, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      const startLeg = Math.floor((idx / Math.max(1, lineTrains.length)) * legs);
      const fromIdx = dir === 1 ? Math.min(legs - 1, startLeg) : Math.min(legs, startLeg + 1);
      const toIdx = dir === 1 ? Math.min(legs, fromIdx + 1) : Math.max(0, fromIdx - 1);
      tr.dir = dir;
      tr.fromIdx = fromIdx;
      tr.toIdx = toIdx;
      tr.progress = Math.min(0.85, Math.max(0.05, tr.progress || 0.2));
      tr.signal = 'green';
    });
  }

  function applyLiveReroute(st, lineId, newStops) {
    if (!st || !Array.isArray(st.lines)) return { ok: false, reason: 'No active game state.' };
    const line = st.lines.find((l) => l.id === lineId);
    if (!line) return { ok: false, reason: 'Line not found.' };
    const mag = isMaglevLine(line);
    if (!validateStopsOnTracks(st, newStops, mag)) {
      return { ok: false, reason: isEnglishUI() ? 'Route segments must follow compatible built tracks.' : '改道區間必須沿著已鋪設且相容（鋼軌／磁浮）的軌道行走。' };
    }
    const fee = st.mode === 'sandbox' ? 0 : 15;
    if (fee > 0 && st.cash < fee) {
      return { ok: false, reason: isEnglishUI() ? `Need $${fee}M for re-signaling.` : `資金不足！改道號誌調整需 $${fee}M。` };
    }
    if (fee > 0) st.cash -= fee;
    line.stops = [...newStops];
    reanchorLineTrains(st, line);
    try { window.dispatchEvent(new CustomEvent('rail:net-change', { detail: { action: 'reroute', lineId } })); } catch (e) {}
    return { ok: true, fee, line };
  }

  /* ------------------------------------------------------------------------
     2. MULTI-STRATEGY SMART ROUTE PLANNER ON BUILT TRACKS
        Generates 4 distinct optimized networks covering up to 100% of stations.
     ------------------------------------------------------------------------ */
  function buildSmartPlans(st) {
    const steelG = buildTrackGraph(st, false);
    const magG = buildTrackGraph(st, true);
    const allBuiltNodes = new Set([...steelG.nodes, ...magG.nodes]);
    const totalBuiltStations = allBuiltNodes.size;
    if (totalBuiltStations < 2) return { totalBuiltStations, plans: [] };

    function runStrategyOnGraph(g, isMaglev, mode) {
      const lines = [];
      if (g.nodes.length < 2) return lines;
      const comps = getConnectedComponents(g.adj);

      comps.forEach((comp) => {
        if (comp.length < 2) return;
        const covered = new Set();
        const deg = (u) => (g.adj.get(u) || []).length;

        // Helper: find farthest node via BFS from start
        const farthestFrom = (start) => {
          const dist = new Map([[start, 0]]);
          const parent = new Map();
          const q = [start];
          let far = start;
          while (q.length) {
            const u = q.shift();
            if (dist.get(u) > dist.get(far)) far = u;
            (g.adj.get(u) || []).forEach((e) => {
              if (!dist.has(e.to)) {
                dist.set(e.to, dist.get(u) + 1);
                parent.set(e.to, u);
                q.push(e.to);
              }
            });
          }
          const path = [];
          let cur = far;
          while (cur != null) { path.unshift(cur); cur = parent.get(cur); }
          return { far, path };
        };

        if (mode === 'cost_optimal') {
          // Strategy A: Greedy longest uncovered trail (fewest lines & minimal overlap)
          let guard = 0;
          while (covered.size < comp.length && guard++ < 40) {
            const uncovered = comp.filter((n) => !covered.has(n));
            // Start from an uncovered leaf/low-degree node for clean end-to-end coverage
            uncovered.sort((a, b) => deg(a) - deg(b));
            let cur = uncovered[0];
            const trail = [cur];
            const inTrail = new Set([cur]);
            // Walk forward greedily preferring uncovered nodes with lowest degree
            while (true) {
              const nbrs = (g.adj.get(cur) || []).map((e) => e.to).filter((n) => !inTrail.has(n));
              const uncovNbrs = nbrs.filter((n) => !covered.has(n));
              const pool = uncovNbrs.length ? uncovNbrs : (trail.length < 2 ? nbrs : []);
              if (!pool.length) break;
              pool.sort((a, b) => deg(a) - deg(b));
              cur = pool[0];
              trail.push(cur);
              inTrail.add(cur);
              if (trail.length >= 12) break;
            }
            // If isolated 1-node spur, connect to nearest neighbor
            if (trail.length === 1) {
              const firstNbr = (g.adj.get(trail[0]) || [])[0];
              if (firstNbr) trail.push(firstNbr.to);
            }
            if (trail.length >= 2) {
              trail.forEach((n) => covered.add(n));
              lines.push({ stops: trail, maglev: isMaglev, kind: 'cost' });
            } else {
              covered.add(uncovered[0]);
            }
          }
        } else if (mode === 'hub_spoke') {
          // Strategy B: Identify central mega-hubs (highest degree), fan out trunks + feeders
          const sortedHubs = [...comp].sort((a, b) => deg(b) - deg(a));
          const primaryHub = sortedHubs[0];
          covered.add(primaryHub);

          // First connect secondary hubs (degree >= 3) to primaryHub
          const secHubs = sortedHubs.slice(1).filter((h) => deg(h) >= 3).slice(0, 4);
          secHubs.forEach((sh) => {
            const p = shortestPath(g.adj, primaryHub, sh);
            if (p && p.length >= 2) {
              p.forEach((n) => covered.add(n));
              lines.push({ stops: p, maglev: isMaglev, kind: 'hub_trunk' });
            }
          });

          // Then connect all remaining uncovered terminals/leaves back to nearest hub
          const hubs = [primaryHub, ...secHubs];
          let guard = 0;
          while (covered.size < comp.length && guard++ < 45) {
            const uncov = comp.filter((n) => !covered.has(n));
            uncov.sort((a, b) => deg(a) - deg(b));
            const target = uncov[0];
            let bestPath = null;
            hubs.forEach((h) => {
              const p = shortestPath(g.adj, h, target);
              if (p && (!bestPath || p.length < bestPath.length)) bestPath = p;
            });
            if (bestPath && bestPath.length >= 2) {
              bestPath.forEach((n) => covered.add(n));
              lines.push({ stops: bestPath, maglev: isMaglev, kind: 'feeder' });
            } else {
              covered.add(target);
            }
          }
        } else if (mode === 'long_haul') {
          // Strategy C: Extract graph diameter backbone trunk(s), then attach remaining spurs
          const pass1 = farthestFrom(comp[0]);
          const diam = farthestFrom(pass1.far);
          if (diam.path.length >= 2) {
            diam.path.forEach((n) => covered.add(n));
            lines.push({ stops: diam.path, maglev: isMaglev, kind: 'backbone' });
          }
          let guard = 0;
          while (covered.size < comp.length && guard++ < 45) {
            const uncov = comp.filter((n) => !covered.has(n));
            // Find farthest uncovered pair or attach longest branch to covered trunk
            const start = uncov[0];
            let bestP = null;
            covered.forEach((cNode) => {
              const p = shortestPath(g.adj, start, cNode);
              if (p && (!bestP || p.length < bestP.length)) bestP = p;
            });
            if (bestP && bestP.length >= 2) {
              // Extend from start to another uncovered leaf if possible
              const head = bestP[0];
              const ext = (g.adj.get(head) || []).map((e) => e.to).find((n) => !covered.has(n) && !bestP.includes(n));
              if (ext) bestP.unshift(ext);
              bestP.forEach((n) => covered.add(n));
              lines.push({ stops: bestP, maglev: isMaglev, kind: 'branch' });
            } else {
              covered.add(start);
            }
          }
        } else if (mode === 'balanced_loop') {
          // Strategy D: Detect a real cycle/loop first (if >= 4 nodes), then split rest into balanced 4-6 stop lines
          let foundLoop = null;
          for (let i = 0; i < comp.length && !foundLoop; i++) {
            const u = comp[i];
            const nbrs = (g.adj.get(u) || []).map((e) => e.to);
            for (let j = 0; j < nbrs.length && !foundLoop; j++) {
              const v = nbrs[j];
              // Temporarily search path u -> v without using direct edge (u,v)
              const q = [[u]];
              const vis = new Set([u]);
              while (q.length) {
                const path = q.shift();
                const cur = path[path.length - 1];
                if (path.length >= 7) continue;
                const list = (g.adj.get(cur) || []).map((e) => e.to);
                for (let k = 0; k < list.length; k++) {
                  const nxt = list[k];
                  if (cur === u && nxt === v) continue;
                  if (nxt === v && path.length >= 3) {
                    foundLoop = path.concat([v, u]);
                    break;
                  }
                  if (!vis.has(nxt)) { vis.add(nxt); q.push(path.concat(nxt)); }
                }
                if (foundLoop) break;
              }
            }
          }
          if (foundLoop) {
            foundLoop.forEach((n) => covered.add(n));
            lines.push({ stops: foundLoop, maglev: isMaglev, kind: 'loop' });
          }

          let guard = 0;
          while (covered.size < comp.length && guard++ < 50) {
            const uncov = comp.filter((n) => !covered.has(n));
            uncov.sort((a, b) => deg(a) - deg(b));
            let cur = uncov[0];
            const seg = [cur];
            const inSeg = new Set([cur]);
            while (seg.length < 6) {
              const nbrs = (g.adj.get(cur) || []).map((e) => e.to).filter((n) => !inSeg.has(n));
              const uncovNbrs = nbrs.filter((n) => !covered.has(n));
              const pool = uncovNbrs.length ? uncovNbrs : (seg.length < 2 ? nbrs : []);
              if (!pool.length) break;
              cur = pool[0];
              seg.push(cur);
              inSeg.add(cur);
            }
            if (seg.length === 1) {
              const fn = (g.adj.get(seg[0]) || [])[0];
              if (fn) seg.push(fn.to);
            }
            if (seg.length >= 2) {
              seg.forEach((n) => covered.add(n));
              lines.push({ stops: seg, maglev: isMaglev, kind: 'balanced' });
            } else {
              covered.add(uncov[0]);
            }
          }
        }
      });
      return lines;
    }

    const strategies = [
      {
        id: 'cost_optimal',
        zhName: '💰 方案 A：最高性價比精簡網',
        enName: '💰 Plan A: Cost-Optimal Minimum Fleet',
        zhDesc: '以貪婪最長未覆蓋路徑演算法，用最少路線與最精簡車組達成全站覆蓋，大幅壓低軌道重疊與維保開支。',
        enDesc: 'Greedy uncovered trail cover achieving full station coverage with minimum lines, lowest overlap & upkeep.',
        grade: 'S'
      },
      {
        id: 'hub_spoke',
        zhName: '🌐 方案 B：樞紐放射轉乘網',
        enName: '🌐 Plan B: Hub-and-Spoke Feeder Network',
        zhDesc: '自動鎖定路網中轉度數最高的核心樞紐，以幹線串聯大樞紐、支線輻射周邊城市，最大化跨線轉乘效率。',
        enDesc: 'Locks onto highest-degree mega-hubs with inter-hub trunks and short regional feeders.',
        grade: 'A+'
      },
      {
        id: 'long_haul',
        zhName: '⚡ 方案 C：長距貫通大動脈',
        enName: '⚡ Plan C: Long-Haul Trans-Corridor Express',
        zhDesc: '優先提取路網最長直徑作為跨區直達大動脈，減少旅客中途轉乘次數並賺取長途高票價紅利。',
        enDesc: 'Extracts the longest graph diameter as flagship direct trunks to maximize long-distance fares.',
        grade: 'A+'
      },
      {
        id: 'balanced_loop',
        zhName: '🔄 方案 D：環線與均衡分流網',
        enName: '🔄 Plan D: Loop & Balanced Load Split',
        zhDesc: '自動偵測已鋪軌環狀迴路建立環線，並把其餘線路均衡切分為 4–6 站區段，徹底預防單一樞紐月台爆滿。',
        enDesc: 'Auto-detects real track loops and balances remaining routes to 4–6 stops to prevent hub congestion.',
        grade: 'A'
      }
    ];

    const plans = strategies.map((strat) => {
      const rawLines = [
        ...runStrategyOnGraph(steelG, false, strat.id),
        ...runStrategyOnGraph(magG, true, strat.id)
      ];
      const covSet = new Set();
      let totalKm = 0;
      let totalTrains = 0;
      const edgeUseCount = new Map();

      const namedLines = rawLines.map((rl, idx) => {
        rl.stops.forEach((s) => covSet.add(s));
        const km = calcRouteKm(st, rl.stops);
        totalKm += km;
        const trainCount = Math.max(1, Math.min(4, Math.ceil(km / 950)));
        totalTrains += trainCount;
        for (let i = 0; i < rl.stops.length - 1; i++) {
          const a = rl.stops[i], b = rl.stops[i + 1];
          const k = a < b ? `${a}|${b}` : `${b}|${a}`;
          edgeUseCount.set(k, (edgeUseCount.get(k) || 0) + 1);
        }
        const first = getCityName(st, rl.stops[0]);
        const last = getCityName(st, rl.stops[rl.stops.length - 1]);
        const isLoop = rl.stops[0] === rl.stops[rl.stops.length - 1];
        const tagZh = rl.maglev ? '磁浮線' : (isLoop ? '環狀線' : '高鐵線');
        const tagEn = rl.maglev ? 'Maglev' : (isLoop ? 'Loop' : 'HSR');
        const name = isEnglishUI()
          ? (isLoop ? `${first} ${tagEn} ${idx + 1}` : `${first}–${last} ${tagEn}`)
          : (isLoop ? `${first}${tagZh} ${idx + 1}` : `${first}—${last}${tagZh}`);
        return {
          name,
          stops: rl.stops,
          maglev: rl.maglev,
          km,
          trainCount,
          color: PALETTE[idx % PALETTE.length]
        };
      });

      const usedEdges = edgeUseCount.size || 1;
      const overlapped = Array.from(edgeUseCount.values()).filter((v) => v > 1).length;
      const overlapPct = Math.round((overlapped / usedEdges) * 100);

      return {
        ...strat,
        lines: namedLines,
        coveredCount: covSet.size,
        coveragePct: Math.round((covSet.size / Math.max(1, totalBuiltStations)) * 100),
        totalKm,
        totalTrains,
        overlapPct
      };
    });

    return { totalBuiltStations, plans };
  }

  function applySmartPlanToGame(st, plan, replaceExisting) {
    if (!st || !plan || !plan.lines.length) return { ok: false, reason: 'Empty plan.' };
    // Auto-backup before applying via V41 Save Manager
    try {
      if (window.V41_SAVE_MANAGER && typeof window.V41_SAVE_MANAGER.saveToSlot === 'function') {
        window.V41_SAVE_MANAGER.saveToSlot('autoBackup', 'Pre-Smart-Planner Backup');
      }
    } catch (e) {}

    const stocks = getRollingStock();
    const steelStock = stocks.find((s) => !s.maglev && s.speed >= 300) || stocks.find((s) => !s.maglev) || { id: 'cr400', speed: 350 };
    const maglevStock = stocks.find((s) => s.maglev) || steelStock;

    if (replaceExisting) {
      st.lines = [];
      st.trains = [];
    }
    if (!st.nextLineId) st.nextLineId = (st.lines.length || 0) + 1;
    if (!st.nextTrainId) st.nextTrainId = (st.trains.length || 0) + 1;

    plan.lines.forEach((pl) => {
      const stock = pl.maglev ? maglevStock : steelStock;
      const lineId = 'L' + st.nextLineId++;
      const line = {
        id: lineId,
        name: pl.name,
        stops: [...pl.stops],
        serviceType: 'express',
        stockId: stock.id,
        consist: 8,
        dining: false,
        green: false,
        multiSysKit: !!stock.multiSys,
        fareMul: 1.0,
        color: pl.color,
        revMonth: 0,
        paxMonth: 0,
        onTime: 10,
        arrivals: 10
      };
      st.lines.push(line);

      const legs = Math.max(1, line.stops.length - 1);
      for (let i = 0; i < pl.trainCount; i++) {
        const startLeg = Math.floor((i / Math.max(1, pl.trainCount)) * legs);
        const dir = i % 2 === 0 ? 1 : -1;
        const fromIdx = dir === 1 ? Math.min(legs - 1, startLeg) : Math.min(legs, startLeg + 1);
        const toIdx = dir === 1 ? Math.min(legs, fromIdx + 1) : Math.max(0, fromIdx - 1);
        st.trains.push({
          id: 'T' + st.nextTrainId++,
          lineId: line.id,
          stockId: stock.id,
          fromIdx,
          toIdx,
          dir,
          progress: (i * 0.37) % 0.8,
          speedKmh: 0,
          powerMW: 0,
          tiltDeg: 0,
          signal: 'green',
          dwellTimer: 0,
          delaySec: 0,
          pax: {},
          totalPax: 0,
          cap: 550,
          overtaking: false,
          isRelief: false,
          mileageKm: 0,
          health: 100
        });
      }
    });

    try { window.dispatchEvent(new CustomEvent('rail:net-change', { detail: { action: 'smart-plan', strategy: plan.id } })); } catch (e) {}
    return { ok: true, lineCount: plan.lines.length, trainCount: plan.totalTrains };
  }

  /* ------------------------------------------------------------------------
     3. MODAL UI RENDERING
     ------------------------------------------------------------------------ */
  function ensureOverlay() {
    let ov = document.getElementById('v46-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v46-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v46-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV46(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt, isErr) {
    const el = document.getElementById('v46-msg');
    if (!el) return;
    el.textContent = txt;
    el.className = 'v46-msg show' + (isErr ? ' err' : '');
  }

  function openV46(tab, lineId) {
    if (tab) activeTab = tab;
    const st = getState();
    if (lineId) {
      selectedLineId = lineId;
      const ln = st && st.lines ? st.lines.find((l) => l.id === lineId) : null;
      if (ln) draftStops = [...ln.stops];
    } else if (st && st.lines && st.lines.length) {
      if (!selectedLineId || !st.lines.some((l) => l.id === selectedLineId)) {
        selectedLineId = st.lines[0].id;
      }
      const ln = st.lines.find((l) => l.id === selectedLineId);
      draftStops = ln ? [...ln.stops] : [];
    } else {
      draftStops = [];
    }
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV46();
  }

  function closeV46() {
    const ov = document.getElementById('v46-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV46() {
    const modal = document.getElementById('v46-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const st = getState();
    let bodyHtml = '';

    if (activeTab === 'reroute') {
      const lines = (st && Array.isArray(st.lines)) ? st.lines : [];
      if (!lines.length) {
        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-panel">
            <strong>${en ? 'No active operating lines yet.' : '目前尚無營運中的路線可改道。'}</strong>
            <span style="font-size:13px;color:#475569;">${en ? 'Build tracks first, then use "Smart Route Planner" to auto-generate optimal lines in one click!' : '鋪好軌道後，可直接切到右側「🧠 智能安排路線」一鍵生成最佳線網！'}</span>
            <div><button type="button" class="v46-btn primary" id="v46-jump-smart">🧠 ${en ? 'Go to Smart Route Planner' : '前往智能安排路線'}</button></div>
          </div>`;
      } else {
        const curLine = lines.find((l) => l.id === selectedLineId) || lines[0];
        selectedLineId = curLine.id;
        if (!draftStops.length) draftStops = [...curLine.stops];

        const mag = isMaglevLine(curLine);
        const { adj } = buildTrackGraph(st, mag);
        const head = draftStops[0];
        const tail = draftStops[draftStops.length - 1];
        const headNbrs = (adj.get(head) || []).map((e) => e.to).filter((id) => !draftStops.includes(id));
        const tailNbrs = (adj.get(tail) || []).map((e) => e.to).filter((id) => !draftStops.includes(id));

        // Find all reachable cities for mid-route detour insertion
        const detourTargets = Array.from(adj.keys()).filter((id) => !draftStops.includes(id)).slice(0, 40);

        const origKm = calcRouteKm(st, curLine.stops);
        const newKm = calcRouteKm(st, draftStops);
        const deltaKm = newKm - origKm;
        const changed = JSON.stringify(curLine.stops) !== JSON.stringify(draftStops);
        const fee = st.mode === 'sandbox' ? 0 : 15;

        const stopChips = draftStops.map((sid, idx) => {
          const isTerm = idx === 0 || idx === draftStops.length - 1;
          const canRemove = draftStops.length > 2 && (
            isTerm ||
            ((adj.get(draftStops[idx - 1]) || []).some((e) => e.to === draftStops[idx + 1]))
          );
          return `${idx > 0 ? '<span class="v46-arrow">→</span>' : ''}
            <span class="v46-stop-chip ${isTerm ? 'term' : ''}">
              ${getCityName(st, sid)}
              ${canRemove ? `<button type="button" data-rm-stop="${idx}" title="${en ? 'Remove / Bypass stop' : '移除／跳過此站'}">✕</button>` : ''}
            </span>`;
        }).join('');

        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-panel">
            <div class="v46-row-between">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <label style="font-size:13px;font-weight:700;">${en ? 'Select Operating Line:' : '選擇營運中路線：'}</label>
                <select id="v46-line-sel" class="v46-select">
                  ${lines.map((l) => `<option value="${l.id}" ${l.id === curLine.id ? 'selected' : ''}>${l.name} (${l.stops.length} ${en ? 'stops' : '站'})</option>`).join('')}
                </select>
                <span class="v46-badge blue">${mag ? (en ? 'Maglev Guideway' : '超導磁浮專線') : (en ? 'Standard HSR Steel' : '標準高鐵鋼軌')}</span>
              </div>
              <div style="font-size:12.5px;font-weight:700;color:#334155;">
                ${en ? 'Route Length:' : '路線總長：'} ${newKm.toLocaleString()} km (${deltaKm >= 0 ? '+' : ''}${deltaKm} km)
              </div>
            </div>

            <div class="v46-stop-chain">${stopChips}</div>

            <div class="v46-action-grid">
              <div class="v46-action-box">
                <h4>➕ ${en ? 'Extend Start / End Along Built Tracks' : '沿已鋪軌道延伸起點／終點'}</h4>
                <div class="v46-btn-row">
                  <select id="v46-ext-head" class="v46-select" style="min-width:160px;flex:1;">
                    <option value="">${headNbrs.length ? (en ? 'Prepend before start…' : '從起點向前延伸…') : (en ? 'No connected head track' : '起點無其他已鋪鄰站')}</option>
                    ${headNbrs.map((id) => `<option value="${id}">${getCityName(st, id)}</option>`).join('')}
                  </select>
                  <button type="button" class="v46-btn" id="v46-btn-head" ${headNbrs.length ? '' : 'disabled'}>${en ? 'Prepend' : '加到起點'}</button>
                </div>
                <div class="v46-btn-row">
                  <select id="v46-ext-tail" class="v46-select" style="min-width:160px;flex:1;">
                    <option value="">${tailNbrs.length ? (en ? 'Append after terminus…' : '從終點向後延伸…') : (en ? 'No connected tail track' : '終點無其他已鋪鄰站')}</option>
                    ${tailNbrs.map((id) => `<option value="${id}">${getCityName(st, id)}</option>`).join('')}
                  </select>
                  <button type="button" class="v46-btn" id="v46-btn-tail" ${tailNbrs.length ? '' : 'disabled'}>${en ? 'Append' : '加到終點'}</button>
                </div>
              </div>

              <div class="v46-action-box">
                <h4>🔀 ${en ? 'Smart Detour to Another Built Station' : '智能繞道加經指定已鋪軌車站'}</h4>
                <div class="v46-btn-row">
                  <select id="v46-detour-target" class="v46-select" style="min-width:180px;flex:1;">
                    <option value="">${detourTargets.length ? (en ? 'Pick station to detour via…' : '選擇要繞道加經的車站…') : (en ? 'All built stations already on line' : '已涵蓋所有相連車站')}</option>
                    ${detourTargets.map((id) => `<option value="${id}">${getCityName(st, id)}</option>`).join('')}
                  </select>
                  <button type="button" class="v46-btn primary" id="v46-btn-detour" ${detourTargets.length ? '' : 'disabled'}>${en ? 'Auto-Detour' : '自動計算繞道'}</button>
                </div>
                <div class="v46-btn-row">
                  <button type="button" class="v46-btn" id="v46-btn-rev">⇄ ${en ? 'Reverse Direction' : '反轉運行方向'}</button>
                  <button type="button" class="v46-btn" id="v46-btn-reset" ${changed ? '' : 'disabled'}>↩️ ${en ? 'Reset Draft' : '還原草稿'}</button>
                </div>
              </div>
            </div>

            <div class="v46-row-between">
              <span style="font-size:12.5px;color:#475569;">
                ${en ? `Zero demolition! Keeps line ID, stats & fleet intact. Signaling fee: $${fee}M.` : `免廢線、免重買車隊！保留原線歷史與所有列車，僅收號誌改道費 $${fee}M。`}
              </span>
              <button type="button" class="v46-btn ok" id="v46-apply-reroute" ${changed ? '' : 'disabled'}>
                ✅ ${en ? 'Apply Live Reroute' : '確認套用改道（不廢線）'}
              </button>
            </div>
          </div>`;
      }
    } else {
      const { totalBuiltStations, plans } = buildSmartPlans(st);
      if (!plans.length) {
        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-panel">
            <strong>${en ? 'Build at least one track segment first.' : '請先在地圖上鋪設至少一段軌道，系統即可為你智能排線。'}</strong>
          </div>`;
      } else {
        const selPlan = plans.find((p) => p.id === selectedStrategyId) || plans[0];
        selectedStrategyId = selPlan.id;

        const stratCards = plans.map((p) => `
          <div class="v46-strat-card ${p.id === selPlan.id ? 'selected' : ''}" data-pick-strat="${p.id}">
            <div class="v46-strat-head">
              <h4>${en ? p.enName : p.zhName}</h4>
              <span class="v46-badge">${en ? 'ROI' : '性價比'} ${p.grade}</span>
            </div>
            <p class="v46-strat-desc">${en ? p.enDesc : p.zhDesc}</p>
            <div class="v46-strat-metrics">
              <span>🚉 ${en ? 'Coverage' : '車站覆蓋'}: ${p.coveredCount}/${totalBuiltStations} (${p.coveragePct}%)</span>
              <span>🚆 ${p.lines.length} ${en ? 'Lines' : '條線'}</span>
              <span>🚄 ${p.totalTrains} ${en ? 'Trains' : '組車'}</span>
              <span>📉 ${en ? 'Overlap' : '重疊率'} ${p.overlapPct}%</span>
            </div>
          </div>
        `).join('');

        const lineRows = selPlan.lines.map((ln) => `
          <div class="v46-plan-line-row">
            <div>
              <span class="v46-dot" style="background:${ln.color}"></span>
              <strong>${ln.name}</strong>
              <span style="color:#475569;margin-left:8px;">${ln.stops.map((id) => getCityName(st, id)).join(' → ')}</span>
            </div>
            <div style="font-weight:700;color:#334155;white-space:nowrap;">
              ${ln.km.toLocaleString()} km · ${ln.trainCount} ${en ? 'trains' : '組車'}
            </div>
          </div>
        `).join('');

        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-strat-grid">${stratCards}</div>
          <div class="v46-panel">
            <div class="v46-row-between">
              <div>
                <strong>📋 ${en ? `Preview: ${selPlan.enName} (${selPlan.lines.length} Lines · ${selPlan.totalKm.toLocaleString()} km)` : `方案預覽：${selPlan.zhName}（共 ${selPlan.lines.length} 條線・總長 ${selPlan.totalKm.toLocaleString()} km）`}</strong>
                <div style="font-size:12px;color:#475569;margin-top:2px;">${en ? 'Auto-backs up your current save before applying. All built tracks remain untouched.' : '套用前會自動備份現有進度至 V41 存檔槽，所有已鋪軌道完整保留。'}</div>
              </div>
              <div class="v46-btn-row">
                <button type="button" class="v46-btn primary" id="v46-apply-replace">✨ ${en ? 'Apply & Replace Lines' : '一鍵套用此排佈（重整全網路線）'}</button>
                <button type="button" class="v46-btn ok" id="v46-apply-append">➕ ${en ? 'Append Alongside Existing' : '追加為新路線（保留舊線）'}</button>
              </div>
            </div>
            <div class="v46-plan-lines">${lineRows}</div>
          </div>`;
      }
    }

    modal.innerHTML = `
      <div class="v46-head">
        <div>
          <h3>🔀 ${en ? 'Live Line Rerouting & Smart Route Planner (V46)' : '營運路線「免廢線改道」與「智能排線規劃師」（V46）'}</h3>
          <div class="v46-head-sub">${en ? 'Modify active routes in-place without demolition · 4 cost-optimal auto-routing layouts on built tracks' : '直接為營運中路線延伸／繞道／跳站而不必廢線・於已鋪設軌道上智能生成四種高性價比線網方案'}</div>
        </div>
        <button type="button" class="v46-close" id="v46-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v46-tabs">
        <button type="button" class="v46-tab ${activeTab === 'reroute' ? 'active' : ''}" data-tab="reroute">🔀 ${en ? 'Live Line Rerouting' : '營運中路線改道（免廢線）'}</button>
        <button type="button" class="v46-tab ${activeTab === 'smart' ? 'active' : ''}" data-tab="smart">🧠 ${en ? 'Smart Route Planner (4 Plans)' : '智能安排路線（四種最佳方案）'}</button>
      </div>
      <div class="v46-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v46-close-btn').addEventListener('click', closeV46);
    modal.querySelectorAll('.v46-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV46(); });
    });

    const jumpSmart = modal.querySelector('#v46-jump-smart');
    if (jumpSmart) jumpSmart.addEventListener('click', () => { activeTab = 'smart'; renderV46(); });

    // Reroute tab wiring
    const lineSel = modal.querySelector('#v46-line-sel');
    if (lineSel) {
      lineSel.addEventListener('change', () => {
        selectedLineId = lineSel.value;
        const ln = st.lines.find((l) => l.id === selectedLineId);
        draftStops = ln ? [...ln.stops] : [];
        renderV46();
      });
    }

    modal.querySelectorAll('[data-rm-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rmStop);
        if (draftStops.length > 2) {
          draftStops.splice(idx, 1);
          renderV46();
        }
      });
    });

    const btnHead = modal.querySelector('#v46-btn-head');
    if (btnHead) btnHead.addEventListener('click', () => {
      const v = modal.querySelector('#v46-ext-head')?.value;
      if (v) { draftStops.unshift(v); renderV46(); }
    });

    const btnTail = modal.querySelector('#v46-btn-tail');
    if (btnTail) btnTail.addEventListener('click', () => {
      const v = modal.querySelector('#v46-ext-tail')?.value;
      if (v) { draftStops.push(v); renderV46(); }
    });

    const btnDetour = modal.querySelector('#v46-btn-detour');
    if (btnDetour) btnDetour.addEventListener('click', () => {
      const target = modal.querySelector('#v46-detour-target')?.value;
      if (!target || !st) return;
      const curLine = st.lines.find((l) => l.id === selectedLineId);
      const { adj } = buildTrackGraph(st, curLine ? isMaglevLine(curLine) : false);
      // Try inserting via shortest path from tail or head to target
      const pTail = shortestPath(adj, draftStops[draftStops.length - 1], target);
      const pHead = shortestPath(adj, target, draftStops[0]);
      if (pTail && (!pHead || pTail.length <= pHead.length)) {
        pTail.slice(1).forEach((id) => { if (!draftStops.includes(id)) draftStops.push(id); });
        renderV46();
        showMsg(en ? `Auto-routed extension via ${getCityName(st, target)}!` : `已沿現有軌道自動計算延伸繞道至「${getCityName(st, target)}」！`);
      } else if (pHead) {
        const add = pHead.slice(0, -1).filter((id) => !draftStops.includes(id));
        draftStops = [...add, ...draftStops];
        renderV46();
        showMsg(en ? `Auto-routed head extension via ${getCityName(st, target)}!` : `已沿現有軌道自動延伸起點至「${getCityName(st, target)}」！`);
      } else {
        showMsg(en ? 'No connected track path to that station.' : '該車站與本線軌道尚未連通。', true);
      }
    });

    const btnRev = modal.querySelector('#v46-btn-rev');
    if (btnRev) btnRev.addEventListener('click', () => { draftStops.reverse(); renderV46(); });

    const btnReset = modal.querySelector('#v46-btn-reset');
    if (btnReset) btnReset.addEventListener('click', () => {
      const ln = st.lines.find((l) => l.id === selectedLineId);
      draftStops = ln ? [...ln.stops] : [];
      renderV46();
    });

    const btnApplyReroute = modal.querySelector('#v46-apply-reroute');
    if (btnApplyReroute) btnApplyReroute.addEventListener('click', () => {
      const res = applyLiveReroute(st, selectedLineId, draftStops);
      if (res.ok) {
        renderV46();
        showMsg(en
          ? `Rerouted "${res.line.name}" live without demolition! (${res.line.stops.length} stops)`
          : `已成功為「${res.line.name}」完成免廢線改道！（現共 ${res.line.stops.length} 站，原車隊已無縫重錨）`);
      } else {
        showMsg(res.reason, true);
      }
    });

    // Smart Planner tab wiring
    modal.querySelectorAll('[data-pick-strat]').forEach((card) => {
      card.addEventListener('click', () => {
        selectedStrategyId = card.dataset.pickStrat;
        renderV46();
      });
    });

    const applyRep = modal.querySelector('#v46-apply-replace');
    if (applyRep) applyRep.addEventListener('click', () => {
      const { plans } = buildSmartPlans(st);
      const sel = plans.find((p) => p.id === selectedStrategyId) || plans[0];
      const res = applySmartPlanToGame(st, sel, true);
      if (res.ok) {
        selectedLineId = st.lines[0] ? st.lines[0].id : null;
        draftStops = st.lines[0] ? [...st.lines[0].stops] : [];
        renderV46();
        showMsg(en
          ? `Applied "${sel.enName}"! Created ${res.lineCount} optimal lines (${res.trainCount} trains) on your built tracks.`
          : `已套用「${sel.zhName}」！已於現有軌道自動部署 ${res.lineCount} 條最佳路線（共 ${res.trainCount} 組列車），舊進度已自動備份。`);
      }
    });

    const applyApp = modal.querySelector('#v46-apply-append');
    if (applyApp) applyApp.addEventListener('click', () => {
      const { plans } = buildSmartPlans(st);
      const sel = plans.find((p) => p.id === selectedStrategyId) || plans[0];
      const res = applySmartPlanToGame(st, sel, false);
      if (res.ok) {
        renderV46();
        showMsg(en
          ? `Appended ${res.lineCount} smart lines alongside your existing network!`
          : `已追加 ${res.lineCount} 條智能推薦路線至現有路網（原線完整保留）！`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. WIRE INTO V34 MORE MENU & ESC KEY
     ------------------------------------------------------------------------ */
  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v46-menu-planner-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v46-menu-planner-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => { menu.classList.remove('open'); openV46('reroute'); });
      menu.prepend(btn);
    }
    btn.textContent = en ? '🔀 Live Reroute & Smart Planner (V46)' : '🔀 路線改道與智能排線（V46）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v46-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV46();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  if (window.__RAIL_BUS && typeof window.__RAIL_BUS.onTick1s === 'function') {
    window.__RAIL_BUS.onTick1s((t) => { if (t <= 10 || t % 5 === 0) wireIntoMoreMenu(); });
  } else {
    setInterval(wireIntoMoreMenu, 2500);
  }
  setTimeout(wireIntoMoreMenu, 650);

  window.V46_REROUTE_PLANNER = {
    version: '46.0',
    open: openV46,
    close: closeV46,
    buildSmartPlans: () => buildSmartPlans(getState()),
    applyLiveReroute: (lineId, newStops) => applyLiveReroute(getState(), lineId, newStops),
    applySmartPlan: (strategyId, replaceExisting = true) => {
      const st = getState();
      const { plans } = buildSmartPlans(st);
      const p = plans.find((x) => x.id === strategyId) || plans[0];
      return applySmartPlanToGame(st, p, replaceExisting);
    }
  };
})();
