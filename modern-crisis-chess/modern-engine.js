// modern-engine.js — Complete Rules Engine, 2 AP Combined-Arms, SAM/EW/Armor/DEFCON/Will, AI, UI & Self-Audit
(function (global) {
  'use strict';

  const UNIT_SPECS = {
    c2:           { nameZh: '戰區指揮中心', nameEn: 'Command HQ',      domain: 'land', value: 99999, vehicle: false, air: false, sea: false, armor: false, standoff: null, desc: '全向移動 1 格（摧毀即敗）；周圍 1 格我軍免疫首次降士氣。' },
    mbt:          { nameZh: '主戰坦克',     nameEn: 'Main Battle Tank', domain: 'land', value: 650,   vehicle: true,  air: false, sea: false, armor: true,  standoff: null, desc: '直線最多 4 格；2 HP 複合裝甲；禁入森林/山地/廢墟/雷區。' },
    mech:         { nameZh: '機械化步兵',   nameEn: 'Mech Infantry',    domain: 'land', value: 180,   vehicle: false, air: false, sea: false, armor: false, standoff: null, desc: '前進 1–2 格、斜前吃子或側移 1 格；可在民區 C 安全作戰。' },
    atgm:         { nameZh: '反戰車飛彈組', nameEn: 'ATGM Team',        domain: 'land', value: 380,   vehicle: false, air: false, sea: false, armor: false, standoff: { min: 1, max: 2, dirs: 'all', ap: true, cd: 0 }, desc: '全向 1 格；1–2 格超視距破甲飛彈，一擊貫穿坦克複合裝甲。' },
    specops:      { nameZh: '特種部隊',     nameEn: 'Special Forces',   domain: 'land', value: 520,   vehicle: false, air: false, sea: false, armor: false, standoff: null, desc: '馬步＋全向 1 格；可越雷區與地道 T；移動後自動雷射標定相鄰敵軍。' },
    guerrilla:    { nameZh: '游擊隊',       nameEn: 'Guerrilla',        domain: 'land', value: 260,   vehicle: false, air: false, sea: false, armor: false, standoff: null, desc: '全向 1 格＋斜向 2 格；可用地道 T 瞬移；於 f/m/C 獲隱匿免遠射。' },
    mlrs:         { nameZh: '多管精準火箭', nameEn: 'MLRS / HIMARS',    domain: 'land', value: 560,   vehicle: true,  air: false, sea: false, armor: false, standoff: { min: 3, max: 5, dirs: 'ortho', ap: false, cd: 1, heavy: true }, desc: '直線 2 格；3–5 格直線火箭(CD 1)；可全圖打擊被雷射標定目標。' },
    sam:          { nameZh: '機動防空飛彈', nameEn: 'SAM / IADS',       domain: 'land', value: 540,   vehicle: true,  air: false, sea: false, armor: false, standoff: null, desc: '全向 1 格；投射半徑 2 格紅圈自動攔截敵機(後 CD 1)；怕 SEAD/EW。' },
    ew:           { nameZh: '電子戰干擾車', nameEn: 'EW Jammer',        domain: 'land', value: 480,   vehicle: true,  air: false, sea: false, armor: false, standoff: null, desc: '直線 2 格；周圍 2 格癱瘓無人機、關閉敵方 SAM 與精準鎖定。' },
    helo:         { nameZh: '攻擊直升機',   nameEn: 'Gunship / Air Cav',domain: 'air',  value: 550,   vehicle: false, air: true,  sea: false, armor: false, standoff: { min: 1, max: 2, dirs: 'all', ap: false, cd: 0 }, desc: '全向 2 格越障；可搭載相鄰步兵/特戰同步機降；易遭 SAM 攔截。' },
    sead:         { nameZh: '反輻射戰機',   nameEn: 'SEAD Wild Weasel', domain: 'air',  value: 640,   vehicle: false, air: true,  sea: false, armor: false, standoff: { min: 1, max: 3, dirs: 'all', ap: false, cd: 1 }, desc: '斜線任意格；3 格反輻射飛彈(CD 1)；免疫 SAM 首次攔截，專拆防空。' },
    stealth:      { nameZh: '隱形攻擊機',   nameEn: 'Stealth Striker',  domain: 'air',  value: 780,   vehicle: false, air: true,  sea: false, armor: false, standoff: { min: 1, max: 3, dirs: 'all', ap: false, cd: 0, heavy: true }, desc: '全向任意格；隱形狀態免疫 SAM 攔截（開火後顯形 1 回合）。' },
    ucav:         { nameZh: '察打無人機',   nameEn: 'UCAV / FPV',       domain: 'air',  value: 340,   vehicle: false, air: true,  sea: false, armor: false, standoff: { min: 2, max: 3, dirs: 'all', ap: true, cd: 0 }, desc: '全向 3 格越障；2–3 格破甲打擊；陣亡不扣政治意志；進 EW 墜毀。' },
    aegis:        { nameZh: '神盾驅逐艦',   nameEn: 'Aegis Destroyer',  domain: 'sea',  value: 720,   vehicle: false, air: false, sea: true,  armor: true,  standoff: { min: 2, max: 4, dirs: 'ortho', ap: false, cd: 1, heavy: true }, desc: '海域直線任意格；2 HP 複合裝甲；2–4 格巡弋飛彈＋2 格防空傘。' },
    missile_boat: { nameZh: '飛彈快艇/無人艇', nameEn: 'Missile Boat / USV', domain: 'sea', value: 420, vehicle: false, air: false, sea: true,  armor: false, standoff: { min: 2, max: 3, dirs: 'all', ap: true, cd: 1 }, desc: '海域馬步＋1 格滑行；2–3 格反艦破甲飛彈，專克神盾艦與旗艦。' },
    vip:          { nameZh: '關鍵載具/人質', nameEn: 'Convoy / VIP',     domain: 'land', value: 300,   vehicle: false, air: false, sea: false, armor: false, standoff: null, desc: '無攻擊能力，依關卡執行護航、空運撤離或危機隔離任務。' }
  };

  const ELITE_TYPES = new Set(['mbt', 'stealth', 'helo', 'specops', 'aegis']);
  const HEAVY_TYPES = new Set(['mlrs', 'stealth', 'aegis']);
  const GLOBAL_DESIGNATE_STRIKERS = new Set(['mlrs', 'stealth', 'sead', 'aegis']);

  function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function cheb(r1, c1, r2, c2) { return Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2)); }
  function opp(side) { return side === 'blue' ? 'red' : 'blue'; }

  function pieceDomain(p) {
    if (p.domain) return p.domain;
    return UNIT_SPECS[p.type].domain;
  }

  function isTileLegalForPiece(p, ch) {
    const dom = pieceDomain(p);
    if (dom === 'air') return true;
    if (dom === 'sea') return ch === '~' || ch === 'b' || ch === 'F';
    // Land
    if (ch === '~') return false;
    const spec = UNIT_SPECS[p.type];
    if (spec.vehicle) {
      if (ch === 'f' || ch === 'm' || ch === 'u' || ch === 'x') return false;
    }
    if (ch === 'x' && p.type !== 'specops') return false;
    return true;
  }

  function cloneState(state) {
    return {
      levelId: state.levelId,
      chapter: state.chapter,
      isPuzzle: state.isPuzzle,
      biome: state.biome,
      missionType: state.missionType,
      goalCount: state.goalCount,
      turnLimit: state.turnLimit,
      tideEnabled: state.tideEnabled,
      tideState: state.tideState,
      defcon: state.defcon,
      politicalWill: state.politicalWill,
      turn: state.turn,
      activeSide: state.activeSide,
      ap: state.ap,
      winner: state.winner,
      winReason: state.winReason,
      vipEscaped: state.vipEscaped,
      defcon2Reinforced: state.defcon2Reinforced,
      midEventTriggered: state.midEventTriggered,
      trumpUsed: state.trumpUsed,
      blueLostCount: state.blueLostCount,
      civPenaltyCount: state.civPenaltyCount,
      map: state.map.slice(),
      smokeTiles: state.smokeTiles.map(s => ({ r: s.r, c: s.c })),
      pieces: state.pieces.map(p => ({ ...p })),
      stats: { ...state.stats }
    };
  }

  function createGameState(campaign) {
    let nextId = 1;
    const pieces = campaign.pieces.map(raw => {
      const spec = UNIT_SPECS[raw.type];
      const hasArmor = raw.armor !== undefined ? !!raw.armor : !!spec.armor;
      return {
        id: nextId++,
        type: raw.type,
        side: raw.side,
        r: raw.r,
        c: raw.c,
        domain: raw.domain || spec.domain,
        armor: hasArmor,
        maxArmor: hasArmor,
        cooldown: 0,
        stealthed: raw.type === 'stealth',
        designated: false,
        seadShield: raw.type === 'sead',
        actedThisTurn: false,
        brinkTarget: !!raw.brinkTarget
      };
    });

    return {
      levelId: campaign.id,
      chapter: campaign.chapter,
      isPuzzle: !!campaign.isPuzzle,
      biome: campaign.biome || 'steppe',
      missionType: campaign.missionType,
      goalCount: campaign.goalCount || 1,
      turnLimit: campaign.turnLimit || 12,
      tideEnabled: !!campaign.tideEnabled,
      tideState: 0,
      defcon: campaign.defconStart !== undefined ? campaign.defconStart : 4,
      politicalWill: campaign.willStart !== undefined ? campaign.willStart : 80,
      turn: 1,
      activeSide: 'blue',
      ap: 2,
      winner: null,
      winReason: '',
      vipEscaped: 0,
      defcon2Reinforced: false,
      midEventTriggered: false,
      trumpUsed: false,
      blueLostCount: 0,
      civPenaltyCount: 0,
      map: campaign.map.slice(),
      smokeTiles: [],
      pieces,
      stats: {
        samIntercepts: 0,
        armorBlocks: 0,
        armorPierces: 0,
        ewCrashes: 0,
        ewJams: 0,
        laserDesignations: 0,
        laserStrikes: 0,
        tunnelTeleports: 0,
        defconTriggers: 0,
        brinkQuarantines: 0,
        civilianPenalties: 0
      }
    };
  }

  function getPieceAt(state, r, c) {
    for (let i = 0; i < state.pieces.length; i++) {
      const p = state.pieces[i];
      if (p.r === r && p.c === c) return p;
    }
    return null;
  }

  function isInSmoke(state, r, c) {
    for (let i = 0; i < state.smokeTiles.length; i++) {
      if (cheb(state.smokeTiles[i].r, state.smokeTiles[i].c, r, c) <= 1) return true;
    }
    return false;
  }

  function isJammedByEnemyEW(state, piece) {
    const enemy = opp(piece.side);
    for (let i = 0; i < state.pieces.length; i++) {
      const e = state.pieces[i];
      if (e.side === enemy && e.type === 'ew' && cheb(e.r, e.c, piece.r, piece.c) <= 2) {
        return true;
      }
    }
    return false;
  }

  function getActiveSamUnits(state, sideFilter) {
    const out = [];
    for (let i = 0; i < state.pieces.length; i++) {
      const p = state.pieces[i];
      if (sideFilter && p.side !== sideFilter) continue;
      if (p.type !== 'sam' && p.type !== 'aegis') continue;
      if (p.cooldown > 0) continue;
      if (isJammedByEnemyEW(state, p)) continue;
      if (isInSmoke(state, p.r, p.c)) continue;
      out.push(p);
    }
    return out;
  }

  function hasRadarBonus(state, side) {
    for (let i = 0; i < state.pieces.length; i++) {
      const p = state.pieces[i];
      if (p.side === side && state.map[p.r][p.c] === 'R') return true;
    }
    return false;
  }

  function isGuerrillaStealthed(state, target) {
    if (target.type !== 'guerrilla') return false;
    const ch = state.map[target.r][target.c];
    return ch === 'f' || ch === 'm' || ch === 'C';
  }

  function isTargetArmorPierced(state, attacker, target, isStandoff) {
    if (target.designated) return true;
    const tDom = pieceDomain(target);
    if (attacker.type === 'atgm' && tDom === 'land') return true;
    if (attacker.type === 'missile_boat' && tDom === 'sea') return true;
    if (attacker.type === 'ucav') {
      // UCAV pierces armor unless protected by active friendly SAM
      const sams = getActiveSamUnits(state, target.side);
      const protectedBySam = sams.some(s => cheb(s.r, s.c, target.r, target.c) <= 2);
      if (!protectedBySam) return true;
    }
    // Flanked by >= 2 adjacent enemies (excluding attacker if standoff? include all adjacent enemies)
    let adjEnemies = 0;
    for (let i = 0; i < state.pieces.length; i++) {
      const p = state.pieces[i];
      if (p.side === attacker.side && cheb(p.r, p.c, target.r, target.c) <= 1) adjEnemies++;
    }
    if (adjEnemies >= 2) return true;
    return false;
  }

  function generateMovesForPiece(state, p, ignoreActed) {
    const moves = [];
    if (!ignoreActed && p.actedThisTurn) return moves;
    const jammed = isJammedByEnemyEW(state, p);
    const enemy = opp(p.side);
    const dom = pieceDomain(p);

    const addSlide = (dirs, maxDist, canJump) => {
      for (const [dr, dc] of dirs) {
        for (let step = 1; step <= maxDist; step++) {
          const nr = p.r + dr * step, nc = p.c + dc * step;
          if (!inBounds(nr, nc)) break;
          const ch = state.map[nr][nc];
          if (!isTileLegalForPiece(p, ch)) {
            if (!canJump) break;
            continue;
          }
          const occ = getPieceAt(state, nr, nc);
          if (occ) {
            if (occ.side === enemy && p.type !== 'vip' && p.type !== 'ew') {
              moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: true });
            }
            if (!canJump) break;
          } else {
            moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: false });
          }
        }
      }
    };

    const addSteps = (offsets) => {
      for (const [dr, dc] of offsets) {
        const nr = p.r + dr, nc = p.c + dc;
        if (!inBounds(nr, nc)) continue;
        if (!isTileLegalForPiece(p, state.map[nr][nc])) continue;
        const occ = getPieceAt(state, nr, nc);
        if (occ) {
          if (occ.side === enemy && p.type !== 'vip' && p.type !== 'ew') {
            moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: true });
          }
        } else {
          moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: false });
        }
      }
    };

    const ORTHO = [[-1,0],[1,0],[0,-1],[0,1]];
    const DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]];
    const ALL8 = [...ORTHO, ...DIAG];
    const KNIGHT = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];

    // Movement by unit type
    switch (p.type) {
      case 'c2':
        addSteps(ALL8);
        break;
      case 'mbt':
        addSlide(ORTHO, 4, false);
        break;
      case 'mech': {
        const fwd = p.side === 'blue' ? -1 : 1;
        // Forward 1-2 (non-capture)
        for (let s = 1; s <= 2; s++) {
          const nr = p.r + fwd * s, nc = p.c;
          if (!inBounds(nr, nc) || !isTileLegalForPiece(p, state.map[nr][nc])) break;
          if (getPieceAt(state, nr, nc)) break;
          moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: false });
        }
        // Diagonal forward capture + side step 1
        for (const [dr, dc] of [[fwd, -1], [fwd, 1], [0, -1], [0, 1], [-fwd, 0]]) {
          const nr = p.r + dr, nc = p.c + dc;
          if (!inBounds(nr, nc) || !isTileLegalForPiece(p, state.map[nr][nc])) continue;
          const occ = getPieceAt(state, nr, nc);
          if (dr === fwd && dc !== 0) {
            if (occ && occ.side === enemy) moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: true });
          } else {
            if (!occ) moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: false });
            else if (occ.side === enemy && dr === 0) moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: true });
          }
        }
        break;
      }
      case 'atgm':
        addSteps(ALL8);
        break;
      case 'specops':
        addSteps([...ALL8, ...KNIGHT]);
        break;
      case 'guerrilla':
        addSteps(ALL8);
        addSlide(DIAG, 2, false);
        break;
      case 'mlrs':
        addSlide(ORTHO, 2, false);
        break;
      case 'sam':
        addSteps(ALL8);
        break;
      case 'ew':
        addSlide(ORTHO, 2, false);
        break;
      case 'helo':
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = p.r + dr, nc = p.c + dc;
            if (!inBounds(nr, nc)) continue;
            const occ = getPieceAt(state, nr, nc);
            if (!occ) moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: false });
            else if (occ.side === enemy) moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: true });
          }
        }
        break;
      case 'sead':
        addSlide(DIAG, 7, true);
        break;
      case 'stealth':
        addSlide(ALL8, 7, true);
        break;
      case 'ucav':
        for (let dr = -3; dr <= 3; dr++) {
          for (let dc = -3; dc <= 3; dc++) {
            if (dr === 0 && dc === 0) continue;
            if (Math.max(Math.abs(dr), Math.abs(dc)) > 3) continue;
            const nr = p.r + dr, nc = p.c + dc;
            if (!inBounds(nr, nc)) continue;
            const occ = getPieceAt(state, nr, nc);
            if (!occ) moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: nr, toC: nc, kind: 'move', capture: false });
          }
        }
        break;
      case 'aegis':
        addSlide(ORTHO, 7, false);
        break;
      case 'missile_boat':
        addSteps([...ALL8, ...KNIGHT]);
        break;
      case 'vip':
        addSlide(ALL8, dom === 'air' ? 2 : 1, dom === 'air');
        break;
    }

    // Tunnel Network Teleport (T -> any unoccupied T)
    if ((p.type === 'guerrilla' || p.type === 'specops') && state.map[p.r][p.c] === 'T') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if ((r !== p.r || c !== p.c) && state.map[r][c] === 'T' && !getPieceAt(state, r, c)) {
            moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: r, toC: c, kind: 'tunnel', capture: false });
          }
        }
      }
    }

    // Standoff Strikes (do not move self)
    const spec = UNIT_SPECS[p.type];
    if (spec.standoff && p.cooldown === 0) {
      const blockedByEW = jammed && (p.type === 'ucav' || p.type === 'mlrs');
      const blockedBySmoke = isInSmoke(state, p.r, p.c);
      if (!blockedByEW && !blockedBySmoke) {
        const rangeBonus = hasRadarBonus(state, p.side) ? 1 : 0;
        const maxR = spec.standoff.max + rangeBonus;
        const minR = spec.standoff.min;
        for (let i = 0; i < state.pieces.length; i++) {
          const t = state.pieces[i];
          if (t.side !== enemy) continue;
          if (t.stealthed && !t.designated) continue;
          if (isGuerrillaStealthed(state, t) && !t.designated) continue;
          if (isInSmoke(state, t.r, t.c) && !t.designated) continue;

          const d = cheb(p.r, p.c, t.r, t.c);
          const dr = Math.abs(p.r - t.r), dc = Math.abs(p.c - t.c);
          const isOrtho = (dr === 0 || dc === 0);
          const isDiag = (dr === dc);

          // Global laser-designated strike for MLRS, Stealth, SEAD, Aegis
          if (t.designated && GLOBAL_DESIGNATE_STRIKERS.has(p.type) && !jammed) {
            moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: t.r, toC: t.c, kind: 'standoff', capture: true, laserStrike: true });
            continue;
          }

          // Bunker B blocks non-precision standoff beyond range 2
          if (state.map[t.r][t.c] === 'B' && d > 2 && p.type !== 'stealth' && p.type !== 'sead') continue;

          if (d >= minR && d <= maxR) {
            if (spec.standoff.dirs === 'ortho' && !isOrtho) continue;
            if (spec.standoff.dirs === 'all' && !(isOrtho || isDiag || d <= 3)) continue;
            moves.push({ pieceId: p.id, fromR: p.r, fromC: p.c, toR: t.r, toC: t.c, kind: 'standoff', capture: true });
          }
        }
      }
    }

    // Deduplicate moves to same (toR, toC, kind)
    const seen = new Set();
    return moves.filter(m => {
      const k = `${m.toR},${m.toC},${m.kind}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function generateAllMoves(state, side, ignoreActed) {
    const out = [];
    for (let i = 0; i < state.pieces.length; i++) {
      const p = state.pieces[i];
      if (p.side !== side) continue;
      const pm = generateMovesForPiece(state, p, ignoreActed);
      for (let j = 0; j < pm.length; j++) out.push(pm[j]);
    }
    return out;
  }

  function isSideInCheck(state, side) {
    const king = state.pieces.find(p => p.side === side && p.type === 'c2');
    if (!king) return false;
    const enemy = opp(side);
    const enemyMoves = generateAllMoves(state, enemy, true);
    return enemyMoves.some(m => m.toR === king.r && m.toC === king.c && m.capture);
  }

  function applyMove(state, move, eventsOut) {
    const snap = cloneState(state);
    const ev = eventsOut || [];
    const p = state.pieces.find(x => x.id === move.pieceId);
    if (!p) return snap;

    const enemy = opp(p.side);
    const target = getPieceAt(state, move.toR, move.toC);
    const destTile = state.map[move.toR][move.toC];
    const isStandoff = move.kind === 'standoff';

    // Track if brinkmanship target attacked -> MAD DEFCON 1!
    if (state.missionType === 'brinkmanship' && target && target.brinkTarget) {
      state.defcon = 1;
      state.stats.defconTriggers++;
      state.winner = 'red';
      state.winReason = '核戰失控（DEFCON 1 / MAD）：向危機控管目標開火引發核升級共輸！';
      ev.push({ type: 'mad', text: state.winReason, r: move.toR, c: move.toC });
      return snap;
    }

    // Civilian Collateral Penalty check (C tile + heavy weapon)
    if (destTile === 'C' && target && HEAVY_TYPES.has(p.type) && p.side === 'blue') {
      state.politicalWill = Math.max(0, state.politicalWill - 25);
      state.civPenaltyCount++;
      state.stats.civilianPenalties++;
      ev.push({ type: 'civ', text: '【國際快報】重火力擊中民用市區(C)造成平民傷亡！政治意志 -25%！', r: move.toR, c: move.toC });
    }

    // Oilfield Ignition check
    if (destTile === 'O' && target) {
      if (!state.smokeTiles.some(s => s.r === move.toR && s.c === move.toC)) {
        state.smokeTiles.push({ r: move.toR, c: move.toC });
        ev.push({ type: 'smoke', text: '油田(O)起火燃燒，濃煙遮蔽周圍雷達與遠射！', r: move.toR, c: move.toC });
      }
    }

    let attackerSurvived = true;
    let movedToDest = false;

    if (move.kind === 'tunnel') {
      p.r = move.toR;
      p.c = move.toC;
      movedToDest = true;
      state.stats.tunnelTeleports++;
      ev.push({ type: 'tunnel', text: `${UNIT_SPECS[p.type].nameZh} 經地下坑道(T)瞬移至 (${move.toR},${move.toC})！`, r: move.toR, c: move.toC });
    } else if (isStandoff) {
      // Standoff strike: shooter stays in place
      const spec = UNIT_SPECS[p.type];
      if (spec.standoff && spec.standoff.cd > 0) p.cooldown = spec.standoff.cd;
      if (p.type === 'stealth') p.stealthed = false;
      if (move.laserStrike) state.stats.laserStrikes++;

      if (target) {
        const pierced = isTargetArmorPierced(state, p, target, true);
        if (target.armor && !pierced) {
          target.armor = false;
          state.stats.armorBlocks++;
          ev.push({ type: 'armor', text: `${UNIT_SPECS[target.type].nameZh} 複合裝甲格擋！護甲剝離！`, r: target.r, c: target.c });
        } else {
          if (target.armor && pierced) state.stats.armorPierces++;
          removePieceAndApplyWill(state, target, ev);
          ev.push({ type: 'strike', text: `${UNIT_SPECS[p.type].nameZh} 超視距擊毀 ${UNIT_SPECS[target.type].nameZh}！`, r: move.toR, c: move.toC, fromR: p.r, fromC: p.c });
        }
      }
    } else {
      // Physical Move / Melee Capture
      // Helo Air-Cav carry check: if helo moves to empty tile and has adjacent friendly mech/specops
      let carried = null;
      if (p.type === 'helo' && !target) {
        for (let i = 0; i < state.pieces.length; i++) {
          const ally = state.pieces[i];
          if (ally.side === p.side && (ally.type === 'mech' || ally.type === 'specops') && cheb(ally.r, ally.c, p.r, p.c) === 1 && !ally.actedThisTurn) {
            carried = ally;
            break;
          }
        }
      }

      if (target) {
        const pierced = isTargetArmorPierced(state, p, target, false);
        if (p.type === 'stealth') p.stealthed = false;
        if (target.armor && !pierced) {
          target.armor = false;
          state.stats.armorBlocks++;
          ev.push({ type: 'armor', text: `${UNIT_SPECS[target.type].nameZh} 複合裝甲擋下衝鋒！護甲受損！`, r: target.r, c: target.c });
        } else {
          if (target.armor && pierced) state.stats.armorPierces++;
          removePieceAndApplyWill(state, target, ev);
          p.r = move.toR;
          p.c = move.toC;
          movedToDest = true;
          ev.push({ type: 'capture', text: `${UNIT_SPECS[p.type].nameZh} 擊毀 ${UNIT_SPECS[target.type].nameZh}！`, r: move.toR, c: move.toC });
        }
      } else {
        p.r = move.toR;
        p.c = move.toC;
        movedToDest = true;
        if (carried && isTileLegalForPiece(carried, destTile)) {
          // Drop carried infantry adjacent to destination if open
          const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
          for (const [dr, dc] of dirs) {
            const drr = p.r + dr, dcc = p.c + dc;
            if (inBounds(drr, dcc) && !getPieceAt(state, drr, dcc) && isTileLegalForPiece(carried, state.map[drr][dcc])) {
              carried.r = drr; carried.c = dcc;
              ev.push({ type: 'carry', text: `直升機同步機降 ${UNIT_SPECS[carried.type].nameZh}！`, r: drr, c: dcc });
              break;
            }
          }
        }
      }

      // SAM Overwatch Interception for air units entering/stopping in active enemy SAM dome
      if (movedToDest && UNIT_SPECS[p.type].air) {
        const enemySams = getActiveSamUnits(state, enemy);
        for (const sam of enemySams) {
          if (cheb(sam.r, sam.c, p.r, p.c) <= 2) {
            if (p.type === 'stealth' && p.stealthed) continue;
            if (p.type === 'sead' && p.seadShield) {
              p.seadShield = false;
              sam.cooldown = 1;
              ev.push({ type: 'sam_evade', text: `SEAD 野鼬鼠免疫首次防空攔截並耗盡敵 SAM 彈藥！`, r: p.r, c: p.c });
              break;
            }
            // Intercepted & Shot Down!
            sam.cooldown = 1;
            state.stats.samIntercepts++;
            removePieceAndApplyWill(state, p, ev);
            attackerSurvived = false;
            ev.push({ type: 'sam_kill', text: `【防空攔截】敵方 ${UNIT_SPECS[sam.type].nameZh} 擊落我方 ${UNIT_SPECS[p.type].nameZh}（防空進入 CD 1）！`, r: p.r, c: p.c, fromR: sam.r, fromC: sam.c });
            break;
          }
        }
      }
    }

    // Special Forces Automatic Laser Designation after moving
    if (attackerSurvived && p.type === 'specops' && !isJammedByEnemyEW(state, p)) {
      let bestTarget = null;
      for (let i = 0; i < state.pieces.length; i++) {
        const e = state.pieces[i];
        if (e.side === enemy && cheb(p.r, p.c, e.r, e.c) <= 1) {
          if (!bestTarget || UNIT_SPECS[e.type].value > UNIT_SPECS[bestTarget.type].value) bestTarget = e;
        }
      }
      if (bestTarget && !bestTarget.designated) {
        bestTarget.designated = true;
        state.stats.laserDesignations++;
        ev.push({ type: 'designate', text: `🎯 特種部隊雷射標定 ${UNIT_SPECS[bestTarget.type].nameZh}！我方遠程火力可全圖斬首！`, r: bestTarget.r, c: bestTarget.c });
      }
    }

    // Track EW Jamming telemetry when EW moves near enemy SAM/UCAV
    if (attackerSurvived && p.type === 'ew') {
      const jammedAny = state.pieces.some(e => e.side === enemy && (e.type === 'sam' || e.type === 'ucav') && cheb(p.r, p.c, e.r, e.c) <= 2);
      if (jammedAny) state.stats.ewJams++;
    }

    // VIP Airlift / Evac arrival check
    if (attackerSurvived && p.type === 'vip' && p.side === 'blue') {
      const ch = state.map[p.r][p.c];
      const hasF = state.map.some(row => row.includes('F'));
      if (hasF ? ch === 'F' : ch === 'a') {
        state.vipEscaped++;
        state.politicalWill = Math.min(100, state.politicalWill + 10);
        const idx = state.pieces.findIndex(x => x.id === p.id);
        if (idx >= 0) state.pieces.splice(idx, 1);
        ev.push({ type: 'vip', text: `✈️ 護航目標(VIP)安全抵達撤離點！（政治意志 +10%）`, r: move.toR, c: move.toC });
      }
    }

    if (attackerSurvived) p.actedThisTurn = true;
    state.ap = Math.max(0, state.ap - 1);

    checkVictoryConditions(state, ev);
    return snap;
  }

  function removePieceAndApplyWill(state, victim, ev) {
    const idx = state.pieces.findIndex(x => x.id === victim.id);
    if (idx >= 0) state.pieces.splice(idx, 1);
    if (victim.side === 'blue') {
      state.blueLostCount++;
      // UCAV does NOT cost political will!
      if (ELITE_TYPES.has(victim.type)) {
        const hq = state.pieces.find(x => x.side === 'blue' && x.type === 'c2');
        const nearHQ = hq && cheb(hq.r, hq.c, victim.r, victim.c) <= 1;
        if (!nearHQ) {
          state.politicalWill = Math.max(0, state.politicalWill - 10);
          ev.push({ type: 'will', text: `精銳單位 ${UNIT_SPECS[victim.type].nameZh} 陣亡（政治意志 -10%）。`, r: victim.r, c: victim.c });
        }
      }
    }
  }

  function endTurnPhase(state, campaign, ev) {
    const out = ev || [];
    const endingSide = state.activeSide;

    // 1. EW Jammer crashes enemy UCAVs still inside EW zone at end of their turn
    for (let i = state.pieces.length - 1; i >= 0; i--) {
      const p = state.pieces[i];
      if (p.side === endingSide && p.type === 'ucav' && isJammedByEnemyEW(state, p)) {
        state.pieces.splice(i, 1);
        state.stats.ewCrashes++;
        out.push({ type: 'ew_crash', text: `⚡ 電子戰干擾場切斷訊號，${endingSide === 'blue' ? '我方' : '敵方'}無人機失聯墜毀！`, r: p.r, c: p.c });
      }
    }

    // 2. Switch side
    const nextSide = opp(endingSide);
    state.activeSide = nextSide;
    state.ap = 2;
    if (nextSide === 'blue') {
      state.turn++;
      // Tidal shift every 3 turns on Inchon
      if (state.tideEnabled && state.turn % 3 === 1) {
        state.tideState = 1 - state.tideState;
        state.map = state.map.map((row, ri) => ri === 4 ? (state.tideState ? 'bbbbbbbb' : '~b~~b~~b') : row);
        out.push({ type: 'tide', text: state.tideState ? '🌊 仁川潮汐退去：灘頭通路開啟！' : '🌊 仁川高潮湧入：泥灘轉為深海！' });
      }
      // Mid-game historical event trigger
      if (campaign && campaign.midEvent && !state.midEventTriggered && state.turn >= campaign.midEvent.turn) {
        state.midEventTriggered = true;
        applyMidEvent(state, campaign.midEvent, out);
      }
    }

    // 3. Reset actedThisTurn, tick cooldowns, re-stealth Stealth aircraft, clear expired designations
    for (let i = 0; i < state.pieces.length; i++) {
      const p = state.pieces[i];
      if (p.side === nextSide) {
        p.actedThisTurn = false;
        if (p.cooldown > 0) p.cooldown--;
        if (p.type === 'stealth') p.stealthed = true;
      } else {
        // Enemy designations expire after 1 full friendly turn
        if (p.designated) p.designated = false;
      }
    }

    checkVictoryConditions(state, out);
  }

  function applyMidEvent(state, mid, ev) {
    ev.push({ type: 'event', text: mid.zh });
    switch (mid.effect) {
      case 'will_plus_10': state.politicalWill = Math.min(100, state.politicalWill + 10); break;
      case 'will_plus_5': state.politicalWill = Math.min(100, state.politicalWill + 5); break;
      case 'will_minus_10': state.politicalWill = Math.max(5, state.politicalWill - 10); break;
      case 'will_minus_5': state.politicalWill = Math.max(5, state.politicalWill - 5); break;
      case 'air_boost':
        for (const p of state.pieces) {
          if (p.side === 'blue') { p.cooldown = 0; if (p.type === 'stealth') p.stealthed = true; }
        }
        break;
      case 'ew_pulse':
        for (const p of state.pieces) {
          if (p.side === 'red' && (p.type === 'sam' || p.type === 'ucav')) p.cooldown = 1;
        }
        break;
      case 'ignite_oil':
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            if (state.map[r][c] === 'O' && !state.smokeTiles.some(s => s.r === r && s.c === c)) {
              state.smokeTiles.push({ r, c });
            }
          }
        }
        break;
      default: break;
    }
  }

  function useStrategicTrump(state, campaign, ev) {
    const out = ev || [];
    if (state.trumpUsed || state.winner) return false;
    state.trumpUsed = true;
    state.defcon = Math.max(1, state.defcon - 1);
    state.stats.defconTriggers++;

    // DEFCON 1 MAD check
    if (state.defcon <= 1) {
      state.winner = 'red';
      state.winReason = '核戰失控（DEFCON 1 / MAD）：戰略升級突破紅線導致雙方共輸！';
      out.push({ type: 'mad', text: state.winReason });
      return true;
    }

    // DEFCON 2 Enemy Superpower Reinforcement
    if (state.defcon === 2 && !state.defcon2Reinforced) {
      state.defcon2Reinforced = true;
      const redHQ = state.pieces.find(p => p.side === 'red' && p.type === 'c2');
      if (redHQ) {
        const dirs = [[1,0],[0,1],[0,-1],[-1,0]];
        for (const [dr, dc] of dirs) {
          const nr = redHQ.r + dr, nc = redHQ.c + dc;
          if (inBounds(nr, nc) && !getPieceAt(state, nr, nc)) {
            const isSea = state.map[nr][nc] === '~';
            const rType = isSea ? 'missile_boat' : 'mech';
            state.pieces.push({
              id: 900 + state.turn, type: rType, side: 'red', r: nr, c: nc,
              domain: UNIT_SPECS[rType].domain, armor: false, maxArmor: false,
              cooldown: 0, stealthed: false, designated: false, seadShield: false, actedThisTurn: false
            });
            out.push({ type: 'alert', text: '【DEFCON 2 警報】敵方獲得超級大國緊急軍援增援！' });
            break;
          }
        }
      }
    }

    const eff = campaign && campaign.trumpCard ? campaign.trumpCard.effect : 'cruise_strike';
    if (eff === 'cruise_strike') {
      let best = null;
      for (const p of state.pieces) {
        if (p.side === 'red' && p.type !== 'c2' && !p.brinkTarget) {
          if (!best || UNIT_SPECS[p.type].value > UNIT_SPECS[best.type].value) best = p;
        }
      }
      if (best) {
        removePieceAndApplyWill(state, best, out);
        out.push({ type: 'strike', text: `☢️ 戰略王牌發動：精準摧毀敵方 ${UNIT_SPECS[best.type].nameZh}（DEFCON 降至 ${state.defcon}）！`, r: best.r, c: best.c });
      }
    } else if (eff === 'ew_pulse') {
      for (const p of state.pieces) if (p.side === 'red' && p.type === 'sam') p.cooldown = 2;
      out.push({ type: 'ew', text: `⚡ 全頻段電戰脈衝：敵方全體防空系統癱瘓（DEFCON 降至 ${state.defcon}）！` });
    } else if (eff === 'will_heal') {
      state.politicalWill = Math.min(100, state.politicalWill + 20);
      out.push({ type: 'event', text: `🕊️ 戰略外交與人道走廊啟動：政治意志 +20%（DEFCON 降至 ${state.defcon}）！` });
    } else {
      for (const p of state.pieces) if (p.side === 'blue') { p.cooldown = 0; p.actedThisTurn = false; }
      state.politicalWill = Math.min(100, state.politicalWill + 10);
      out.push({ type: 'event', text: `✈️ 緊急空運調度完成：我方戰備重置且政治意志 +10%（DEFCON 降至 ${state.defcon}）！` });
    }
    checkVictoryConditions(state, out);
    return true;
  }

  function checkVictoryConditions(state, ev) {
    if (state.winner) return;

    // 1. Political Will collapse
    if (state.politicalWill <= 0) {
      state.winner = 'red';
      state.winReason = '政治意志歸零（0%）：國內反戰浪潮與國際制裁迫使我方停火敗北！';
      return;
    }

    // 2. HQ destruction
    const blueHQ = state.pieces.find(p => p.side === 'blue' && p.type === 'c2');
    const redHQ = state.pieces.find(p => p.side === 'red' && p.type === 'c2');
    if (!blueHQ) {
      state.winner = 'red';
      state.winReason = '我方戰區指揮中心(HQ)被摧毀，指揮鏈崩解！';
      return;
    }
    if (!redHQ && state.missionType !== 'brinkmanship') {
      state.winner = 'blue';
      state.winReason = '精準瓦解敵方戰區指揮中心(HQ)，達成決定性戰略勝利！';
      return;
    }

    // 3. Mission-specific victory conditions
    if (state.missionType === 'airlift') {
      if (state.vipEscaped >= state.goalCount) {
        state.winner = 'blue';
        state.winReason = `全部 ${state.goalCount} 批護航/空運目標(VIP)成功抵達安全區！`;
        return;
      }
      const remainingVips = state.pieces.filter(p => p.side === 'blue' && p.type === 'vip').length;
      if (state.vipEscaped + remainingVips < state.goalCount) {
        state.winner = 'red';
        state.winReason = '關鍵護航目標(VIP)損失過重，無法達成撤離配額！';
        return;
      }
    } else if (state.missionType === 'sead') {
      const redSams = state.pieces.filter(p => p.side === 'red' && p.type === 'sam').length;
      if (redSams === 0) {
        state.winner = 'blue';
        state.winReason = '敵方防空飛彈網(IADS/SAM)已全面瓦解，奪得絕對制空權！';
        return;
      }
    } else if (state.missionType === 'ceasefire') {
      const fTiles = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (state.map[r][c] === 'F') fTiles.push({ r, c });
      if (fTiles.length > 0 && fTiles.every(ft => { const u = getPieceAt(state, ft.r, ft.c); return u && u.side === 'blue'; })) {
        state.winner = 'blue';
        state.winReason = '我軍成功佔領全部戰略據點(F)，迫使敵方接受停火條件！';
        return;
      }
    } else if (state.missionType === 'brinkmanship') {
      // Win by surrounding brinkTarget with >=2 adjacent blue units OR occupying all F tiles
      const bTarget = state.pieces.find(p => p.side === 'red' && p.brinkTarget);
      if (bTarget) {
        const adjBlue = state.pieces.filter(p => p.side === 'blue' && cheb(p.r, p.c, bTarget.r, bTarget.c) === 1).length;
        if (adjBlue >= 2) {
          state.stats.brinkQuarantines++;
          state.winner = 'blue';
          state.winReason = '零開火隔離威懾成功！敵方核心目標被迫無傷折返，危機和平降溫！';
          return;
        }
      }
      const fTiles = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (state.map[r][c] === 'F') fTiles.push({ r, c });
      if (fTiles.length > 0 && fTiles.every(ft => { const u = getPieceAt(state, ft.r, ft.c); return u && u.side === 'blue'; })) {
        state.stats.brinkQuarantines++;
        state.winner = 'blue';
        state.winReason = '成功建立外交緩衝區(F)並守住 DEFCON 紅線，危機和平落幕！';
        return;
      }
    } else if (state.missionType === 'survive') {
      const redCombatants = state.pieces.filter(p => p.side === 'red' && p.type !== 'c2').length;
      if (redCombatants === 0 || state.turn > state.turnLimit) {
        state.winner = 'blue';
        state.winReason = '成功堅守防線並瓦解敵軍攻勢，達成戰略目標！';
        return;
      }
    }

    // 4. Turn limit check for offensive missions
    if (state.turn > state.turnLimit && state.missionType !== 'survive') {
      state.winner = 'red';
      state.winReason = `超過 ${state.turnLimit} 回合作戰時限，局勢陷入長期僵局！`;
    }
  }

  // ===========================================================================
  // TACTICAL 2-AP AI & ADVISOR ENGINE
  // ===========================================================================
  function evaluateState(state, perspective) {
    if (state.winner === perspective) return 100000;
    if (state.winner === opp(perspective)) return -100000;
    let score = 0;
    const hasF = state.map.some(row => row.includes('F'));
    const fTiles = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (hasF ? state.map[r][c] === 'F' : state.map[r][c] === 'a') fTiles.push({ r, c });

    const redHQ = state.pieces.find(p => p.side === 'red' && p.type === 'c2');
    const blueHQ = state.pieces.find(p => p.side === 'blue' && p.type === 'c2');
    const brinkTarget = state.pieces.find(p => p.side === 'red' && p.brinkTarget);

    for (const p of state.pieces) {
      const sign = p.side === perspective ? 1 : -1;
      let val = UNIT_SPECS[p.type].value;
      if (p.type === 'c2') val = 4000;
      if (p.armor) val += 140;
      if (p.designated) val -= 260;
      if (p.cooldown > 0) val -= 45;
      // Positional incentives
      if (p.side === 'blue') {
        if (state.missionType === 'airlift' && p.type === 'vip' && fTiles.length) {
          const minD = Math.min(...fTiles.map(ft => cheb(p.r, p.c, ft.r, ft.c)));
          val += (8 - minD) * 95;
        } else if (state.missionType === 'brinkmanship' && brinkTarget) {
          const d = cheb(p.r, p.c, brinkTarget.r, brinkTarget.c);
          if (d === 1) val += 220;
          else val += (8 - d) * 35;
        } else if (state.missionType === 'ceasefire' && fTiles.length) {
          const minD = Math.min(...fTiles.map(ft => cheb(p.r, p.c, ft.r, ft.c)));
          val += (8 - minD) * 45;
        } else if (redHQ) {
          val += (8 - cheb(p.r, p.c, redHQ.r, redHQ.c)) * 18;
        }
      } else if (blueHQ) {
        val += (8 - cheb(p.r, p.c, blueHQ.r, blueHQ.c)) * 18;
      }
      score += sign * val;
    }
    score += (perspective === 'blue' ? 1 : -1) * (state.politicalWill * 4 + state.vipEscaped * 900);
    return score;
  }

  function scoreSingleMove(state, move, side) {
    const p = state.pieces.find(x => x.id === move.pieceId);
    const target = getPieceAt(state, move.toR, move.toC);
    let s = 0;

    // Never attack brinkTarget in brinkmanship!
    if (state.missionType === 'brinkmanship' && target && target.brinkTarget) return -999999;

    // Avoid SAM suicide for non-stealth/non-sead air
    if (move.kind === 'move' && p && UNIT_SPECS[p.type].air && !(p.type === 'stealth' && p.stealthed) && !(p.type === 'sead' && p.seadShield)) {
      const sams = getActiveSamUnits(state, opp(side));
      if (sams.some(sam => cheb(sam.r, sam.c, move.toR, move.toC) <= 2)) s -= 1200;
    }

    if (target) {
      let tv = target.type === 'c2' ? 5000 : UNIT_SPECS[target.type].value;
      if (state.missionType === 'sead' && target.type === 'sam') tv += 900;
      if (move.laserStrike) tv += 450;
      if (target.armor && !isTargetArmorPierced(state, p, target, move.kind === 'standoff')) tv *= 0.45;
      s += tv;
      // Avoid civilian collateral
      if (side === 'blue' && state.map[move.toR][move.toC] === 'C' && HEAVY_TYPES.has(p.type)) s -= 650;
    }

    if (move.kind === 'tunnel') {
      const eHQ = state.pieces.find(x => x.side === opp(side) && x.type === 'c2');
      s += (eHQ && cheb(move.toR, move.toC, eHQ.r, eHQ.c) < cheb(move.fromR, move.fromC, eHQ.r, eHQ.c)) ? 520 : 160;
    }
    if (p && p.type === 'vip' && side === 'blue') {
      const ch = state.map[move.toR][move.toC];
      if (ch === 'a' || ch === 'F') s += 2500;
    }
    if (state.map[move.toR][move.toC] === 'F') s += 240;
    if (state.map[move.toR][move.toC] === 'R') s += 110;
    if (p && p.type === 'ew') {
      const nearAir = state.pieces.some(e => e.side === opp(side) && (e.type === 'ucav' || e.type === 'sam') && cheb(move.toR, move.toC, e.r, e.c) <= 2);
      if (nearAir) s += 380;
    }
    if (p && p.type === 'specops') {
      const adjHigh = state.pieces.some(e => e.side === opp(side) && cheb(move.toR, move.toC, e.r, e.c) === 1);
      if (adjHigh) s += 280;
    }
    return s;
  }

  function chooseBestMove(state, side, noise) {
    const moves = generateAllMoves(state, side, false);
    if (!moves.length) return null;
    const jitter = noise || 0;

    // Pre-rank top 10 moves for fast lookahead
    const ranked = moves.map(m => ({ m, quick: scoreSingleMove(state, m, side) + (jitter ? (Math.random() - 0.5) * jitter : 0) }))
                        .sort((a, b) => b.quick - a.quick)
                        .slice(0, 12);

    let bestMove = ranked[0].m;
    let bestScore = -Infinity;

    for (const item of ranked) {
      const sim = cloneState(state);
      applyMove(sim, item.m);
      let val = evaluateState(sim, side);

      // 2-AP Combo lookahead if 1 AP remains!
      if (!sim.winner && sim.ap > 0) {
        const nextMoves = generateAllMoves(sim, side, false);
        if (nextMoves.length) {
          let best2 = -Infinity;
          const top2 = nextMoves.map(m2 => ({ m2, q: scoreSingleMove(sim, m2, side) }))
                                .sort((a, b) => b.q - a.q)
                                .slice(0, 5);
          for (const t2 of top2) {
            const sim2 = cloneState(sim);
            applyMove(sim2, t2.m2);
            const v2 = evaluateState(sim2, side);
            if (v2 > best2) best2 = v2;
          }
          val = best2;
        }
      }
      if (jitter) val += (Math.random() - 0.5) * jitter;
      if (val > bestScore) { bestScore = val; bestMove = item.m; }
    }
    return bestMove;
  }

  // ===========================================================================
  // SELF-AUDIT SUITE (Zero-Tolerance Static + Fairness + Reversibility Check)
  // ===========================================================================
  function runSelfAudit(campaignsList, eduDict) {
    const camps = campaignsList || global.CAMPAIGNS || [];
    const edu = eduDict || global.MODERN_EDU || {};
    const errors = [];
    const mapHashes = new Set();

    if (camps.length !== 42) errors.push(`Expected 42 levels, found ${camps.length}`);

    for (const camp of camps) {
      // 1. Unique map check
      const mapSig = camp.map.join('|');
      if (mapHashes.has(mapSig)) errors.push(`[${camp.id}] Duplicate terrain map!`);
      mapHashes.add(mapSig);

      // 2. Bilingual education completeness
      const e = edu[camp.id];
      const fields = ['titleEn', 'dateEn', 'zh', 'en', 'techShiftZh', 'techShiftEn', 'lessonZh', 'lessonEn', 'factZh', 'factEn'];
      if (!e) errors.push(`[${camp.id}] Missing bilingual edu entry`);
      else for (const f of fields) if (!e[f] || !String(e[f]).trim()) errors.push(`[${camp.id}] Empty edu field: ${f}`);

      // 3. Static unit coordinates, overlaps, terrain legality
      const occupied = new Set();
      const state = createGameState(camp);
      for (const p of state.pieces) {
        if (!inBounds(p.r, p.c)) errors.push(`[${camp.id}] Out of bounds piece ${p.type} at ${p.r},${p.c}`);
        const key = `${p.r},${p.c}`;
        if (occupied.has(key)) errors.push(`[${camp.id}] Overlapping pieces at ${key}`);
        occupied.add(key);
        const ch = state.map[p.r][p.c];
        if (!isTileLegalForPiece(p, ch)) errors.push(`[${camp.id}] Illegal terrain '${ch}' for ${p.type} (${p.domain}) at ${key}`);
      }

      // 4. Turn-1 fairness for 36 historical campaigns (non-puzzles)
      if (!camp.isPuzzle) {
        if (isSideInCheck(state, 'blue')) errors.push(`[${camp.id}] Blue starts inCheck on Turn 1!`);
        if (isSideInCheck(state, 'red')) errors.push(`[${camp.id}] Red starts inCheck on Turn 1!`);
        const t1Moves = generateAllMoves(state, 'blue', false);
        let found2ApWin = false;
        for (const m of t1Moves) {
          const sim = cloneState(state);
          applyMove(sim, m);
          if (sim.winner === 'blue') {
            errors.push(`[${camp.id}] Turn 1 instant 1-move win via ${m.fromR},${m.fromC}->${m.toR},${m.toC}!`);
            found2ApWin = true;
            break;
          }
          if (sim.winner === 'red' && camp.missionType !== 'brinkmanship') errors.push(`[${camp.id}] Turn 1 instant 1-move loss via ${m.fromR},${m.fromC}->${m.toR},${m.toC}!`);
          if (!found2ApWin && !sim.winner && sim.ap > 0) {
            const t2Moves = generateAllMoves(sim, 'blue', false);
            for (const m2 of t2Moves) {
              const sim2 = cloneState(sim);
              applyMove(sim2, m2);
              if (sim2.winner === 'blue') {
                errors.push(`[${camp.id}] Turn 1 instant 2-AP win via (${m.fromR},${m.fromC}->${m.toR},${m.toC}) + (${m2.fromR},${m2.fromC}->${m2.toR},${m2.toC})!`);
                found2ApWin = true;
                break;
              }
            }
          }
        }
      }

      // 5. Undo reversibility check
      const tMoves = generateAllMoves(state, 'blue', false);
      if (tMoves.length > 0) {
        const beforeJson = JSON.stringify(state);
        const snap = applyMove(state, tMoves[0]);
        const afterUndoJson = JSON.stringify(snap);
        if (beforeJson !== afterUndoJson) errors.push(`[${camp.id}] Snapshot/Undo state mismatch!`);
      }
    }

    return {
      ok: errors.length === 0,
      totalLevels: camps.length,
      uniqueMaps: mapHashes.size,
      errorCount: errors.length,
      errors
    };
  }

  // ===========================================================================
  // BROWSER UI CONTROLLER
  // ===========================================================================
  class CrisisUI {
    constructor() {
      this.campaigns = global.CAMPAIGNS || [];
      this.chapters = global.CHAPTERS || [];
      this.edu = global.MODERN_EDU || {};
      this.audio = new global.ModernAudioVFX();
      this.mapRenderer = new global.ModernMapRenderer();

      this.currentCampaign = this.campaigns[0];
      this.state = createGameState(this.currentCampaign);
      this.undoStack = [];
      this.selectedPiece = null;
      this.legalMoves = [];
      this.advisorMove = null;
      this.enemyIntents = [];

      this.filterMode = 'satellite';
      this.showSam = true;
      this.showEw = true;
      this.showIntent = true;
      this.actionPref = 'standoff';
      this.briefLang = 'both';
      this.activeChapterTab = 1;
      this.completedLevels = this.loadProgress();
      this.aiBusy = false;
      this.rafId = null;
      this.lastTime = 0;

      this.canvas = document.getElementById('boardCanvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.bindEvents();
      this.worldMap = global.ModernWorldMap ? new global.ModernWorldMap(this) : null;
      this.loadCampaign(this.campaigns[0].id, false);
      this.resizeCanvas();
      this.startLoop();
    }

    showWorldScreen() {
      const worldEl = document.getElementById('screen-world');
      const battleEl = document.getElementById('app');
      if (battleEl) battleEl.classList.remove('active');
      if (worldEl) worldEl.classList.add('active');
      document.body.classList.remove('era-coldwar');
      document.body.classList.add('era-modern');
      if (this.audio && typeof this.audio.setChapterMusic === 'function') this.audio.setChapterMusic(0);
      if (this.worldMap) this.worldMap.renderAll();
    }

    showBattleScreen(id, showBrief) {
      const worldEl = document.getElementById('screen-world');
      const battleEl = document.getElementById('app');
      if (worldEl) worldEl.classList.remove('active');
      if (battleEl) battleEl.classList.add('active');
      this.loadCampaign(id || this.currentCampaign.id, !!showBrief);
      requestAnimationFrame(() => this.resizeCanvas());
    }

    loadProgress() {
      try {
        const raw = localStorage.getItem('crisis_board_progress_v1');
        return raw ? JSON.parse(raw) : {};
      } catch (_) { return {}; }
    }

    saveProgress() {
      try { localStorage.setItem('crisis_board_progress_v1', JSON.stringify(this.completedLevels)); } catch (_) {}
    }

    getRankTitle() {
      const count = Object.keys(this.completedLevels).length;
      if (count >= 36) return `五星戰區司令 (${count}/42)`;
      if (count >= 24) return `聯合參謀上將 (${count}/42)`;
      if (count >= 14) return `作戰旅少將 (${count}/42)`;
      if (count >= 6)  return `聯合作戰上校 (${count}/42)`;
      if (count >= 2)  return `戰術指揮少校 (${count}/42)`;
      return `少尉參謀 (${count}/42)`;
    }

    bindEvents() {
      if (this.canvas) {
        this.canvas.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'touch') e.preventDefault();
          this.onBoardClick(e);
        });
      }
      window.addEventListener('resize', () => this.resizeCanvas());
      window.addEventListener('orientationchange', () => setTimeout(() => this.resizeCanvas(), 150));

      document.querySelectorAll('[data-mobile-tab]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          this.setMobileTab(e.currentTarget.getAttribute('data-mobile-tab') || 'left');
        });
      });

      const byId = (id) => document.getElementById(id);
      byId('btnEndTurn')?.addEventListener('click', () => this.handleEndTurn());
      byId('btnUndo')?.addEventListener('click', () => this.handleUndo());
      byId('btnAdvisor')?.addEventListener('click', () => this.handleAdvisor());
      byId('btnTrump')?.addEventListener('click', () => this.handleTrump());
      byId('trumpCardPanel')?.addEventListener('click', () => this.handleTrump());
      byId('btnRestart')?.addEventListener('click', () => this.loadCampaign(this.currentCampaign.id, false));
      byId('btnAudit')?.addEventListener('click', () => this.handleSelfAuditUI());
      byId('btnWorldAudit')?.addEventListener('click', () => this.handleSelfAuditUI());
      byId('btnBackWorld')?.addEventListener('click', () => this.showWorldScreen());
      byId('btnWorldQuickPlay')?.addEventListener('click', () => this.showBattleScreen(this.currentCampaign.id, false));
      byId('btnCampaigns')?.addEventListener('click', () => this.openCampaignModal());
      byId('btnBriefing')?.addEventListener('click', () => this.openBriefingModal());
      byId('btnSave')?.addEventListener('click', () => this.handleSaveGame());
      byId('btnLoad')?.addEventListener('click', () => this.handleLoadGame());
      byId('btnMute')?.addEventListener('click', (e) => {
        const m = this.audio.toggleMute();
        e.currentTarget.textContent = m ? '🔇' : '🔊';
      });
      ['btnMusicToggleWorld', 'btnMusicToggleBattle'].forEach(id => {
        byId(id)?.addEventListener('click', () => this.audio.toggleMusic());
      });
      ['btnMusicNextWorld', 'btnMusicNextBattle'].forEach(id => {
        byId(id)?.addEventListener('click', () => this.audio.nextTrack());
      });
      ['btnMusicPrevWorld', 'btnMusicPrevBattle'].forEach(id => {
        byId(id)?.addEventListener('click', () => this.audio.prevTrack());
      });
      byId('btnToggleSam')?.addEventListener('click', (e) => { this.showSam = !this.showSam; e.currentTarget.classList.toggle('active', this.showSam); });
      byId('btnToggleEw')?.addEventListener('click', (e) => { this.showEw = !this.showEw; e.currentTarget.classList.toggle('active', this.showEw); });
      byId('btnToggleIntent')?.addEventListener('click', (e) => { this.showIntent = !this.showIntent; e.currentTarget.classList.toggle('active', this.showIntent); });
      byId('btnActionPref')?.addEventListener('click', (e) => {
        this.actionPref = this.actionPref === 'standoff' ? 'melee' : 'standoff';
        const isStandoff = this.actionPref === 'standoff';
        e.currentTarget.textContent = isStandoff ? '🎯 優先防區外' : '⚔️ 優先近戰';
        e.currentTarget.classList.toggle('active', isStandoff);
        this.audio.play('ping');
        this.showToast(isStandoff ? '點擊重疊目標時：優先執行超視距防區外打擊' : '點擊重疊目標時：優先執行近戰突擊佔領');
      });

      document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          this.filterMode = e.currentTarget.getAttribute('data-filter');
          document.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('active', b === e.currentTarget));
          this.mapRenderer.cacheKey = '';
          this.audio.play('ping');
        });
      });

      document.querySelectorAll('[data-lang]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          this.briefLang = e.currentTarget.getAttribute('data-lang');
          document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('active', b === e.currentTarget));
          this.renderBriefingContent();
        });
      });

      document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const mid = e.currentTarget.getAttribute('data-close-modal');
          const el = document.getElementById(mid);
          if (el) el.classList.remove('open');
        });
      });

      byId('btnResultReplay')?.addEventListener('click', () => {
        byId('modalResult')?.classList.remove('open');
        this.loadCampaign(this.currentCampaign.id, false);
      });
      byId('btnResultNext')?.addEventListener('click', () => {
        byId('modalResult')?.classList.remove('open');
        const idx = this.campaigns.findIndex(c => c.id === this.currentCampaign.id);
        const next = this.campaigns[(idx + 1) % this.campaigns.length];
        this.loadCampaign(next.id, true);
      });
    }

    setMobileTab(tab) {
      const ws = document.getElementById('mainWorkspace');
      if (ws) {
        ws.classList.toggle('mobile-tab-left', tab !== 'right');
        ws.classList.toggle('mobile-tab-right', tab === 'right');
      }
      document.querySelectorAll('[data-mobile-tab]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-mobile-tab') === tab);
      });
    }

    resizeCanvas() {
      const wrap = document.getElementById('canvasWrap');
      if (!wrap || !this.canvas) return;
      let side;
      if (window.innerWidth <= 1040) {
        const vw = Math.min(wrap.clientWidth || window.innerWidth, window.innerWidth);
        const maxW = Math.max(256, vw - 16);
        const maxH = Math.floor(window.innerHeight * 0.56);
        side = Math.max(256, Math.min(maxW, maxH, 560));
      } else {
        side = Math.max(280, Math.floor(Math.min(wrap.clientWidth - 8, wrap.clientHeight - 8, 660)));
      }
      const aligned = Math.floor(side / 8) * 8;
      if (this.canvas.width !== aligned || this.canvas.height !== aligned) {
        this.canvas.width = aligned;
        this.canvas.height = aligned;
        this.mapRenderer.cacheKey = '';
      }
    }

    loadCampaign(id, showBrief) {
      const camp = this.campaigns.find(c => c.id === id) || this.campaigns[0];
      this.currentCampaign = camp;
      this.state = createGameState(camp);
      this.undoStack = [];
      this.selectedPiece = null;
      this.legalMoves = [];
      this.advisorMove = null;
      this.aiBusy = false;
      this.mapRenderer.cacheKey = '';
      const pEl = document.getElementById('unitPortrait');
      if (pEl) pEl.style.display = 'none';
      const uName = document.getElementById('unitName');
      const uDom = document.getElementById('unitDomain');
      const uDesc = document.getElementById('unitDesc');
      const uStats = document.getElementById('unitStats');
      if (uName) uName.textContent = '點選單位檢視規格';
      if (uDom) uDom.textContent = 'INFO';
      if (uDesc) uDesc.textContent = '點擊棋盤上任一單位查看移動、超視距射程、裝甲與特殊戰術技能。';
      if (uStats) uStats.innerHTML = '';
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('era-coldwar', 'era-modern');
        document.body.classList.add(camp.chapter >= 1 && camp.chapter <= 3 ? 'era-coldwar' : 'era-modern');
      }
      if (this.audio && typeof this.audio.setChapterMusic === 'function') this.audio.setChapterMusic(camp.chapter);
      this.computeEnemyIntents();
      this.clearLog();
      this.addLog(`【作戰啟動】${camp.year} ${camp.nameZh} — ${camp.gimmick}`, 'alert');
      this.updateHUD();
      if (showBrief) this.openBriefingModal();
    }

    computeEnemyIntents() {
      this.enemyIntents = [];
      if (this.state.winner) return;
      const m1 = chooseBestMove(this.state, 'red', 0);
      if (m1) this.enemyIntents.push(m1);
    }

    onBoardClick(e) {
      this.audio.initAudio();
      if (this.aiBusy || this.state.winner || this.state.activeSide !== 'blue') return;
      const rect = this.canvas.getBoundingClientRect();
      const cell = rect.width / 8;
      const c = Math.floor((e.clientX - rect.left) / cell);
      const r = Math.floor((e.clientY - rect.top) / cell);
      if (!inBounds(r, c)) return;

      // Check if clicking a legal move destination (resolve move vs standoff conflict via actionPref)
      if (this.selectedPiece && this.legalMoves.length) {
        const matches = this.legalMoves.filter(m => m.toR === r && m.toC === c);
        if (matches.length) {
          let chosen = matches[0];
          if (matches.length > 1) {
            const prefKind = this.actionPref === 'melee' ? 'move' : 'standoff';
            chosen = matches.find(m => m.kind === prefKind)
              || matches.find(m => m.kind === 'tunnel')
              || matches[0];
          }
          this.executePlayerMove(chosen);
          return;
        }
      }

      const clicked = getPieceAt(this.state, r, c);
      if (clicked) {
        this.inspectUnit(clicked);
        if (clicked.side === 'blue' && !clicked.actedThisTurn && this.state.ap > 0) {
          this.selectedPiece = clicked;
          this.legalMoves = generateMovesForPiece(this.state, clicked, false);
          this.audio.play('ping');
        } else {
          this.selectedPiece = null;
          this.legalMoves = [];
        }
      } else {
        this.selectedPiece = null;
        this.legalMoves = [];
      }
    }

    executePlayerMove(move) {
      const ev = [];
      const snap = applyMove(this.state, move, ev);
      this.undoStack.push(snap);
      if (this.undoStack.length > 20) this.undoStack.shift();

      this.selectedPiece = null;
      this.legalMoves = [];
      this.advisorMove = null;
      this.processEventsVFX(ev, 'player', move);
      this.updateHUD();

      if (this.state.winner) {
        this.showResultModal();
        return;
      }

      if (this.state.ap === 0) {
        this.handleEndTurn();
      } else {
        this.computeEnemyIntents();
      }
    }

    handleEndTurn() {
      if (this.aiBusy || this.state.winner || this.state.activeSide !== 'blue') return;
      const ev = [];
      endTurnPhase(this.state, this.currentCampaign, ev);
      this.selectedPiece = null;
      this.legalMoves = [];
      this.advisorMove = null;
      this.processEventsVFX(ev, 'alert');
      this.updateHUD();

      if (this.state.winner) { this.showResultModal(); return; }

      // Execute Red AI 2-AP Turn
      this.aiBusy = true;
      this.updateHUD();
      setTimeout(() => this.runAITurnStep(), 340);
    }

    runAITurnStep() {
      if (this.state.winner || this.state.activeSide !== 'red') {
        this.aiBusy = false;
        this.updateHUD();
        return;
      }
      const mv = chooseBestMove(this.state, 'red', 18);
      if (mv && this.state.ap > 0) {
        const ev = [];
        applyMove(this.state, mv, ev);
        this.processEventsVFX(ev, 'enemy', mv);
        this.updateHUD();
        if (this.state.winner) {
          this.aiBusy = false;
          this.showResultModal();
          return;
        }
        if (this.state.ap > 0) {
          setTimeout(() => this.runAITurnStep(), 380);
          return;
        }
      }
      // End Red Turn -> Back to Blue
      const ev2 = [];
      endTurnPhase(this.state, this.currentCampaign, ev2);
      this.processEventsVFX(ev2, 'alert');
      this.aiBusy = false;
      this.computeEnemyIntents();
      this.updateHUD();
      if (this.state.winner) this.showResultModal();
    }

    handleUndo() {
      if (this.aiBusy || !this.undoStack.length) return;
      this.state = this.undoStack.pop();
      this.selectedPiece = null;
      this.legalMoves = [];
      this.advisorMove = null;
      this.computeEnemyIntents();
      this.updateHUD();
      this.showToast('已悔棋並還原全部裝甲、冷卻與 DEFCON 狀態');
    }

    handleAdvisor() {
      if (this.aiBusy || this.state.winner || this.state.activeSide !== 'blue') return;
      const best = chooseBestMove(this.state, 'blue', 0);
      const box = document.getElementById('advisorBox');
      const txt = document.getElementById('advisorText');
      if (!best) {
        if (box && txt) { box.style.display = 'block'; txt.textContent = '目前無可用行動，建議結束回合。'; }
        return;
      }
      this.advisorMove = best;
      const p = this.state.pieces.find(x => x.id === best.pieceId);
      const pName = p ? UNIT_SPECS[p.type].nameZh : '單位';
      const actionLabel = best.kind === 'standoff' ? '超視距精準打擊' : best.kind === 'tunnel' ? '地道瞬移' : best.capture ? '突擊殲滅' : '戰術機動';
      if (box && txt) {
        box.style.display = 'block';
        txt.textContent = `建議使用 ${pName} (${best.fromR},${best.fromC}) → (${best.toR},${best.toC}) 執行【${actionLabel}】。`;
      }
      if (window.innerWidth <= 1040) this.setMobileTab('right');
      this.audio.play('ping');
    }

    handleTrump() {
      if (this.aiBusy || this.state.winner || this.state.activeSide !== 'blue') return;
      if (this.state.trumpUsed) { this.showToast('本戰役戰略王牌已使用完畢'); return; }
      const ev = [];
      this.undoStack.push(cloneState(this.state));
      useStrategicTrump(this.state, this.currentCampaign, ev);
      const eff = (this.currentCampaign.trumpCard && this.currentCampaign.trumpCard.effect) || 'cruise_strike';
      const cardImg = `assets/cards/card_${eff}.jpg`;
      this.showTacticalCardBanner(cardImg, 'STRATEGIC TRUMP ACTIVATED • 戰略王牌發動', (this.currentCampaign.trumpCard ? this.currentCampaign.trumpCard.nameZh : '戰略王牌') + (this.state.defcon <= 1 ? ' — 觸發 DEFCON 1！' : `（DEFCON ${this.state.defcon}）`));
      this.processEventsVFX(ev, 'news');
      this.updateHUD();
      if (this.state.winner) this.showResultModal();
    }

    showTacticalCardBanner(imgSrc, tag, text) {
      const box = document.getElementById('tacticalCardToast');
      const img = document.getElementById('tacticalToastImg');
      const tagEl = document.getElementById('tacticalToastTag');
      const txtEl = document.getElementById('tacticalToastText');
      if (!box) return;
      if (img && imgSrc) img.src = imgSrc;
      if (tagEl) tagEl.textContent = tag || 'STRATEGIC EVENT';
      if (txtEl) txtEl.textContent = text || '';
      box.classList.add('show');
      if (this._cardToastTimer) clearTimeout(this._cardToastTimer);
      this._cardToastTimer = setTimeout(() => { box.classList.remove('show'); }, 3200);
    }

    handleSaveGame() {
      try {
        localStorage.setItem('crisis_board_save_v1', JSON.stringify(this.state));
        this.showToast('戰局進度已儲存至瀏覽器 LocalStorage！');
      } catch (_) { this.showToast('目前環境無法寫入 LocalStorage'); }
    }

    handleLoadGame() {
      try {
        const raw = localStorage.getItem('crisis_board_save_v1');
        if (!raw) { this.showToast('尚未找到已儲存的戰局'); return; }
        const loaded = JSON.parse(raw);
        const camp = this.campaigns.find(c => c.id === loaded.levelId) || this.campaigns[0];
        this.currentCampaign = camp;
        this.state = loaded;
        this.undoStack = [];
        this.selectedPiece = null;
        this.legalMoves = [];
        this.mapRenderer.cacheKey = '';
        this.computeEnemyIntents();
        this.updateHUD();
        this.showToast(`已讀取存檔：${camp.nameZh} (T${loaded.turn})`);
      } catch (_) { this.showToast('讀取存檔失敗'); }
    }

    handleSelfAuditUI() {
      const res = runSelfAudit(this.campaigns, this.edu);
      if (res.ok) {
        this.showToast(`✅ 自檢通過：${res.totalLevels}/42 關卡、${res.uniqueMaps}/42 唯一地圖、0 錯誤！`);
        this.addLog(`【系統自檢 PASS】42 關卡地形、雙語資料、開局公平性與悔棋狀態還原全部通過！`, 'player');
      } else {
        this.showToast(`⚠️ 發現 ${res.errorCount} 項異常，請查看戰情日誌`);
        this.addLog(`【自檢異常】${res.errors.slice(0, 3).join(' | ')}`, 'news');
      }
    }

    processEventsVFX(ev, logClass, move) {
      if (move && !ev.length) this.audio.play('move');
      for (const item of ev) {
        const cls = item.type === 'civ' || item.type === 'mad' ? 'news' : item.type === 'event' ? 'alert' : logClass;
        this.addLog(item.text, cls);
        if (item.type === 'strike' || item.type === 'sam_kill') {
          if (item.fromR !== undefined) this.audio.spawnMissile(item.fromR, item.fromC, item.r, item.c, item.type === 'sam_kill' ? '#ef4444' : '#fbbf24');
          this.audio.spawnExplosion(item.r, item.c);
          this.audio.play('explosion');
        } else if (item.type === 'capture') {
          this.audio.spawnExplosion(item.r, item.c, '#f97316');
          this.audio.play('explosion');
        } else if (item.type === 'armor') {
          this.audio.spawnText(item.r, item.c, '護甲剝離!', '#38bdf8');
          this.audio.play('armor');
        } else if (item.type === 'designate') {
          this.audio.spawnText(item.r, item.c, '🎯 雷射鎖定', '#f87171');
          this.audio.play('lock');
        } else if (item.type === 'tunnel') {
          this.audio.spawnText(item.r, item.c, '🕳️ 地道瞬移', '#fbbf24');
          this.audio.play('tunnel');
        } else if (item.type === 'ew_crash' || item.type === 'ew') {
          if (item.r !== undefined) this.audio.spawnExplosion(item.r, item.c, '#a78bfa');
          this.audio.play('ew');
        } else if (item.type === 'civ' || item.type === 'mad') {
          this.audio.play('news');
        }
        if (item.type === 'event') {
          const ch = (this.currentCampaign && this.currentCampaign.chapter >= 1 && this.currentCampaign.chapter <= 6) ? this.currentCampaign.chapter : 4;
          this.showTacticalCardBanner(`assets/eras/era_${ch}.jpg`, 'HISTORICAL EVENT • 史實突發事件', item.text);
        }
      }
      if (ev.length) {
        const ticker = document.getElementById('tickerText');
        if (ticker) ticker.textContent = ev[ev.length - 1].text;
      }
    }

    inspectUnit(p) {
      const spec = UNIT_SPECS[p.type];
      const byId = (id) => document.getElementById(id);
      if (byId('unitName')) byId('unitName').textContent = `${p.side === 'blue' ? '🔵' : '🔴'} ${spec.nameZh} (${spec.nameEn})`;
      if (byId('unitDomain')) byId('unitDomain').textContent = pieceDomain(p).toUpperCase();
      if (byId('unitDesc')) byId('unitDesc').textContent = spec.desc;
      const portraitEl = byId('unitPortrait');
      if (portraitEl) {
        const src = (global.ModernPieceRenderer && global.ModernPieceRenderer.getUnitImagePath)
          ? global.ModernPieceRenderer.getUnitImagePath(p.type)
          : `assets/units/${p.type}.jpg`;
        portraitEl.src = src;
        portraitEl.alt = spec.nameZh;
        portraitEl.style.display = 'block';
        portraitEl.style.borderColor = p.side === 'blue' ? '#38bdf8' : '#f87171';
      }
      if (byId('unitStats')) {
        byId('unitStats').innerHTML = `
          <div class="stat-pill"><span>複合裝甲</span><span>${p.armor ? '🛡️ 完整' : p.maxArmor ? '💥 已剝離' : '無'}</span></div>
          <div class="stat-pill"><span>狀態</span><span>${p.actedThisTurn ? '已行動' : '待命'}</span></div>
          <div class="stat-pill"><span>冷卻 CD</span><span>${p.cooldown}</span></div>
          <div class="stat-pill"><span>標定/隱形</span><span>${p.designated ? '🎯 鎖定' : p.stealthed ? '👻 隱形' : '正常'}</span></div>
        `;
      }
    }

    updateHUD() {
      const byId = (id) => document.getElementById(id);
      // DEFCON lamps
      for (let d = 1; d <= 5; d++) {
        const el = byId('defcon' + d);
        if (el) el.className = 'defcon-lamp' + (this.state.defcon === d ? ` active-${d}` : '');
      }
      // Political Will
      if (byId('willFill')) byId('willFill').style.width = `${this.state.politicalWill}%`;
      if (byId('willVal')) byId('willVal').textContent = `${this.state.politicalWill}%`;
      // 2 AP LEDs
      if (byId('apLed1')) byId('apLed1').classList.toggle('on', this.state.activeSide === 'blue' && this.state.ap >= 1);
      if (byId('apLed2')) byId('apLed2').classList.toggle('on', this.state.activeSide === 'blue' && this.state.ap >= 2);
      // Turn & Rank (+ Check warning)
      const inCheck = this.state.activeSide === 'blue' && !this.state.winner && isSideInCheck(this.state, 'blue');
      const turnEl = byId('turnBadge');
      if (turnEl) {
        turnEl.textContent = `T${this.state.turn}/${this.state.turnLimit} • ${this.state.activeSide === 'blue' ? '我方回合' : '敵軍行動中'}${inCheck ? ' • ⚠️ HQ 受威脅' : ''}`;
        turnEl.classList.toggle('in-check', inCheck);
      }
      if (byId('rankReadout')) byId('rankReadout').textContent = `1946–2025 • 軍銜：${this.getRankTitle()}`;
      // Mission Info
      if (byId('missionName')) byId('missionName').textContent = `${this.currentCampaign.nameZh}`;
      if (byId('missionTypeTag')) byId('missionTypeTag').textContent = this.currentCampaign.missionType.toUpperCase();
      if (byId('missionDesc')) byId('missionDesc').textContent = this.currentCampaign.gimmick;
      if (byId('missionYear')) byId('missionYear').textContent = this.currentCampaign.year;
      if (byId('missionLimit')) byId('missionLimit').textContent = `${this.state.turn}/${this.state.turnLimit}`;
      if (byId('blueCount')) byId('blueCount').textContent = this.state.pieces.filter(p => p.side === 'blue').length;
      if (byId('redCount')) byId('redCount').textContent = this.state.pieces.filter(p => p.side === 'red').length;

      // Buttons
      const btnUndo = byId('btnUndo');
      if (btnUndo) { btnUndo.textContent = `↩ 悔棋 (${this.undoStack.length})`; btnUndo.disabled = !this.undoStack.length || this.aiBusy; }
      const btnEnd = byId('btnEndTurn');
      if (btnEnd) btnEnd.disabled = this.aiBusy || !!this.state.winner || this.state.activeSide !== 'blue';
      const btnTrump = byId('btnTrump');
      const tc = this.currentCampaign.trumpCard || { nameZh: '戰略王牌', effect: 'cruise_strike', desc: '發動戰略支援（DEFCON -1）' };
      const tcEff = tc.effect || 'cruise_strike';
      const isWarn = tcEff === 'defcon_warn';
      if (btnTrump) {
        btnTrump.disabled = this.aiBusy || !!this.state.winner || this.state.trumpUsed;
        btnTrump.textContent = `☢️ ${tc.nameZh} (-1 DEFCON)`;
      }
      const panel = byId('trumpCardPanel');
      if (panel) {
        panel.disabled = this.aiBusy || !!this.state.winner || this.state.trumpUsed;
        panel.classList.toggle('used', !!this.state.trumpUsed);
        panel.classList.toggle('warn', isWarn);
        const img = byId('trumpCardImg');
        if (img) {
          const validEff = ['cruise_strike', 'ew_pulse', 'will_heal', 'air_boost', 'defcon_warn'].includes(tcEff) ? tcEff : 'cruise_strike';
          img.src = `assets/cards/card_${validEff}.jpg`;
          img.alt = tc.nameZh;
        }
        const badge = byId('trumpCardBadge');
        if (badge) badge.textContent = isWarn ? '⚠️ DEFCON 1 危險' : '-1 DEFCON';
        const title = byId('trumpCardTitle');
        if (title) title.textContent = tc.nameZh;
        const desc = byId('trumpCardDesc');
        if (desc) desc.textContent = tc.desc || '';
      }
    }

    openCampaignModal() {
      const tabsEl = document.getElementById('chapterTabs');
      const gridEl = document.getElementById('campaignGrid');
      if (!tabsEl || !gridEl) return;

      tabsEl.innerHTML = '';
      for (const ch of this.chapters) {
        const b = document.createElement('button');
        b.className = 'btn btn-sm btn-toggle' + (ch.id === this.activeChapterTab ? ' active' : '');
        b.textContent = ch.nameZh;
        b.addEventListener('click', () => { this.activeChapterTab = ch.id; this.openCampaignModal(); });
        tabsEl.appendChild(b);
      }

      gridEl.innerHTML = '';
      const filtered = this.campaigns.filter(c => c.chapter === this.activeChapterTab);
      for (const c of filtered) {
        const card = document.createElement('div');
        card.className = 'campaign-item' + (c.id === this.currentCampaign.id ? ' active' : '');
        const done = this.completedLevels[c.id];
        const edu = this.edu[c.id];
        card.innerHTML = `
          <div class="campaign-item-top"><span>${c.year} • ${c.missionType.toUpperCase()}</span><span>${done ? '🏆 ' + done : '未通關'}</span></div>
          <div class="campaign-item-title">${c.nameZh}</div>
          <div class="campaign-item-sub">${edu ? edu.titleEn : ''}</div>
        `;
        card.addEventListener('click', () => {
          document.getElementById('modalCampaigns')?.classList.remove('open');
          this.loadCampaign(c.id, true);
        });
        gridEl.appendChild(card);
      }
      document.getElementById('modalCampaigns')?.classList.add('open');
    }

    openBriefingModal() {
      this.renderBriefingContent();
      document.getElementById('modalBriefing')?.classList.add('open');
    }

    renderBriefingContent() {
      const c = this.currentCampaign;
      const e = this.edu[c.id] || {};
      const byId = (id) => document.getElementById(id);
      if (byId('briefTitle')) byId('briefTitle').textContent = `${c.nameZh} — ${e.titleEn || ''}`;
      if (byId('briefSub')) byId('briefSub').textContent = `${e.dateEn || c.year} • ${c.missionType.toUpperCase()} • DEFCON ${c.defconStart}`;
      if (byId('briefGimmick')) byId('briefGimmick').textContent = c.gimmick;

      const showZh = this.briefLang === 'both' || this.briefLang === 'zh';
      const showEn = this.briefLang === 'both' || this.briefLang === 'en';
      const bannerIdx = (c.chapter >= 1 && c.chapter <= 6) ? c.chapter : 4;
      if (byId('briefBody')) {
        byId('briefBody').innerHTML = `
          <div class="era-banner">
            <img src="assets/eras/era_${bannerIdx}.jpg" alt="${c.nameZh}">
            <div class="era-banner-caption">${e.dateEn || c.year} • ${c.nameZh}</div>
          </div>
          <div class="edu-grid">
            ${showZh ? `<div class="edu-box"><h4>歷史脈絡 (中文)</h4><p>${e.zh || ''}</p></div>` : ''}
            ${showEn ? `<div class="edu-box"><h4>Historical Context (English)</h4><p>${e.en || ''}</p></div>` : ''}
            ${showZh ? `<div class="edu-box"><h4>軍事科技轉折</h4><p>${e.techShiftZh || ''}</p></div>` : ''}
            ${showEn ? `<div class="edu-box"><h4>Military-Tech Shift</h4><p>${e.techShiftEn || ''}</p></div>` : ''}
            ${showZh ? `<div class="edu-box"><h4>戰略與人道省思</h4><p>${e.lessonZh || ''}</p></div>` : ''}
            ${showEn ? `<div class="edu-box"><h4>Strategic & Humanitarian Lesson</h4><p>${e.lessonEn || ''}</p></div>` : ''}
          </div>
          <div class="edu-box" style="border-color:var(--accent-amber);">
            <h4>💡 DID YOU KNOW? 歷史冷知識</h4>
            ${showZh ? `<p>${e.factZh || ''}</p>` : ''}
            ${showEn ? `<p style="margin-top:4px;color:var(--text-muted);">${e.factEn || ''}</p>` : ''}
          </div>
        `;
      }
    }

    showResultModal() {
      this.audio.play('news');
      const win = this.state.winner === 'blue';
      const e = this.edu[this.currentCampaign.id] || {};

      // 3-Dimensional Grades (Military / Political Will / Escalation Control)
      const milGrade = !win ? 'F' : this.state.blueLostCount === 0 ? 'S' : this.state.blueLostCount <= 1 ? 'A' : this.state.blueLostCount <= 3 ? 'B' : 'C';
      const willGrade = !win ? 'F' : this.state.politicalWill >= 80 ? 'S' : this.state.politicalWill >= 65 ? 'A' : this.state.politicalWill >= 45 ? 'B' : 'C';
      const escGrade = this.state.defcon <= 1 ? 'F' : this.state.defcon >= 4 ? 'S' : this.state.defcon === 3 ? 'A' : 'B';

      if (win) {
        const overall = (milGrade === 'S' && willGrade === 'S') ? 'S' : (milGrade === 'A' || milGrade === 'S') ? 'A' : 'B';
        this.completedLevels[this.currentCampaign.id] = overall;
        this.saveProgress();
        this.updateHUD();
        if (this.worldMap) this.worldMap.renderAll();
      }

      const byId = (id) => document.getElementById(id);
      if (byId('resultHeadline')) {
        byId('resultHeadline').textContent = win
          ? `【作戰勝利】${this.currentCampaign.nameZh} — ${this.state.winReason}`
          : `【作戰失利】${this.currentCampaign.nameZh} — ${this.state.winReason}`;
      }
      if (byId('resultBody')) {
        const bannerIdx = (this.currentCampaign.chapter >= 1 && this.currentCampaign.chapter <= 6) ? this.currentCampaign.chapter : 4;
        byId('resultBody').innerHTML = `
          <div class="era-banner">
            <img src="assets/eras/era_${bannerIdx}.jpg" alt="${this.currentCampaign.nameZh}">
            <div class="era-banner-caption">${this.currentCampaign.year} • ${this.currentCampaign.nameZh}</div>
          </div>
          <div class="rating-strip">
            <div class="rating-card"><div style="font-size:11px;color:var(--text-muted);">軍事效能 (戰損 ${this.state.blueLostCount})</div><div class="rating-grade grade-${milGrade}">${milGrade}</div></div>
            <div class="rating-card"><div style="font-size:11px;color:var(--text-muted);">政治意志 (${this.state.politicalWill}%)</div><div class="rating-grade grade-${willGrade}">${willGrade}</div></div>
            <div class="rating-card"><div style="font-size:11px;color:var(--text-muted);">升級控管 (DEFCON ${this.state.defcon})</div><div class="rating-grade grade-${escGrade}">${escGrade}</div></div>
          </div>
          <div class="edu-grid">
            <div class="edu-box"><h4>歷史回顧 (${this.currentCampaign.year})</h4><p>${e.zh || ''}</p><p style="margin-top:6px;color:var(--accent-amber);"><b>省思：</b>${e.lessonZh || ''}</p></div>
            <div class="edu-box"><h4>Historical Retrospective</h4><p>${e.en || ''}</p><p style="margin-top:6px;color:var(--accent-cyan);"><b>Tech Shift:</b> ${e.techShiftEn || ''}</p></div>
          </div>
        `;
      }
      document.getElementById('modalResult')?.classList.add('open');
    }

    clearLog() {
      const el = document.getElementById('battleLog');
      if (el) el.innerHTML = '';
    }

    addLog(msg, cls) {
      const el = document.getElementById('battleLog');
      if (!el) return;
      const div = document.createElement('div');
      div.className = `log-entry ${cls || ''}`;
      div.textContent = `[T${this.state.turn}] ${msg}`;
      el.prepend(div);
      while (el.children.length > 40) el.removeChild(el.lastChild);
    }

    showToast(msg) {
      const wrap = document.getElementById('toastContainer');
      if (!wrap) return;
      const t = document.createElement('div');
      t.className = 'toast';
      t.textContent = msg;
      wrap.appendChild(t);
      setTimeout(() => { t.remove(); }, 2800);
    }

    startLoop() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const tick = (ts) => {
        const dt = this.lastTime ? Math.min(0.05, (ts - this.lastTime) / 1000) : 0.016;
        this.lastTime = ts;
        this.audio.update(dt);
        if (this.ctx) {
          this.mapRenderer.renderBoard(this.ctx, this.state, {
            filterMode: this.filterMode,
            showSam: this.showSam,
            showEw: this.showEw,
            showIntent: this.showIntent,
            selectedPiece: this.selectedPiece,
            legalMoves: this.legalMoves,
            actionPref: this.actionPref,
            advisorMove: this.advisorMove,
            enemyIntents: this.enemyIntents,
            getActiveSamZones: (st) => getActiveSamUnits(st)
          }, ts / 1000, this.audio);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  const CrisisEngine = {
    UNIT_SPECS,
    createGameState,
    cloneState,
    generateMovesForPiece,
    generateAllMoves,
    applyMove,
    endTurnPhase,
    useStrategicTrump,
    checkVictoryConditions,
    isSideInCheck,
    getActiveSamUnits,
    chooseBestMove,
    runSelfAudit
  };

  global.CrisisEngine = CrisisEngine;
  global.runSelfAudit = () => runSelfAudit(global.CAMPAIGNS, global.MODERN_EDU);

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('load', () => {
      global.crisisUI = new CrisisUI();
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CrisisEngine, UNIT_SPECS, runSelfAudit };
  }
})(typeof window !== 'undefined' ? window : globalThis);
