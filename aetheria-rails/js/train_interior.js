/* Aetheria Rails - Train Interior Hub, Quipu Spell Weaving, Theseus Upgrades & 3 Endings */
window.TrainInterior = {
  open(tab) {
    const active = tab || "observatory";
    const bgKey = active === "salon" ? "interior_salon" : (active === "engine" ? "interior_engine" : "interior_observatory");
    const bgSrc = window.GAME_DATA.ASSET_PATHS.backgrounds[bgKey];

    let content = "";
    if (active === "observatory") {
      const knotsHtml = window.GAME_DATA.QUIPU_KNOTS.map((k) => {
        const eq = window.GAME_STATE.equippedKnots.includes(k.id);
        return `
          <div class="knot-card ${eq ? "active" : ""}" onclick="TrainInterior.toggleKnot('${k.id}')">
            <img src="${window.GAME_DATA.ASSET_PATHS.quipu[k.id]}" alt="${window.Engine.bi(k.name)}"/>
            <div>
              <strong>${window.Engine.bi(k.name)}</strong>
              <p>${window.Engine.bi(k.effect)}</p>
            </div>
          </div>
        `;
      }).join("");
      content = `
        <h3>${window.GAME_STATE.lang === "zh" ? "奇普結繩魔導編程（最多裝備 3 個）" : "Quipu Spell Weaving (Max 3 Knots)"}</h3>
        <div class="knot-grid">${knotsHtml}</div>
      `;
    } else if (active === "salon") {
      const debatesHtml = window.GAME_DATA.SALON_DEBATES.map((d) => `
        <div class="debate-card">
          <h4>${window.Engine.bi(d.title)}</h4>
          <div class="dialogue-row">
            <img class="npc-portrait small" src="${window.GAME_DATA.ASSET_PATHS.portraits[d.speaker]}" alt="${d.speaker}"/>
            <div>
              <p>${window.Engine.bi(d.text)}</p>
              <div class="choice-list">
                ${d.choices.map((c, idx) => `<button class="btn small" onclick="TrainInterior.pickDebate('${d.id}', ${idx})">${window.Engine.bi(c.label)}</button>`).join("")}
              </div>
            </div>
          </div>
        </div>
      `).join("");
      content = debatesHtml;
    } else {
      const modsHtml = window.GAME_DATA.TRAIN_MODULES.map((m) => {
        const upg = window.GAME_STATE.upgradedModules.includes(m.id);
        return `
          <div class="mod-card ${upg ? "upgraded" : ""}">
            <strong>${window.Engine.bi(m.name)}</strong>
            <span>${upg ? window.Engine.bi(m.upg) : window.Engine.bi(m.orig)}</span>
            ${upg ? "" : `<button class="btn small gold" onclick="TrainInterior.upgradeModule('${m.id}')">${window.GAME_STATE.lang === "zh" ? "替換升級" : "Upgrade"}</button>`}
          </div>
        `;
      }).join("");
      content = `
        <h3>${window.GAME_STATE.lang === "zh" ? "黃金星軌機關室 — 忒修斯之船改造" : "Engine Room — Ship of Theseus Upgrades"}</h3>
        <div class="mod-grid">${modsHtml}</div>
      `;
    }

    window.Engine.showModal(`
      <div class="station-header" style="background-image:url('${bgSrc}')">
        <div class="station-header-scrim">
          <h2>${window.GAME_STATE.lang === "zh" ? "魔導列車內部" : "Aetheria Train Interior"}</h2>
          <div class="tab-bar">
            <button class="btn small ${active === "observatory" ? "gold" : ""}" onclick="TrainInterior.open('observatory')">${window.GAME_STATE.lang === "zh" ? "天文溫室書齋" : "Observatory"}</button>
            <button class="btn small ${active === "salon" ? "gold" : ""}" onclick="TrainInterior.open('salon')">${window.GAME_STATE.lang === "zh" ? "薩赫勒茶室沙龍" : "Salon"}</button>
            <button class="btn small ${active === "engine" ? "gold" : ""}" onclick="TrainInterior.open('engine')">${window.GAME_STATE.lang === "zh" ? "黃金機關室" : "Engine Room"}</button>
          </div>
        </div>
      </div>
      <div class="interior-body">${content}</div>
      <div class="modal-actions"><button class="btn" onclick="Engine.closeModal()">${window.Engine.t("close")}</button></div>
    `);
  },

  toggleKnot(knotId) {
    const eq = window.GAME_STATE.equippedKnots;
    const i = eq.indexOf(knotId);
    if (i >= 0) eq.splice(i, 1);
    else if (eq.length < 3) eq.push(knotId);
    window.Engine.save();
    this.open("observatory");
  },

  pickDebate(debateId, idx) {
    const d = window.GAME_DATA.SALON_DEBATES.find((x) => x.id === debateId);
    if (!d || !d.choices[idx]) return;
    window.Engine.shiftCompass(d.choices[idx].delta);
    window.Engine.showToast(window.Engine.t("save"));
  },

  upgradeModule(modId) {
    if (!window.GAME_STATE.upgradedModules.includes(modId)) {
      window.GAME_STATE.upgradedModules.push(modId);
      window.Engine.save();
    }
    if (window.GAME_STATE.upgradedModules.length >= 3 && !window.GAME_STATE.theseusTriggered) {
      window.GAME_STATE.theseusTriggered = true;
      window.Engine.showToast(
        window.GAME_STATE.lang === "zh"
          ? "忒修斯之船悖論觸發：超過三項零件已替換，這列火車仍是原本的星軌號嗎？"
          : "Ship of Theseus triggered: with 3+ parts replaced, is this still the original Aetheria?"
      );
    }
    this.open("engine");
  },

  triggerEnding() {
    const c = window.GAME_STATE.compass;
    let key = "sisyphus";
    if (c.emp >= c.util && c.emp >= Math.abs(c.stoic)) key = "empiricism";
    else if (Math.abs(c.util) >= Math.abs(c.stoic)) key = "symbiosis";

    const end = window.GAME_DATA.ENDINGS[key];
    const bg = window.GAME_DATA.ASSET_PATHS.backgrounds[end.bg];
    window.Engine.showModal(`
      <div class="ending-cg" style="background-image:url('${bg}')">
        <div class="ending-scrim">
          <h2>${window.Engine.bi(end.title)}</h2>
          <p>${window.Engine.bi(end.text)}</p>
          <button class="btn gold" onclick="Engine.setScene('title')">${window.GAME_STATE.lang === "zh" ? "返回主畫面" : "Return to Title"}</button>
        </div>
      </div>
    `);
  }
};
