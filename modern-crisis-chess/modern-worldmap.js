// modern-worldmap.js — Zero-SVG Pure Canvas Global Crisis Situation Room Map (1946–2025)
(function (global) {
  'use strict';

  const CAMPAIGN_COORDS = {
    berlin_airlift:      { lon: 13.4,   lat: 52.5,  region: 'europe' },
    inchon:              { lon: 126.4,  lat: 37.2,  region: 'asia' },
    chosin:              { lon: 127.6,  lat: 40.9,  region: 'asia' },
    dien_bien_phu:       { lon: 102.6,  lat: 21.6,  region: 'asia' },
    suez_1956:           { lon: 31.8,   lat: 30.2,  region: 'mideast' },
    cuban_missile:       { lon: -79.2,  lat: 22.0,  region: 'americas' },

    ia_drang:            { lon: 108.4,  lat: 13.6,  region: 'asia' },
    six_day:             { lon: 33.9,   lat: 29.2,  region: 'mideast' },
    hue_tet:             { lon: 107.8,  lat: 16.9,  region: 'asia' },
    trident_1971:        { lon: 66.8,   lat: 24.4,  region: 'mideast' },
    yom_kippur:          { lon: 36.6,   lat: 32.3,  region: 'mideast' },
    frequent_wind:       { lon: 106.5,  lat: 10.6,  region: 'asia' },

    entebbe:             { lon: 32.4,   lat: 0.1,   region: 'mideast' },
    panjshir:            { lon: 69.8,   lat: 35.4,  region: 'mideast' },
    tanker_war:          { lon: 50.6,   lat: 27.6,  region: 'mideast' },
    falklands:           { lon: -59.5,  lat: -51.8, region: 'americas' },
    bekaa_valley:        { lon: 36.9,   lat: 34.4,  region: 'mideast' },
    able_archer:         { lon: 8.6,    lat: 49.8,  region: 'europe' },

    desert_storm_night1: { lon: 44.4,   lat: 33.2,  region: 'mideast' },
    easting_73:          { lon: 47.2,   lat: 29.6,  region: 'mideast' },
    mogadishu:           { lon: 45.3,   lat: 2.0,   region: 'mideast' },
    grozny_1994:         { lon: 45.7,   lat: 43.6,  region: 'europe' },
    allied_force:        { lon: 20.9,   lat: 42.6,  region: 'europe' },
    thunder_run:         { lon: 43.4,   lat: 31.3,  region: 'mideast' },

    fallujah:            { lon: 41.9,   lat: 34.1,  region: 'mideast' },
    bint_jbeil:          { lon: 34.2,   lat: 33.9,  region: 'mideast' },
    gulf_aden:           { lon: 48.2,   lat: 12.6,  region: 'mideast' },
    mosul:               { lon: 43.2,   lat: 36.9,  region: 'mideast' },
    hormuz:              { lon: 56.5,   lat: 26.5,  region: 'mideast' },
    nagorno_2020:        { lon: 47.4,   lat: 39.8,  region: 'europe' },

    antonov_airport:     { lon: 30.1,   lat: 50.8,  region: 'europe' },
    black_sea_usv:       { lon: 33.5,   lat: 44.5,  region: 'europe' },
    ew_fpv_front:        { lon: 38.0,   lat: 48.1,  region: 'europe' },
    red_sea_aegis:       { lon: 41.8,   lat: 15.2,  region: 'mideast' },
    highland_standoff:   { lon: 78.8,   lat: 34.0,  region: 'asia' },
    multidomain_2025:    { lon: 121.6,  lat: 23.6,  region: 'asia' }
  };

  const ERA_COLORS = {
    1: '#38bdf8',
    2: '#fbbf24',
    3: '#f97316',
    4: '#34d399',
    5: '#a78bfa',
    6: '#f87171',
    0: '#22d3ee'
  };

  const REGION_VIEWS = {
    global:   { x: 0,    y: 0,   w: 2400, h: 1200 },
    europe:   { x: 1120, y: 120, w: 620,  h: 360  },
    mideast:  { x: 1320, y: 270, w: 640,  h: 390  },
    asia:     { x: 1640, y: 250, w: 640,  h: 390  },
    americas: { x: 250,  y: 260, w: 780,  h: 720  }
  };

  const REGION_LABELS = [
    { lon: -100, lat: 46,  text: 'NORTH AMERICA' },
    { lon: -58,  lat: -16, text: 'SOUTH AMERICA' },
    { lon: 14,   lat: 56,  text: 'EUROPE' },
    { lon: 20,   lat: 10,  text: 'AFRICA' },
    { lon: 48,   lat: 25,  text: 'MIDDLE EAST' },
    { lon: 92,   lat: 54,  text: 'EURASIA' },
    { lon: 122,  lat: 28,  text: 'INDO-PACIFIC' },
    { lon: 134,  lat: -25, text: 'AUSTRALIA' }
  ];

  function lonLatToXY(lon, lat) {
    return {
      x: ((lon + 180) / 360) * 2400,
      y: ((90 - lat) / 180) * 1200
    };
  }

  class ModernWorldMap {
    constructor(ui) {
      this.ui = ui;
      this.activeEra = 'all';
      this.activeRegion = 'global';
      this.searchQuery = '';
      this.hoveredId = null;
      this.selectedPinId = null;
      this.lastPointerType = 'mouse';
      this.screenPins = [];
      this.rafId = null;

      this.canvas = document.getElementById('worldMapCanvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.stage = document.getElementById('worldMapStage');
      this.intelCard = document.getElementById('worldIntelCard');
      this.listWrap = document.getElementById('worldCampaignStrip');

      this.bgImg = new Image();
      this.bgReady = false;
      this.bgImg.onload = () => { this.bgReady = true; this.renderFrame(performance.now()); };
      this.bgImg.onerror = () => { this.bgReady = false; this.renderFrame(performance.now()); };
      this.bgImg.src = 'assets/maps/world_relief.jpg';

      this.bindEvents();
      this.renderAll();
      this.startLoop();
    }

    bindEvents() {
      const searchEl = document.getElementById('worldSearch');
      searchEl?.addEventListener('input', (e) => {
        this.searchQuery = (e.target.value || '').trim().toLowerCase();
        this.renderStrip();
        this.updatePinCount();
        this.renderFrame(performance.now());
      });

      document.querySelectorAll('[data-world-era]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const val = e.currentTarget.getAttribute('data-world-era');
          this.activeEra = val === 'all' ? 'all' : Number(val);
          document.querySelectorAll('[data-world-era]').forEach(b => b.classList.toggle('active', b === e.currentTarget));
          this.renderStrip();
          this.updatePinCount();
          this.renderFrame(performance.now());
        });
      });

      document.querySelectorAll('[data-world-region]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          this.activeRegion = e.currentTarget.getAttribute('data-world-region') || 'global';
          document.querySelectorAll('[data-world-region]').forEach(b => b.classList.toggle('active', b === e.currentTarget));
          this.renderFrame(performance.now());
        });
      });

      if (this.canvas) {
        this.canvas.addEventListener('pointerdown', (e) => {
          this.lastPointerType = e.pointerType || 'mouse';
        });
        this.canvas.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          const hit = this.hitTest(e);
          const nextId = hit ? hit.id : null;
          this.canvas.style.cursor = hit ? 'pointer' : 'default';
          if (nextId !== this.hoveredId) {
            this.hoveredId = nextId;
            if (hit) this.updateIntelCard(hit);
            this.renderFrame(performance.now());
          }
        });
        this.canvas.addEventListener('pointerleave', () => {
          if (this.lastPointerType === 'touch') return;
          this.hoveredId = null;
          this.canvas.style.cursor = 'default';
          this.renderFrame(performance.now());
        });
        this.canvas.addEventListener('click', (e) => {
          const hit = this.hitTest(e);
          if (!hit) return;
          if (this.lastPointerType === 'touch' && this.selectedPinId !== hit.id) {
            this.selectedPinId = hit.id;
            this.hoveredId = hit.id;
            this.updateIntelCard(hit);
            this.renderFrame(performance.now());
            return;
          }
          this.launchCampaign(hit.id);
        });
      }

      window.addEventListener('resize', () => this.renderFrame(performance.now()));
      window.addEventListener('orientationchange', () => setTimeout(() => this.renderFrame(performance.now()), 150));
    }

    hitTest(e) {
      if (!this.canvas || !this.screenPins.length) return null;
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const isTouch = e.pointerType === 'touch' || this.lastPointerType === 'touch';
      let best = null;
      let bestD = Infinity;
      for (const sp of this.screenPins) {
        const dx = mx - sp.sx;
        const dy = my - sp.sy;
        const d = Math.hypot(dx, dy);
        const rad = isTouch ? Math.max(26, sp.hitR + 12) : sp.hitR;
        if (d <= rad && d < bestD) {
          bestD = d;
          best = sp.camp;
        }
      }
      return best;
    }

    startLoop() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const tick = (ts) => {
        const worldScreen = document.getElementById('screen-world');
        if (worldScreen && worldScreen.classList.contains('active')) {
          this.renderFrame(ts);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    getFilteredCampaigns(includeDrills) {
      const q = this.searchQuery;
      return (this.ui.campaigns || []).filter(c => {
        if (!includeDrills && c.isPuzzle) return false;
        if (this.activeEra !== 'all' && c.chapter !== this.activeEra) return false;
        if (!q) return true;
        const e = (this.ui.edu && this.ui.edu[c.id]) || {};
        const hay = `${c.nameZh} ${c.id} ${c.year} ${c.missionType} ${c.gimmick} ${e.titleEn || ''} ${e.dateEn || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }

    updatePinCount() {
      const countEl = document.getElementById('worldPinCount');
      if (!countEl) return;
      if (this.activeEra === 0) {
        const drills = this.getFilteredCampaigns(true).length;
        countEl.textContent = `顯示 ${drills} 場教學殘局`;
      } else {
        const list = this.getFilteredCampaigns(false);
        countEl.textContent = `地圖標記 ${list.length} / 36 場戰役`;
      }
    }

    renderFrame(ts) {
      if (!this.canvas || !this.ctx || !this.stage) return;
      const cw = Math.max(280, Math.floor(this.canvas.clientWidth || this.stage.clientWidth));
      const ch = Math.max(200, Math.floor(this.canvas.clientHeight || this.stage.clientHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.canvas.width !== Math.floor(cw * dpr) || this.canvas.height !== Math.floor(ch * dpr)) {
        this.canvas.width = Math.floor(cw * dpr);
        this.canvas.height = Math.floor(ch * dpr);
      }

      const ctx = this.ctx;
      const timeSec = (ts || 0) * 0.001;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep ocean backdrop
      const grad = ctx.createRadialGradient(cw * 0.5, ch * 0.45, cw * 0.05, cw * 0.5, ch * 0.5, cw * 0.72);
      grad.addColorStop(0, '#0f2536');
      grad.addColorStop(0.55, '#091724');
      grad.addColorStop(1, '#050c14');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      const v = REGION_VIEWS[this.activeRegion] || REGION_VIEWS.global;
      const scale = Math.min(cw / v.w, ch / v.h);
      const drawW = v.w * scale;
      const drawH = v.h * scale;
      const ox = (cw - drawW) * 0.5;
      const oy = (ch - drawH) * 0.5;

      const worldX = ox - v.x * scale;
      const worldY = oy - v.y * scale;
      const worldW = 2400 * scale;
      const worldH = 1200 * scale;

      // Clip to active region viewport
      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, drawW, drawH);
      ctx.clip();

      if (this.bgReady) {
        ctx.filter = 'saturate(0.36) brightness(0.66) contrast(1.22) hue-rotate(168deg)';
        ctx.drawImage(this.bgImg, worldX, worldY, worldW, worldH);
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(8, 38, 56, 0.36)';
        ctx.fillRect(ox, oy, drawW, drawH);
      }

      // Graticule grid
      ctx.lineWidth = 1;
      for (let lon = -150; lon <= 150; lon += 30) {
        const pt = lonLatToXY(lon, 0);
        const sx = ox + (pt.x - v.x) * scale;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
        ctx.beginPath(); ctx.moveTo(sx, oy); ctx.lineTo(sx, oy + drawH); ctx.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const pt = lonLatToXY(0, lat);
        const sy = oy + (pt.y - v.y) * scale;
        ctx.strokeStyle = lat === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(56, 189, 248, 0.12)';
        ctx.beginPath(); ctx.moveTo(ox, sy); ctx.lineTo(ox + drawW, sy); ctx.stroke();
      }

      // Continent labels
      ctx.fillStyle = 'rgba(148, 210, 240, 0.26)';
      ctx.font = '700 10px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const lbl of REGION_LABELS) {
        const pt = lonLatToXY(lbl.lon, lbl.lat);
        const sx = ox + (pt.x - v.x) * scale;
        const sy = oy + (pt.y - v.y) * scale;
        if (sx >= ox + 20 && sx <= ox + drawW - 20 && sy >= oy + 12 && sy <= oy + drawH - 12) {
          ctx.fillText(lbl.text, sx, sy);
        }
      }

      // Pure Canvas Crisis Pins (ZERO SVG)
      const list = this.getFilteredCampaigns(false);
      const toScreen = (lon, lat) => {
        const p = lonLatToXY(lon, lat);
        return { sx: ox + (p.x - v.x) * scale, sy: oy + (p.y - v.y) * scale };
      };

      // Era connector lines when a single era is active
      if (this.activeEra !== 'all' && this.activeEra !== 0 && list.length > 1) {
        ctx.strokeStyle = ERA_COLORS[this.activeEra] || '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.5;
        ctx.setLineDash([6, 4]);
        for (let i = 0; i < list.length - 1; i++) {
          const a = CAMPAIGN_COORDS[list[i].id];
          const b = CAMPAIGN_COORDS[list[i + 1].id];
          if (!a || !b) continue;
          const p1 = toScreen(a.lon, a.lat);
          const p2 = toScreen(b.lon, b.lat);
          ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      const ordered = list.slice().sort((a, b) => (a.id === this.hoveredId ? 1 : b.id === this.hoveredId ? -1 : 0));
      const newHits = [];
      const baseR = this.activeRegion === 'global' ? 6.2 : 7.8;

      for (let i = 0; i < ordered.length; i++) {
        const camp = ordered[i];
        const coord = CAMPAIGN_COORDS[camp.id];
        if (!coord) continue;
        const { sx, sy } = toScreen(coord.lon, coord.lat);
        if (sx < ox - 16 || sx > ox + drawW + 16 || sy < oy - 16 || sy > oy + drawH + 16) continue;

        const color = ERA_COLORS[camp.chapter] || '#38bdf8';
        const done = this.ui.completedLevels && this.ui.completedLevels[camp.id];
        const isCurrent = this.ui.currentCampaign && this.ui.currentCampaign.id === camp.id;
        const isHover = this.hoveredId === camp.id;
        const r = isHover ? baseR + 2.5 : baseR;
        newHits.push({ id: camp.id, camp, sx, sy, hitR: Math.max(13, r + 6) });

        // Animated radar pulse halo
        const pulse = 0.5 + 0.5 * Math.sin(timeSec * 2.8 + camp.chapter * 1.1 + i * 0.4);
        ctx.fillStyle = done ? '#fbbf24' : color;
        ctx.globalAlpha = isHover || isCurrent ? (0.28 + 0.16 * pulse) : (0.12 + 0.1 * pulse);
        ctx.beginPath();
        ctx.arc(sx, sy, r * (1.75 + 0.42 * pulse), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Outer pin ring
        ctx.fillStyle = done ? '#1e1b0a' : '#09131e';
        ctx.strokeStyle = done ? '#fbbf24' : color;
        ctx.lineWidth = isHover || isCurrent ? 2.8 : 2.0;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Core dot
        ctx.fillStyle = done ? '#fbbf24' : color;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.44, 0, Math.PI * 2);
        ctx.fill();

        // Full label only on hover OR single-era zoomed view
        if (isHover || (this.activeRegion !== 'global' && this.activeEra !== 'all')) {
          const text = `${camp.year} ${camp.nameZh}`;
          ctx.font = '700 12px "Inter", "Noto Sans TC", sans-serif';
          const tw = ctx.measureText(text).width;
          let lx = sx;
          const ly = sy - r - 15;
          if (lx - tw * 0.5 - 6 < ox + 4) lx = ox + 4 + tw * 0.5 + 6;
          if (lx + tw * 0.5 + 6 > ox + drawW - 4) lx = ox + drawW - 4 - tw * 0.5 - 6;
          ctx.fillStyle = 'rgba(5, 11, 20, 0.92)';
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx - tw * 0.5 - 6, ly - 10, tw + 12, 20, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, lx, ly);
        }
      }
      this.screenPins = newHits;
      ctx.restore();

      // Subtle scanlines
      ctx.fillStyle = 'rgba(14, 165, 233, 0.025)';
      for (let y = 0; y < ch; y += 3) ctx.fillRect(0, y, cw, 1);

      // Region border
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + 0.5, oy + 0.5, drawW - 1, drawH - 1);

      ctx.restore();
    }

    updateIntelCard(camp) {
      if (!this.intelCard || !camp) return;
      const e = (this.ui.edu && this.ui.edu[camp.id]) || {};
      const done = this.ui.completedLevels && this.ui.completedLevels[camp.id];
      const color = ERA_COLORS[camp.chapter] || '#38bdf8';
      this.intelCard.style.borderColor = color;
      this.intelCard.innerHTML = `
        <div class="intel-top">
          <span class="intel-badge" style="background:${color};">${camp.isPuzzle ? 'DRILL' : 'CH.' + camp.chapter} • ${camp.year}</span>
          <span class="intel-type">${camp.missionType.toUpperCase()} • DEFCON ${camp.defconStart}</span>
          <span class="intel-status">${done ? '🏆 ' + done : '待部署'}</span>
        </div>
        <div class="intel-title">${camp.nameZh} <span class="intel-en">${e.titleEn || ''}</span></div>
        <div class="intel-gimmick">${camp.gimmick}</div>
        <button type="button" class="intel-launch-btn" style="border-color:${color};color:${color};">進入簡報作戰 →</button>
      `;
      const btn = this.intelCard.querySelector('.intel-launch-btn');
      btn?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.launchCampaign(camp.id);
      });
    }

    renderStrip() {
      if (!this.listWrap) return;
      const includeDrills = this.activeEra === 'all' || this.activeEra === 0 || !!this.searchQuery;
      const list = this.getFilteredCampaigns(includeDrills);
      this.listWrap.innerHTML = '';

      for (const c of list) {
        const e = (this.ui.edu && this.ui.edu[c.id]) || {};
        const done = this.ui.completedLevels && this.ui.completedLevels[c.id];
        const color = ERA_COLORS[c.chapter] || '#38bdf8';
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'world-card' + (this.ui.currentCampaign && this.ui.currentCampaign.id === c.id ? ' active' : '');
        card.style.borderTopColor = color;
        card.innerHTML = `
          <div class="world-card-top">
            <span style="color:${color};font-weight:800;">${c.year}</span>
            <span>${done ? '🏆 ' + done : c.missionType.toUpperCase()}</span>
          </div>
          <div class="world-card-title">${c.nameZh}</div>
          <div class="world-card-sub">${e.titleEn || ''}</div>
        `;
        card.addEventListener('pointerenter', () => {
          this.hoveredId = c.id;
          this.updateIntelCard(c);
          if (!c.isPuzzle) this.renderFrame(performance.now());
        });
        card.addEventListener('click', () => this.launchCampaign(c.id));
        this.listWrap.appendChild(card);
      }
    }

    launchCampaign(id) {
      if (this.ui && typeof this.ui.showBattleScreen === 'function') {
        this.ui.showBattleScreen(id, true);
      }
    }

    renderAll() {
      const progressEl = document.getElementById('worldProgress');
      if (progressEl) {
        const cleared = Object.keys(this.ui.completedLevels || {}).length;
        progressEl.textContent = `戰史進度：${cleared} / 42`;
      }
      this.updatePinCount();
      this.renderStrip();
      this.renderFrame(performance.now());
      const first = this.getFilteredCampaigns(this.activeEra === 0)[0] || (this.ui.campaigns && this.ui.campaigns[0]);
      if (first) this.updateIntelCard(first);
    }
  }

  global.ModernWorldMap = ModernWorldMap;
  global.CAMPAIGN_COORDS = CAMPAIGN_COORDS;
})(typeof window !== 'undefined' ? window : globalThis);
