/* Aetheria Rails - Overworld Map, Magic Train & Rival AI Trains */
window.Overworld = {
  target: null,
  rivalT: 0,

  enter() {
    const r = window.Engine.getRegion(window.GAME_STATE.currentRegionId);
    if (r) {
      window.GAME_STATE.trainPos = { x: r.x, y: r.y };
      this.target = null;
    }
  },

  onKeyDown(e) {
    const step = 0.025;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") window.GAME_STATE.trainPos.y = Math.max(0.08, window.GAME_STATE.trainPos.y - step);
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") window.GAME_STATE.trainPos.y = Math.min(0.92, window.GAME_STATE.trainPos.y + step);
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") window.GAME_STATE.trainPos.x = Math.max(0.06, window.GAME_STATE.trainPos.x - step);
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") window.GAME_STATE.trainPos.x = Math.min(0.94, window.GAME_STATE.trainPos.x + step);
  },

  onClick(nx, ny) {
    // Check station nodes
    for (const r of window.GAME_DATA.REGIONS) {
      const dx = nx - r.x;
      const dy = ny - r.y;
      if (Math.hypot(dx, dy) < 0.06) {
        this.target = { x: r.x, y: r.y, regionId: r.id };
        window.GAME_STATE.currentRegionId = r.id;
        this.openStationModal(r);
        return;
      }
    }
    this.target = { x: nx, y: ny, regionId: null };
  },

  openStationModal(region) {
    const q = region.mainQuest;
    const choicesHtml = q.choices.map((c, idx) =>
      `<button class="btn choice" onclick="Overworld.chooseQuest('${region.id}', ${idx})">${window.Engine.bi(c.label)}</button>`
    ).join("");

    window.Engine.showModal(`
      <div class="station-header" style="background-image:url('${window.GAME_DATA.ASSET_PATHS.backgrounds[region.bg]}')">
        <div class="station-header-scrim">
          <h2>${window.Engine.bi(region.name)}</h2>
          <p>${window.Engine.bi(q.title)}</p>
        </div>
      </div>
      <div class="dialogue-row">
        <img class="npc-portrait" src="${window.GAME_DATA.ASSET_PATHS.portraits[region.npc]}" alt="${window.Engine.bi(region.npcName)}"/>
        <div class="dialogue-text">
          <strong>${window.Engine.bi(region.npcName)}</strong>
          <p>${window.Engine.bi(q.prompt)}</p>
          <div class="choice-list">${choicesHtml}</div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn gold" onclick="Engine.setScene('arpg')">${window.Engine.t("arpgBtn")}</button>
        <button class="btn gold" onclick="Engine.setScene('chess')">${window.Engine.t("chessBtn")}</button>
        <button class="btn" onclick="Engine.closeModal()">${window.Engine.t("close")}</button>
      </div>
    `);
  },

  chooseQuest(regionId, idx) {
    const r = window.Engine.getRegion(regionId);
    if (!r || !r.mainQuest.choices[idx]) return;
    window.Engine.shiftCompass(r.mainQuest.choices[idx].delta);
    if (!window.GAME_STATE.completedQuests.includes(regionId)) {
      window.GAME_STATE.completedQuests.push(regionId);
    }
    window.Engine.showToast(window.Engine.t("save"));
  },

  updateAndDraw(ctx, dt, W, H) {
    // Move train smoothly toward target
    if (this.target) {
      const dx = this.target.x - window.GAME_STATE.trainPos.x;
      const dy = this.target.y - window.GAME_STATE.trainPos.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.005) {
        const speed = 0.22 * dt;
        window.GAME_STATE.trainPos.x += (dx / dist) * Math.min(speed, dist);
        window.GAME_STATE.trainPos.y += (dy / dist) * Math.min(speed, dist);
      } else {
        this.target = null;
      }
    }
    this.rivalT += dt * 0.12;

    // Background world map parchment
    const mapImg = window.ASSETS.backgrounds.world_map;
    if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) {
      ctx.drawImage(mapImg, 0, 0, W, H);
    } else {
      ctx.fillStyle = "#E8D9B8";
      ctx.fillRect(0, 0, W, H);
    }

    // Curved brass rail tracks connecting regions
    const regions = window.GAME_DATA.REGIONS;
    ctx.save();
    ctx.strokeStyle = "#8C6B32";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    regions.forEach((r, i) => {
      const rx = r.x * W;
      const ry = r.y * H;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    });
    ctx.stroke();
    ctx.restore();

    // Rival AI Trains
    const rivalImg = window.ASSETS.sprites.rival_trains;
    const p1x = (0.35 + Math.sin(this.rivalT) * 0.18) * W;
    const p1y = (0.60 + Math.cos(this.rivalT) * 0.08) * H;
    window.Engine.drawSpriteCell(ctx, rivalImg, 0, 0, p1x, p1y, 58, 58, Math.cos(this.rivalT) < 0);

    const p2x = (0.52 + Math.cos(this.rivalT * 0.8) * 0.16) * W;
    const p2y = (0.28 + Math.sin(this.rivalT * 0.8) * 0.06) * H;
    window.Engine.drawSpriteCell(ctx, rivalImg, 0, 1, p2x, p2y, 58, 58, Math.sin(this.rivalT) > 0);

    // Station nodes
    regions.forEach((r) => {
      const rx = r.x * W;
      const ry = r.y * H;
      const isCurrent = window.GAME_STATE.currentRegionId === r.id;
      const done = window.GAME_STATE.completedQuests.includes(r.id);

      ctx.save();
      ctx.beginPath();
      ctx.arc(rx, ry, isCurrent ? 18 : 14, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? "#C8A252" : (done ? "#4B7F52" : "#182238");
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#F5EAD0";
      ctx.stroke();

      // Label plate
      const label = window.Engine.bi(r.short);
      ctx.font = "bold 14px Georgia, serif";
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(24, 34, 56, 0.86)";
      ctx.fillRect(rx - tw / 2 - 8, ry + 20, tw + 16, 22);
      ctx.strokeStyle = "#C8A252";
      ctx.lineWidth = 1;
      ctx.strokeRect(rx - tw / 2 - 8, ry + 20, tw + 16, 22);
      ctx.fillStyle = "#F5EAD0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, rx, ry + 31);
      ctx.restore();
    });

    // Player's Royal Arcane Train (locomotive + conservatory glass carriage)
    const tx = window.GAME_STATE.trainPos.x * W;
    const ty = window.GAME_STATE.trainPos.y * H;
    const trainImg = window.ASSETS.sprites.train_overworld;
    window.Engine.drawSpriteCell(ctx, trainImg, 1, 1, tx - 38, ty + 6, 54, 54, false);
    window.Engine.drawSpriteCell(ctx, trainImg, 0, 0, tx, ty, 66, 66, false);
  }
};
