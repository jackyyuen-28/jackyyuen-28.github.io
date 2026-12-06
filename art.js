"use strict";

/* ============ 1. 地形 AI 油畫圖塊對照表 ============ */
const TERRAIN_IMG = {
  ".": "assets/tile-plain.jpg",
  "f": "assets/tile-forest.jpg",
  "m": "assets/tile-mtn.jpg",
  "d": "assets/tile-desert.jpg",
  "~": "assets/tile-water.jpg",
  "b": "assets/tile-ford.jpg",
  "c": "assets/tile-city.jpg",
  "t": "assets/tile-wall.jpg",
  "a": "assets/tile-altar.jpg",
  "=": "assets/tile-road.jpg",
  "l": "assets/tile-road.jpg",
  "s": "assets/tile-oasis.jpg",
  "g": "assets/tile-marsh.jpg",
  "r": "assets/tile-ford.jpg",
  "u": "assets/tile-ruin.jpg",
  "x": "assets/tile-thorns.jpg",
  "w": "assets/tile-snow.jpg",
  "i": "assets/tile-glass.jpg",
  "L": "assets/tile-light.jpg",
  "v": "assets/tile-void.jpg",
  "h": "assets/tile-city.jpg",
  "p": "assets/tile-ford.jpg",
  "H": "assets/tile-altar.jpg",
  "B": "assets/tile-wall.jpg",
  "F": "assets/tile-light.jpg"
};

/* ============ 2. 全部 22 兵種專屬 AI 油畫美術圖 ============ */
const UNIT_IMG = {
  hq:           "assets/unit-hq.jpg",
  flagship:     "assets/unit-flagship.jpg",
  infantry:     "assets/unit-infantry.jpg",
  commando:     "assets/unit-commando.jpg",
  fighter:      "assets/unit-fighter.jpg",
  bomber:       "assets/unit-bomber.jpg",
  tank:         "assets/unit-tank.jpg",
  td:           "assets/unit-td.jpg",
  artillery:    "assets/unit-artillery.jpg",
  engineer:     "assets/unit-engineer.jpg",
  kamikaze:     "assets/unit-kamikaze.jpg",
  partisan:     "assets/unit-partisan.jpg",
  mortar:       "assets/unit-mortar.jpg",
  katyusha:     "assets/unit-katyusha.jpg",
  armoredtrain: "assets/unit-armoredtrain.jpg",
  sub:          "assets/unit-sub.jpg",
  destroyer:    "assets/unit-destroyer.jpg",
  cruiser:      "assets/unit-cruiser.jpg",
  battleship:   "assets/unit-battleship.jpg",
  carrier:      "assets/unit-carrier.jpg",
  mtb:          "assets/unit-mtb.jpg",
  transport:    "assets/unit-transport.jpg"
};

function bossPortraitForBattle(battle) {
  if (!battle) return "assets/boss-goliath.jpg";
  const txt = `${battle.foeZh || ""} ${battle.foeEn || ""}`;
  if (/法老|埃及|Pharaoh|Egypt/i.test(txt)) return "assets/boss-pharaoh.jpg";
  if (/尼布甲尼撒|巴比倫|亞述|王|King|Nebuchadnezzar|Herod|希律|亞捫|亞摩利|亞蘭|西拿基立|哈曼/i.test(txt)) return "assets/boss-nebuchadnezzar.jpg";
  if (/龍|蛇|撒但|群鬼|混沌|海|Dragon|Serpent|Tempter|Hades|Death|Legion|Darkness/i.test(txt)) return "assets/boss-dragon.jpg";
  return "assets/boss-goliath.jpg";
}

function pieceArtworkHtml(type, heroId = null, side = "player", battle = null) {
  if (heroId && BIBLICAL_HEROES[heroId]?.portraitImg) {
    return `<img src="${BIBLICAL_HEROES[heroId].portraitImg}" class="unit-art-img" alt="${type}" loading="lazy">`;
  }
  if (side === "ai" && PIECE_DEFS[type]?.isKing && battle) {
    return `<img src="${bossPortraitForBattle(battle)}" class="unit-art-img" alt="boss" loading="lazy">`;
  }
  const src = UNIT_IMG[type] || "assets/unit-infantry.jpg";
  const extraClass = (side === "ai") ? "boss-tint" : "";
  return `<img src="${src}" class="unit-art-img ${extraClass}" alt="${type}" loading="lazy">`;
}

function pieceIcon(type, cls) {
  const src = UNIT_IMG[type] || "assets/unit-infantry.jpg";
  return `<img src="${src}" class="picon-img ${cls || ""}" alt="${type}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
}

function terrainTileStyle(ch) {
  const img = TERRAIN_IMG[ch] || "assets/tile-plain.jpg";
  return `background-image:url('${img}');background-size:cover;background-position:center;`;
}

function terrainTileSvg(ch) {
  if (ch === "H") return `<div class="terr-badge-overlay sanctum">⛺</div>`;
  if (ch === "B") return `<div class="terr-badge-overlay fortress">🏯</div>`;
  if (ch === "F") return `<div class="terr-badge-overlay flag">📜</div>`;
  if (ch === "a") return `<div class="terr-badge-overlay altar">🔥</div>`;
  return "";
}

/* ============ 3. 三國志8 五維雷達圖 (Pentagon Radar Chart SVG) ============ */
function renderRadarSvg(stats) {
  const vals = [stats.ldr || 80, stats.war || 80, stats.int || 80, stats.fai || 80, stats.cha || 80];
  const labels = ["統率", "武力", "智力", "信仰", "魅力"];
  const cx = 68, cy = 62, maxR = 40;
  const pt = (idx, r) => {
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
  };

  let web = "";
  for (const frac of [0.33, 0.66, 1.0]) {
    const pts = [0,1,2,3,4].map(i => pt(i, maxR * frac).join(",")).join(" ");
    web += `<polygon points="${pts}" fill="none" stroke="rgba(229,190,102,0.28)" stroke-width="1"/>`;
  }
  const axes = [0,1,2,3,4].map(i => {
    const [x, y] = pt(i, maxR);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(229,190,102,0.28)" stroke-width="1"/>`;
  }).join("");

  const polyPts = vals.map((v, i) => pt(i, (Math.min(100, v) / 100) * maxR).join(",")).join(" ");
  const lbls = [0,1,2,3,4].map(i => {
    const [x, y] = pt(i, maxR + 13);
    return `<text x="${x}" y="${y + 3}" text-anchor="middle" fill="#ffe699" font-size="9.5" font-weight="700">${labels[i]}</text>`;
  }).join("");

  return `<svg viewBox="0 0 136 126" class="rtk-radar-svg">
    ${web}${axes}
    <polygon points="${polyPts}" fill="rgba(104, 216, 245, 0.36)" stroke="#68d8f5" stroke-width="1.8"/>
    ${lbls}
  </svg>`;
}

/* ============ 4. 38位領袖與敵帥專屬肖像渲染 ============ */
function heroPortraitHtml(heroId, side = "player", battle = null) {
  if (side === "ai") {
    return `<img src="${bossPortraitForBattle(battle)}" alt="Adversary" style="width:100%;height:100%;object-fit:cover">`;
  }
  const h = BIBLICAL_HEROES[heroId];
  if (h && h.portraitImg) {
    return `<img src="${h.portraitImg}" alt="${h.enName}" style="width:100%;height:100%;object-fit:cover">`;
  }
  const fallbackUnit = {
    yahweh: "assets/unit-bomber.jpg",
    adam: "assets/unit-partisan.jpg",
    noah: "assets/unit-flagship.jpg",
    abraham: "assets/unit-hq.jpg",
    jacob: "assets/unit-fighter.jpg",
    joseph: "assets/unit-katyusha.jpg",
    caleb: "assets/unit-tank.jpg",
    deborah: "assets/unit-armoredtrain.jpg",
    gideon: "assets/unit-commando.jpg",
    jephthah: "assets/unit-td.jpg",
    samson: "assets/unit-td.jpg",
    ruth: "assets/unit-transport.jpg",
    samuel: "assets/unit-mortar.jpg",
    jonathan: "assets/unit-partisan.jpg",
    solomon: "assets/unit-hq.jpg",
    elisha: "assets/unit-armoredtrain.jpg",
    jehoshaphat: "assets/unit-katyusha.jpg",
    hezekiah: "assets/unit-fighter.jpg",
    isaiah: "assets/unit-kamikaze.jpg",
    jeremiah: "assets/unit-mortar.jpg",
    ezekiel: "assets/unit-kamikaze.jpg",
    jonah: "assets/unit-sub.jpg",
    ezra: "assets/unit-mortar.jpg",
    nehemiah: "assets/unit-engineer.jpg",
    malachi: "assets/unit-bomber.jpg",
    jesus: "assets/unit-kamikaze.jpg",
    johnbaptist: "assets/unit-partisan.jpg",
    stephen: "assets/unit-fighter.jpg",
    philip: "assets/unit-fighter.jpg",
    john: "assets/unit-kamikaze.jpg"
  }[heroId];

  return `<img src="${fallbackUnit || "assets/unit-hq.jpg"}" alt="${heroId}" style="width:100%;height:100%;object-fit:cover">`;
}
