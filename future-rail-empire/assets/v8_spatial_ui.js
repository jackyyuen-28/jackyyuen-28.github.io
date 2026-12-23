/**
 * 歐亞鐵道調度局 V12 · All-in-One Visual & UX Overhaul
 * 1. 修復復古黃銅地圖貼圖：改用「純手工羊皮紙紋理 tex_brass_parchment.webp」，徹底消除迷你世界地圖重複平鋪問題！
 * 2. 預設改用「☀️ 日系清爽明亮象牙白」高對比主題，文字與按鈕清晰易讀。
 * 3. 新增「🏛️ 建築專文圖鑑」雜誌式大圖視窗：點擊任何一座建築縮圖即展開大圖＋文化建築導讀＋數據效益。
 * 4. 新增「🗺️ 街區街道圖」：內建香港西九龍、東京丸之內、巴黎里昂車站、伊斯坦堡錫爾凱吉 4 張手繪等距街區圖。
 * 5. 新增「🧭 操作速查」提示卡：清楚教學如何建路、開新交路與讓列車行經新路段。
 */
(function () {
  const THEMES = [
    {
      id: 'daylight', icon: '☀️', label: '日光',
      oceanInner: '#4db8d1', oceanOuter: '#227a9c',
      shelfGlow: 'rgba(204, 249, 255, 0.56)',
      landBase: '#c9e0ab', landTex: 'assets/maps/tex_brass_parchment.webp', texAlpha: 0.24,
      coastStroke: 'rgba(42, 102, 74, 0.72)', coastWidth: 1.15,
      title: '日系晴空水彩明亮介面（推薦）'
    },
    {
      id: 'brass', icon: '🧭', label: '古圖',
      oceanInner: '#365e5d', oceanOuter: '#1c3334',
      shelfGlow: 'rgba(229, 185, 92, 0.26)',
      landBase: '#e3cfa2', landTex: 'assets/maps/tex_brass_parchment.webp', texAlpha: 0.82,
      coastStroke: 'rgba(84, 54, 18, 0.88)', coastWidth: 1.35,
      title: '復古羊皮紙銅版畫地圖（純紙紋，無重複世界圖）'
    },
    {
      id: 'glass', icon: '🌌', label: '夜光',
      oceanInner: '#0c2340', oceanOuter: '#060f1d',
      shelfGlow: 'rgba(56, 189, 248, 0.26)',
      landBase: '#1b2c3e', landTex: null, texAlpha: 0,
      coastStroke: 'rgba(125, 211, 252, 0.65)', coastWidth: 1.15,
      title: '極簡深色夜光地形圖'
    },
    {
      id: 'bridge', icon: '🚀', label: '全息',
      oceanInner: '#071833', oceanOuter: '#020712',
      shelfGlow: 'rgba(34, 211, 238, 0.36)',
      landBase: '#0b1e38', landTex: null, texAlpha: 0,
      coastStroke: 'rgba(34, 211, 238, 0.90)', coastWidth: 1.25,
      title: '近未來全息戰術地圖'
    }
  ];

  const DISTRICT_MAPS = [
    {
      id: 'hk', label: '🇭🇰 香港西九龍', url: 'assets/districts/hk_west_kowloon.webp',
      title: '香港西九龍高鐵站 · 維多利亞港海濱街區',
      desc: '曲線玻璃天幕下是全球最大地底高速鐵路車站之一，屋頂綠化天空花園與天橋無縫串聯維港海濱長廊、碼頭渡輪與周邊金融塔樓，展現高密度城市軌道交通（TOD）的經典立體設計。'
    },
    {
      id: 'tokyo', label: '🇯🇵 東京丸之內', url: 'assets/districts/tokyo_marunouchi.webp',
      title: '東京站 · 丸之內紅磚廣場與銀杏大道',
      desc: '大正時代復古紅磚圓頂站房與現代化白色新幹線高架月台並肩而立，寬闊的行幸通銀杏大道筆直通往皇居護城河與石垣，完美融合歷史文化與世界級通勤效率。'
    },
    {
      id: 'paris', label: '🇫🇷 巴黎里昂車站', url: 'assets/districts/paris_gare_de_lyon.webp',
      title: '巴黎里昂車站 · 奧斯曼林蔭大道與塞納河',
      desc: '華麗的美好年代（Belle Époque）鐘樓與鐵骨玻璃拱棚面向熱鬧的露天咖啡廣場，周邊由米黃色奧斯曼街區、梧桐樹大道與塞納河石拱橋構成優雅的歐洲都會門戶。'
    },
    {
      id: 'istanbul', label: '🇹🇷 伊斯坦堡錫爾凱吉', url: 'assets/districts/istanbul_sirkeci.webp',
      title: '伊斯坦堡錫爾凱吉站 · 東方快車與博斯普魯斯',
      desc: '作為昔日東方快車歐亞終點，奧斯曼藍瓷穹頂與磚石拱廊直通香料市集石板廣場，緊鄰博斯普魯斯海峽木構渡輪碼頭，讓陸路鐵道與跨海航線在此交會。'
    },
    {
      id: 'samarkand', label: '🇺🇿 撒馬爾罕', url: 'assets/districts/samarkand_registan.webp',
      title: '撒馬爾罕雷吉斯坦高鐵站 · 絲路青瓷穹頂街區',
      desc: '帖木兒帝國標誌性的綠松石釉面穹頂與宏偉馬賽克拱門化作中亞高鐵門戶，站前絲路巴扎庭院與柏樹噴泉大道銜接現代流線型玻璃月台，重現古絲綢之路商旅雲集的盛景。'
    },
    {
      id: 'petra', label: '🇯🇴 佩特拉', url: 'assets/districts/petra_canyon.webp',
      title: '佩特拉玫瑰峽谷站 · 岩鑿古城與綠洲廣場',
      desc: '砂岩與玻璃拱棚順著玫瑰紅色納巴泰峽谷峭壁雕鑿而生，高速沙漠列車穿梭岩壁隧道駛入曲面月台，旅客步出站房即可踏入棕櫚水渠環繞的駝隊綠洲市集。'
    },
    {
      id: 'nyc', label: '🇺🇸 紐約大中央', url: 'assets/districts/ny_grand_central.webp',
      title: '紐約大中央車站 · 曼哈頓中城與地底多層軌道',
      desc: '布雜藝術（Beaux-Arts）雕像鐘樓、公園大道高架與克萊斯勒大廈裝飾藝術尖塔共築曼哈頓天際線；剖面清晰展現繁華黃色計程車街道之下的多層高速與通勤鐵路月台。'
    },
    {
      id: 'machupicchu', label: '🇵🇪 馬丘比丘', url: 'assets/districts/machu_picchu_valley.webp',
      title: '馬丘比丘熱水鎮山谷站 · 印加梯田與烏魯班巴河',
      desc: '石造與木構高山車站依循印加梯田層層展開，全景玻璃天窗觀光列車沿著奔騰的烏魯班巴河岸彎道緩緩進站，木造人行吊橋串起安第斯雲霧林中的山城聚落。'
    }
  ];

  // Rich architectural essay generator for all 78 buildings
  const CAT_ESSAYS = {
    world_civ: '【世界文明車站專題】將人類歷史上最具代表性的建築語彙與當代高速鐵道工程融合——無論是自然採光、被動通風、山地抗震或海港聯運，皆化作能直接提升客流、票價溢價與地區聲望的文化地標。',
    futuristic: '【未來鐵道建築】採用空氣動力學流線外殼、透明太陽能穹頂與無人智能調度系統，專為 350–600 km/h 超高速幹線與跨時代磁浮網路設計，大幅壓低營運能耗與維護成本。',
    wonder: '【跨世紀工程奇觀】突破地理極限的旗艦級樞紐，結合跨海、穿山、生態共生或垂直立體都市理念，落成後可成為全網營收與企業名譽的超級引擎。',
    heritage: '【文化遺產與古典總站】致敬百年鐵道黃金時代的磚石拱頂、鐘樓與宮殿式大廳，透過現代化無縫轉乘改造，為商務與觀光旅客創造無可取代的儀式感。',
    engineering: '【骨幹工程與機務】涵蓋智能檢修庫、變電中心、除雪防風棚與多層立交軌道，是保障高密度列車群組維持 90% 以上準點率與低故障率的幕後基石。',
    tod_commercial: '【TOD 站城一體商業】借鏡香港與東京模式，將高鐵月台與購物中心、酒店、寫字樓及公寓立體整合，讓鐵路公司不單靠車票，更能坐擁源源不絕的穩定物業月租收入。',
    eco_extreme: '【生態與極地適應建築】針對高寒暴雪、熱帶暴雨或沙漠高溫環境開發的綠色車站，利用地熱除雪、雨水回收與光伏遮陽棚，在極端天氣下依然穩健運行。'
  };

  const TEX_IMGS = {};
  const TEX_PATTERNS = {};
  THEMES.forEach(t => {
    if (!t.landTex || TEX_IMGS[t.landTex]) return;
    const im = new Image();
    im.decoding = 'async';
    im.src = t.landTex;
    TEX_IMGS[t.landTex] = im;
  });

  function getActiveTheme() {
    const tid = document.documentElement.getAttribute('data-v8-theme') || 'daylight';
    return THEMES.find(t => t.id === tid) || THEMES[0];
  }

  // Geo-exact Atlas Renderer (pure paper grain texture ONLY — NO tiled world map!)
  window.drawV11GeoExactAtlas = function (ctx, baseProj, worldGeo, W, H, camScale) {
    const th = getActiveTheme();
    const grad = ctx.createRadialGradient(W * 0.45, H * 0.48, Math.min(W, H) * 0.08, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    grad.addColorStop(0, th.oceanInner);
    grad.addColorStop(1, th.oceanOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    return {
      theme: th,
      drawLand: function () {
        if (!worldGeo || typeof d3 === 'undefined') return false;
        const pathGen = d3.geoPath(baseProj, ctx);
        ctx.save();
        ctx.beginPath();
        pathGen(worldGeo);

        // Coastal shallow-water halo
        ctx.strokeStyle = th.shelfGlow;
        ctx.lineWidth = 7 / camScale;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Solid base land
        ctx.fillStyle = th.landBase;
        ctx.fill();

        // Clip PURE seamless paper texture (zero miniature continents!)
        if (th.landTex && TEX_IMGS[th.landTex] && TEX_IMGS[th.landTex].complete && TEX_IMGS[th.landTex].naturalWidth > 0) {
          ctx.save();
          ctx.clip();
          if (!TEX_PATTERNS[th.landTex]) {
            TEX_PATTERNS[th.landTex] = ctx.createPattern(TEX_IMGS[th.landTex], 'repeat');
          }
          if (TEX_PATTERNS[th.landTex]) {
            ctx.globalAlpha = th.texAlpha;
            TEX_PATTERNS[th.landTex].setTransform(new DOMMatrix().scale(0.8 / Math.max(0.5, camScale * 0.5)));
            ctx.fillStyle = TEX_PATTERNS[th.landTex];
            ctx.fillRect(-5000, -5000, 10000, 10000);
          }
          ctx.restore();
        }

        // Crisp coastline stroke
        ctx.strokeStyle = th.coastStroke;
        ctx.lineWidth = th.coastWidth / camScale;
        ctx.stroke();
        ctx.restore();
        return true;
      }
    };
  };

  window.drawV8ProjectedMap = function () { return false; };
  window.getV8MapThemeStyle = function () {
    const th = getActiveTheme();
    return { ocean: th.oceanOuter, coastStroke: th.coastStroke, alpha: 1, useRegional: false };
  };

  function applyTheme(themeId) {
    const valid = THEMES.some(t => t.id === themeId) ? themeId : 'daylight';
    document.documentElement.setAttribute('data-v8-theme', valid);
    try { localStorage.setItem('v12_rail_theme', valid); } catch (e) {}
    document.querySelectorAll('.v8-theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-v8-theme') === valid);
    });
  }

  let saved = 'daylight';
  try { saved = localStorage.getItem('v12_rail_theme') || 'daylight'; } catch (e) {}
  applyTheme(saved);

  // Build Magazine-Style Modals (1. Building Monograph, 2. District Street Maps, 3. How-To Guide)
  function ensureModals() {
    if (!document.getElementById('v12-bldg-modal')) {
      const m = document.createElement('div');
      m.id = 'v12-bldg-modal'; m.className = 'v12-modal-overlay';
      m.innerHTML = `
        <div class="v12-modal-card">
          <div class="v12-modal-head">
            <div>
              <div id="v12-bm-cat" style="font-size:11px;font-weight:700;color:#0284c7;">建築專文圖鑑</div>
              <div id="v12-bm-title" style="font-size:18px;font-weight:900;color:#0f172a;"></div>
            </div>
            <button type="button" class="v12-close-btn" data-close="v12-bldg-modal">✕ 關閉</button>
          </div>
          <div class="v12-modal-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px;align-items:start;">
            <div style="background:#0f172a;border-radius:16px;padding:10px;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(15,23,42,0.22);">
              <img id="v12-bm-img" src="" alt="" style="width:100%;max-height:380px;object-fit:contain;border-radius:10px;">
            </div>
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div id="v12-bm-flavor" style="font-size:15px;font-weight:700;line-height:1.6;color:#1e293b;"></div>
              <div id="v12-bm-essay" style="font-size:13px;line-height:1.75;color:#475569;background:#f1f5f9;padding:12px 14px;border-radius:12px;border-left:4px solid #0284c7;"></div>
              <div id="v12-bm-stats" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
              <div id="v12-bm-cost" style="font-size:12.5px;font-family:'JetBrains Mono',monospace;color:#334155;"></div>
              <button type="button" id="v12-bm-build-btn" style="margin-top:4px;padding:10px 16px;border-radius:10px;background:#0284c7;color:#fff;font-weight:800;border:none;cursor:pointer;font-size:13px;">🏗️ 前往「世界地標」建造此建築</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener('click', e => { if (e.target === m || e.target.getAttribute('data-close') === 'v12-bldg-modal') m.classList.remove('open'); });
      document.getElementById('v12-bm-build-btn').addEventListener('click', () => {
        m.classList.remove('open');
        document.body.classList.remove('v8-drawer-collapsed');
        const bt = document.querySelector('.tab-btn[data-tab="buildings"]'); if (bt) bt.click();
      });
    }

    if (!document.getElementById('v12-district-modal')) {
      const d = document.createElement('div');
      d.id = 'v12-district-modal'; d.className = 'v12-modal-overlay';
      d.innerHTML = `
        <div class="v12-modal-card">
          <div class="v12-modal-head">
            <div>
              <div style="font-size:17px;font-weight:900;color:#0f172a;">🗺️ 城市車站周邊街道圖（8 大樞紐手繪等距圖）</div>
              <div style="font-size:12px;color:#475569;">使用下拉選單切換檢視各大洲代表性車站與周邊街區配置</div>
            </div>
            <button type="button" class="v12-close-btn" data-close="v12-district-modal">✕ 關閉</button>
          </div>
          <div class="v12-modal-body">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;">
              <button type="button" id="v14-dist-prev" class="v12-close-btn">◀ 上一站</button>
              <select id="v14-district-select" style="flex:1;padding:7px 12px;border-radius:10px;border:1px solid #94a3b8;font-size:13.5px;font-weight:700;background:#ffffff;color:#0f172a;cursor:pointer;"></select>
              <button type="button" id="v14-dist-next" class="v12-close-btn">下一站 ▶</button>
            </div>
            <img id="v12-dist-img" src="" alt="" style="width:100%;max-height:52vh;object-fit:contain;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;">
            <div style="margin-top:12px;">
              <div id="v12-dist-title" style="font-size:16px;font-weight:800;color:#0f172a;"></div>
              <div id="v12-dist-desc" style="font-size:13.5px;line-height:1.7;color:#475569;margin-top:4px;"></div>
            </div>
          </div>
        </div>`;
      document.body.appendChild(d);
      d.addEventListener('click', e => { if (e.target === d || e.target.getAttribute('data-close') === 'v12-district-modal') d.classList.remove('open'); });
      const sel = d.querySelector('#v14-district-select');
      DISTRICT_MAPS.forEach((item, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${idx + 1}/${DISTRICT_MAPS.length} · ${item.label} — ${item.title}`;
        sel.appendChild(opt);
      });
      let curIdx = 0;
      function selectDistIdx(idx) {
        curIdx = (idx + DISTRICT_MAPS.length) % DISTRICT_MAPS.length;
        const item = DISTRICT_MAPS[curIdx];
        sel.value = String(curIdx);
        d.querySelector('#v12-dist-img').src = item.url;
        d.querySelector('#v12-dist-title').textContent = item.title;
        d.querySelector('#v12-dist-desc').textContent = item.desc;
      }
      sel.addEventListener('change', () => selectDistIdx(parseInt(sel.value, 10) || 0));
      d.querySelector('#v14-dist-prev').addEventListener('click', () => selectDistIdx(curIdx - 1));
      d.querySelector('#v14-dist-next').addEventListener('click', () => selectDistIdx(curIdx + 1));
      selectDistIdx(0);
    }

    if (!document.getElementById('v12-guide-modal')) {
      const g = document.createElement('div');
      g.id = 'v12-guide-modal'; g.className = 'v12-modal-overlay';
      g.innerHTML = `
        <div class="v12-modal-card" style="max-width:680px;">
          <div class="v12-modal-head">
            <div style="font-size:17px;font-weight:900;color:#0f172a;">🧭 調度操作速查（建路・開新路線・拆除說明）</div>
            <button type="button" class="v12-close-btn" data-close="v12-guide-modal">✕ 關閉</button>
          </div>
          <div class="v12-modal-body" style="font-size:13.5px;line-height:1.75;color:#1e293b;display:flex;flex-direction:column;gap:12px;">
            <div style="background:#e0f2fe;padding:12px 14px;border-radius:12px;">
              <strong>🚄 1. 如何安排火車走經新建的路段？</strong><br>
              切到底部 <strong>「交路調度」</strong> → 點擊 <strong>「選站開新線」</strong> → 在地圖上依序點擊<strong>已鋪軌（相鄰）的城市</strong>（起點 → 中途站 → 新路段終點）→ 選擇車型、班次與編組 → 按 <strong>「儲存並開行交路」</strong>。<br>
              <span style="color:#0369a1;font-size:12px;">提示：若想讓路線停靠剛買下的私鐵路段，只需直接點選該路段兩端城市即可連通！</span>
            </div>
            <div style="background:#fef3c7;padding:12px 14px;border-radius:12px;">
              <strong>🗑️ 2. 如何拆除已建鐵路？（V13 新增自動改道／退回列車）</strong><br>
              在「工程建路」依序點擊既有自建路段的兩端城市，預覽卡下方就會出現紅色 <strong>「🗑️ 拆除軌道」</strong> 按鈕：拆除後可<strong>回收 50% 軌道造價</strong>；若路網尚有替代繞行路徑，受影響交路會<strong>自動改道</strong>，否則會保留剩餘連通路段，或將無法通行的列車<strong>自動退回機廠並退還 60% 購車費</strong>！你亦隨時可原地升級為高鐵或磁浮。
            </div>
            <div style="background:#d1fae5;padding:12px 14px;border-radius:12px;">
              <strong>🏛️ 3. 欣賞建築大圖與 8 大城市街區街道圖</strong><br>
              在「世界地標」分頁<strong>直接點擊任何建築縮圖</strong>，就會彈出大圖雜誌專文卡片！也可以點底部 Dock 的 <strong>「🗺️ 街區」</strong> 隨時欣賞香港、東京、巴黎、伊斯坦堡、撒馬爾罕、佩特拉、紐約大中央與馬丘比丘 8 幅手繪車站周邊街道圖。
            </div>
          </div>
        </div>`;
      document.body.appendChild(g);
      g.addEventListener('click', e => { if (e.target === g || e.target.getAttribute('data-close') === 'v12-guide-modal') g.classList.remove('open'); });
    }
  }

  function openBuildingMonograph(bid) {
    if (!window.RAIL_BUILDINGS_DATA) return;
    const def = window.RAIL_BUILDINGS_DATA.find(x => x.id === bid);
    if (!def) return;
    ensureModals();
    document.getElementById('v12-bm-title').textContent = `${def.name}（Tier ${def.tier}）`;
    document.getElementById('v12-bm-cat').textContent = `分類：${def.category}`;
    document.getElementById('v12-bm-img').src = def.path;
    document.getElementById('v12-bm-flavor').textContent = def.flavor || '';
    document.getElementById('v12-bm-essay').textContent = CAT_ESSAYS[def.category] || CAT_ESSAYS.world_civ;
    const e = def.effects || {};
    const pills = [];
    if (e.monthlyRent) pills.push(`物業月租 +$${e.monthlyRent}M`);
    if (e.paxGrowthPct) pills.push(`客流加成 +${e.paxGrowthPct}%`);
    if (e.ticketPremiumPct) pills.push(`票價溢價 +${e.ticketPremiumPct}%`);
    if (e.speedBonusPct) pills.push(`區間提速 +${e.speedBonusPct}%`);
    if (e.maintenanceDiscountPct) pills.push(`維修節省 -${e.maintenanceDiscountPct}%`);
    if (e.energySavePct) pills.push(`能耗降低 -${e.energySavePct}%`);
    if (e.weatherResiliencePct) pills.push(`極端抗災 +${e.weatherResiliencePct}%`);
    if (e.prestige) pills.push(`企業名譽 ⭐+${e.prestige}`);
    document.getElementById('v12-bm-stats').innerHTML = pills.map(p =>
      `<span style="padding:4px 9px;border-radius:8px;background:#e0f2fe;color:#0369a1;font-size:12px;font-weight:700;">${p}</span>`
    ).join('');
    document.getElementById('v12-bm-cost').textContent = `造價：$${def.costM}M ｜ 每月維護：$${def.upkeepM}M`;
    document.getElementById('v12-bldg-modal').classList.add('open');
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensureModals();

    // Intercept building thumbnail clicks to open BIG Magazine Essay Modal
    document.addEventListener('click', function (e) {
      const img = e.target.closest('[data-bzoom-id]');
      if (!img) return;
      e.preventDefault();
      e.stopPropagation();
      openBuildingMonograph(img.getAttribute('data-bzoom-id'));
    }, true);

    // 1. Replace cluttered #map-switcher buttons with ONE compact Continent Navigation & Unlock Dropdown
    const mapSw = document.getElementById('map-switcher');
    if (mapSw && !document.getElementById('v14-continent-select')) {
      mapSw.style.cssText = 'display:inline-flex;align-items:center;gap:4px;background:transparent;border:none;padding:0;overflow:visible;';
      const sel = document.createElement('select');
      sel.id = 'v14-continent-select';
      sel.className = 'v14-select';
      sel.title = '切換洲際視角或解鎖新大洲';

      const actBtn = document.createElement('button');
      actBtn.type = 'button';
      actBtn.id = 'v14-continent-action';
      actBtn.className = 'v14-mini-action';
      actBtn.textContent = '🔭 全圖';
      actBtn.title = '顯示全球視角（LOD 一線樞紐）';
      actBtn.addEventListener('click', () => {
        if (window.__RAIL_API && window.__RAIL_API.focusGlobal) window.__RAIL_API.focusGlobal();
        sel.value = '__global__';
      });

      mapSw.appendChild(sel);
      mapSw.appendChild(actBtn);

      // Hide any legacy btn-map-* buttons (including those appended later in window.onload) WITHOUT removing them from DOM
      const hideLegacyMapBtns = () => {
        mapSw.querySelectorAll('button[id^="btn-map-"]').forEach(b => { b.style.display = 'none'; });
      };
      hideLegacyMapBtns();
      new MutationObserver(hideLegacyMapBtns).observe(mapSw, { childList: true });

      const splash = document.getElementById('v7-cover-splash');
      if (splash) {
        const hideLegacySplash = () => {
          ['btn-splash-cn', 'btn-splash-jp', 'btn-splash-eu', 'btn-splash-silk', 'btn-splash-americas', 'btn-splash-indo_afro'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
          });
        };
        hideLegacySplash();
        new MutationObserver(hideLegacySplash).observe(splash, { childList: true, subtree: true });
      }

      window.refreshV14ContinentMenu = function () {
        const conts = window.WORLD_CONTINENTS || [];
        const st = window.__RAIL_API ? window.__RAIL_API.getState() : null;
        const unlocked = (st && st.unlockedContinents) ? st.unlockedContinents : ['east_asia'];
        const isSandbox = !!(st && st.mode === 'sandbox');
        const sig = `${isSandbox ? 1 : 0}|${unlocked.join(',')}|${conts.length}`;
        if (sel.dataset.v36Sig === sig) return;
        sel.dataset.v36Sig = sig;
        const prevVal = sel.value || '__global__';
        sel.innerHTML = `<option value="__global__">🌍 全球總覽（縮放自動展開次級站）</option>`;
        conts.forEach(c => {
          const isOpen = isSandbox || unlocked.includes(c.id);
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = isOpen
            ? `✅ ${c.short} ${c.name}`
            : `🔒 ${c.short} ${c.name}（$${c.unlockCost}M / Era ${c.unlockEra}）`;
          sel.appendChild(opt);
        });
        if ([...sel.options].some(o => o.value === prevVal)) sel.value = prevVal;
      };

      sel.addEventListener('change', () => {
        const val = sel.value;
        if (!window.__RAIL_API) return;
        if (val === '__global__') {
          window.__RAIL_API.focusGlobal();
          return;
        }
        const st = window.__RAIL_API.getState();
        const isSandbox = st && st.mode === 'sandbox';
        const unlocked = (st && st.unlockedContinents) ? st.unlockedContinents : [];
        if (isSandbox || unlocked.includes(val)) {
          window.__RAIL_API.focusContinent(val);
        } else {
          window.__RAIL_API.unlockContinent(val, false);
          window.refreshV14ContinentMenu();
        }
      });

      window.refreshV14ContinentMenu();
      setInterval(() => { if (window.refreshV14ContinentMenu) window.refreshV14ContinentMenu(); }, 2000);
    }

    // 2. Compact Theme Dropdown in header (replaces 4 separate buttons)
    const header = document.querySelector('header');
    if (header && !document.getElementById('v14-theme-select')) {
      const tSel = document.createElement('select');
      tSel.id = 'v14-theme-select';
      tSel.className = 'v14-select hidden xl:inline-block shrink-0';
      tSel.title = '切換地圖與介面主題';
      THEMES.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = `${t.icon} ${t.label}`;
        tSel.appendChild(opt);
      });
      tSel.value = saved;
      tSel.addEventListener('change', () => applyTheme(tSel.value));
      ['btn-assets-modal', 'btn-open-assets-2'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      const saveHdrBtn = document.createElement('button');
      saveHdrBtn.type = 'button';
      saveHdrBtn.id = 'v15-header-save-btn';
      saveHdrBtn.className = 'v14-mini-action shrink-0';
      saveHdrBtn.textContent = '💾 存檔';
      saveHdrBtn.title = '開啟多槽存檔、自動存檔與匯出管理';
      saveHdrBtn.addEventListener('click', () => { if (window.openV15SaveModal) window.openV15SaveModal(); });
      const portalHdrBtn = document.createElement('button');
      portalHdrBtn.type = 'button';
      portalHdrBtn.id = 'v16-hdr-portal-btn';
      portalHdrBtn.className = 'v16-portal-hdr-btn shrink-0';
      portalHdrBtn.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:999px;font-size:11.5px;font-weight:700;background:linear-gradient(135deg,#0f294d,#1d4ed8);color:#fff;border:1px solid rgba(147,197,253,0.55);cursor:pointer;white-space:nowrap;';
      portalHdrBtn.innerHTML = '<img id="v16-hdr-logo-img" src="assets/operator/logo_imperial_wing.webp" alt="Logo" style="width:22px;height:22px;border-radius:50%;object-fit:cover;border:1px solid rgba(251,191,36,0.85);"><span>🌐 鐵道官網</span>';
      portalHdrBtn.title = '開啟官方鐵道公司訂票、車站發車看板、實時列車雷達與公司徽章';
      portalHdrBtn.addEventListener('click', () => {
        if (window.openV16RailPortal) window.openV16RailPortal('booking');
        else setTimeout(() => { if (window.openV16RailPortal) window.openV16RailPortal('booking'); }, 250);
      });
      const rc = header.lastElementChild;
      if (rc) {
        rc.insertAdjacentElement('afterbegin', tSel);
        rc.insertAdjacentElement('afterbegin', saveHdrBtn);
        rc.insertAdjacentElement('afterbegin', portalHdrBtn);
      } else {
        header.appendChild(portalHdrBtn);
        header.appendChild(saveHdrBtn);
        header.appendChild(tSel);
      }
    }

    // 3. Compact Bottom Dock with Overflow "⋯ 更多 ▾" Dropdown + Minimize Button
    if (!document.getElementById('v8-bottom-dock')) {
      const dock = document.createElement('div');
      dock.id = 'v8-bottom-dock';
      [
        { tab: 'build', icon: '🛤️', label: '建路' },
        { tab: 'lines', icon: '🚄', label: '調度' },
        { tab: 'cab', icon: '🪟', label: '駕駛室' },
        { tab: 'buildings', icon: '🏛️', label: '地標' },
        { tab: 'ops', icon: '🧭', label: '圖鑑' }
      ].forEach((it, idx) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'v8-dock-btn v14-dock-item' + (idx === 0 ? ' active' : '');
        b.setAttribute('data-dock-tab', it.tab);
        b.innerHTML = `<span>${it.icon}</span><span>${it.label}</span>`;
        b.addEventListener('click', () => {
          document.body.classList.remove('v8-drawer-collapsed');
          const rt = document.querySelector(`.tab-btn[data-tab="${it.tab}"]`); if (rt) rt.click();
          syncDockActive(it.tab);
        });
        dock.appendChild(b);
      });

      const sep = document.createElement('div'); sep.className = 'v8-dock-sep v14-dock-item'; dock.appendChild(sep);

      const moreWrap = document.createElement('div');
      moreWrap.className = 'v14-more-wrap v14-dock-item';
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button'; moreBtn.className = 'v8-dock-btn';
      moreBtn.innerHTML = '<span>⋯</span><span>更多 ▾</span>';
      const moreMenu = document.createElement('div');
      moreMenu.id = 'v14-dock-more-menu';
      moreMenu.className = 'v14-more-menu';
      moreMenu.innerHTML = `
        <button type="button" class="v14-more-item" data-act="portal">🌐 官方鐵道訂票與列車雷達</button>
        <button type="button" class="v14-more-item" data-act="saves">💾 存檔／讀檔／匯出管理</button>
        <button type="button" class="v14-more-item" data-act="districts">🗺️ 車站街區圖 (8大城市)</button>
        <button type="button" class="v14-more-item" data-act="guide">❓ 操作速查與拆除教學</button>
        <button type="button" class="v14-more-item" data-act="theme">🎨 切換主題風格</button>
        <button type="button" class="v14-more-item" data-act="toggle-drawer">👁️ 收起／展開右側面板</button>
        <button type="button" class="v14-more-item" data-act="min-all">📦 全部浮動盒最小化</button>
      `;
      moreBtn.addEventListener('click', e => { e.stopPropagation(); moreMenu.classList.toggle('open'); });
      document.addEventListener('click', () => moreMenu.classList.remove('open'));
      moreMenu.addEventListener('click', e => {
        const item = e.target.closest('[data-act]');
        if (!item) return;
        moreMenu.classList.remove('open');
        const act = item.getAttribute('data-act');
        if (act === 'portal') { if (window.openV16RailPortal) window.openV16RailPortal('booking'); }
        else if (act === 'saves') { if (window.openV15SaveModal) window.openV15SaveModal(); }
        else if (act === 'districts') document.getElementById('v12-district-modal').classList.add('open');
        else if (act === 'guide') document.getElementById('v12-guide-modal').classList.add('open');
        else if (act === 'theme') {
          const cur = document.documentElement.getAttribute('data-v8-theme') || 'daylight';
          const next = THEMES[(THEMES.findIndex(t => t.id === cur) + 1) % THEMES.length];
          applyTheme(next.id);
          const tSel = document.getElementById('v14-theme-select'); if (tSel) tSel.value = next.id;
        } else if (act === 'toggle-drawer') {
          document.body.classList.toggle('v8-drawer-collapsed');
        } else if (act === 'min-all') {
          document.body.classList.add('v8-drawer-collapsed');
          const pip = document.getElementById('v8-cab-pip'); if (pip) pip.classList.add('v8-pip-mini');
          ['map-prompt-bar', 'incident-card', 'surge-card', 'v14-cam-box'].forEach(id => {
            const el = document.getElementById(id); if (el) el.classList.add('v14-box-minimized');
          });
        }
      });
      moreWrap.appendChild(moreBtn);
      moreWrap.appendChild(moreMenu);
      dock.appendChild(moreWrap);

      const dockMin = document.createElement('button');
      dockMin.type = 'button'; dockMin.className = 'v14-min-btn';
      dockMin.title = '最小化／展開底部工具列';
      dockMin.textContent = '−';
      dockMin.addEventListener('click', () => {
        const mini = dock.classList.toggle('v14-box-minimized');
        dockMin.textContent = mini ? '🎛️ 選單' : '−';
      });
      dock.appendChild(dockMin);

      document.body.appendChild(dock);
      document.querySelectorAll('.tab-btn').forEach(tb => tb.addEventListener('click', () => syncDockActive(tb.getAttribute('data-tab'))));
    }

    function syncDockActive(t) {
      document.querySelectorAll('.v8-dock-btn[data-dock-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-dock-tab') === t));
    }

    // 4. Universal Minimize Buttons on ALL Floating Boxes!
    const aside = document.querySelector('aside');
    if (aside && !document.getElementById('v14-aside-min-bar')) {
      const minBar = document.createElement('div');
      minBar.id = 'v14-aside-min-bar';
      minBar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:4px 10px;border-bottom:1px solid var(--v8-border);font-size:11px;font-weight:700;';
      minBar.innerHTML = '<span>📋 調度控制面板</span><button type="button" id="v14-aside-min-btn" class="v14-min-btn" title="最小化側邊欄">− 最小化</button>';
      aside.insertBefore(minBar, aside.firstChild);
      document.getElementById('v14-aside-min-btn').addEventListener('click', () => document.body.classList.add('v8-drawer-collapsed'));

      const restorePill = document.createElement('button');
      restorePill.type = 'button';
      restorePill.id = 'v14-aside-restore';
      restorePill.innerHTML = '<span>📋</span><span>展開調度面板</span>';
      restorePill.addEventListener('click', () => document.body.classList.remove('v8-drawer-collapsed'));
      document.body.appendChild(restorePill);
    }

    const promptBar = document.getElementById('map-prompt-bar');
    if (promptBar && !promptBar.querySelector('.v14-min-btn')) {
      promptBar.style.pointerEvents = 'auto';
      const mb = document.createElement('button');
      mb.type = 'button'; mb.className = 'v14-min-btn'; mb.textContent = '−'; mb.title = '最小化提示條';
      mb.addEventListener('click', () => {
        const mini = promptBar.classList.toggle('v14-box-minimized');
        mb.textContent = mini ? '＋' : '−';
      });
      promptBar.appendChild(mb);
    }

    function addCardMinimizer(cardId) {
      const card = document.getElementById(cardId);
      if (!card || card.querySelector('.v14-min-btn')) return;
      const children = [...card.children];
      if (children.length < 2) return;
      const head = children[0];
      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'v14-min-body space-y-1.5';
      children.slice(1).forEach(ch => bodyWrap.appendChild(ch));
      card.appendChild(bodyWrap);
      const mb = document.createElement('button');
      mb.type = 'button'; mb.className = 'v14-min-btn'; mb.textContent = '−'; mb.title = '最小化卡片';
      mb.addEventListener('click', () => {
        const mini = card.classList.toggle('v14-box-minimized');
        mb.textContent = mini ? '＋' : '−';
      });
      head.appendChild(mb);
    }
    addCardMinimizer('incident-card');
    addCardMinimizer('surge-card');

    const zoomInBtn = document.getElementById('btn-zoom-in');
    const camBox = zoomInBtn ? zoomInBtn.closest('.bottom-3') : null;
    if (camBox && !camBox.querySelector('.v14-min-btn')) {
      camBox.id = 'v14-cam-box';
      const row1 = camBox.children[0];
      const row2 = camBox.children[1];
      if (row2) row2.classList.add('v14-min-body');
      if (row1) {
        const mb = document.createElement('button');
        mb.type = 'button'; mb.className = 'v14-min-btn'; mb.textContent = '−'; mb.title = '收合圖例';
        mb.addEventListener('click', () => {
          const mini = camBox.classList.toggle('v14-box-minimized');
          mb.textContent = mini ? '＋' : '−';
        });
        row1.appendChild(mb);
      }
    }

    // 5. Cab Ride PiP with Minimize Button
    if (!document.getElementById('v8-cab-pip')) {
      const pip = document.createElement('div');
      pip.id = 'v8-cab-pip';
      pip.innerHTML = `
        <div class="v8-pip-head">
          <span class="truncate">🪟 即時駕駛室 PiP</span>
          <div style="display:flex;gap:4px;">
            <button type="button" id="v8-pip-expand" class="v14-min-btn" title="放大至駕駛室">⤢</button>
            <button type="button" id="v8-pip-toggle" class="v14-min-btn" title="最小化">−</button>
          </div>
        </div>
        <div class="v8-pip-body" id="v8-pip-body">
          <canvas id="v8-pip-canvas" width="256" height="144"></canvas>
          <div class="v8-pip-hud">
            <span id="v8-pip-train">追蹤中</span>
            <span id="v8-pip-speed" style="color:#38bdf8;font-weight:700;">-- km/h</span>
          </div>
        </div>`;
      document.body.appendChild(pip);
      const openFullCab = () => {
        document.body.classList.remove('v8-drawer-collapsed');
        const ct = document.querySelector('.tab-btn[data-tab="cab"]'); if (ct) ct.click();
      };
      document.getElementById('v8-pip-expand').addEventListener('click', openFullCab);
      document.getElementById('v8-pip-body').addEventListener('click', openFullCab);
      document.getElementById('v8-pip-toggle').addEventListener('click', e => {
        pip.classList.toggle('v8-pip-mini');
        e.target.textContent = pip.classList.contains('v8-pip-mini') ? '＋' : '−';
      });

      const pipCanvas = document.getElementById('v8-pip-canvas');
      const pipCtx = pipCanvas.getContext('2d');
      pip.classList.add('v8-pip-mini');
      const pipTg = document.getElementById('v8-pip-toggle');
      if (pipTg) pipTg.textContent = '＋';
      setInterval(() => {
        if (pip.classList.contains('v8-pip-mini')) return;
        const src = document.getElementById('cab-window-canvas');
        if (src && src.width > 0) {
          try { pipCtx.drawImage(src, 0, 0, pipCanvas.width, pipCanvas.height); } catch (err) {}
        }
        const spdEl = document.getElementById('cab-speed-readout');
        const trEl = document.getElementById('sel-cab-train');
        if (spdEl) document.getElementById('v8-pip-speed').textContent = spdEl.textContent;
        if (trEl && trEl.selectedOptions[0]) {
          document.getElementById('v8-pip-train').textContent = trEl.selectedOptions[0].textContent.slice(0, 12);
        }
      }, 400);
    }
  });
})();

/* V16_1_SAVE_MANAGER_AND_PORTAL_AUTOLOADER */
(function initV16SaveManager() {
  const LIVE_KEY = 'eurasian_rail_v6_save';
  const BRAND_KEY = 'v16_rail_operator_brand';
  const SLOTS = [
    { id: 'auto', key: 'eurasian_rail_v15_slot_auto', label: '🔄 自動存檔（每 60 秒更新）', isAuto: true },
    { id: '1',    key: 'eurasian_rail_v15_slot_1',    label: '💾 手動存檔槽 1', isAuto: false },
    { id: '2',    key: 'eurasian_rail_v15_slot_2',    label: '💾 手動存檔槽 2', isAuto: false },
    { id: '3',    key: 'eurasian_rail_v15_slot_3',    label: '💾 手動存檔槽 3', isAuto: false }
  ];

  function extractSummary(rawPayload) {
    try {
      const parsed = JSON.parse(rawPayload);
      const st = parsed && parsed.mapStates ? parsed.mapStates[parsed.currentMapId || 'world'] : null;
      if (!st) return { text: '已儲存進度' };
      const yr = st.year || 2026;
      const mo = String(st.month || 1).padStart(2, '0');
      const cash = Math.round(st.cash || 0).toLocaleString();
      const tracks = (st.tracks || []).length;
      const lines = (st.lines || []).length;
      const trains = (st.trains || []).length;
      return {
        text: `${yr}-${mo} · 資金 $${cash}M · ${tracks} 段軌道 · ${lines} 條路線 · ${trains} 組列車`
      };
    } catch (_) {
      return { text: '已儲存進度' };
    }
  }

  function captureLivePayload() {
    const nativeSaveBtn = document.getElementById('btn-save-game');
    if (nativeSaveBtn) nativeSaveBtn.click();
    return localStorage.getItem(LIVE_KEY);
  }

  function saveToSlot(slotKey, silent) {
    try {
      const payload = captureLivePayload();
      if (!payload) {
        if (!silent) alert('無法讀取目前遊戲進度，請先進入遊戲地圖再存檔。');
        return false;
      }
      const brandRaw = localStorage.getItem(BRAND_KEY) || '';
      const summary = extractSummary(payload);
      const record = {
        savedAt: new Date().toLocaleString('zh-HK', { hour12: false }),
        summary: summary.text,
        brandRaw,
        payload
      };
      localStorage.setItem(slotKey, JSON.stringify(record));
      if (!silent) renderSaveModalBody();
      return true;
    } catch (err) {
      if (!silent) alert('存檔失敗（可能是瀏覽器本地儲存空間已滿或無痕模式限制）：' + err.message);
      return false;
    }
  }

  function loadPayloadIntoGame(payload, brandRaw) {
    try {
      if (!payload) { alert('此存檔槽為空。'); return false; }
      localStorage.setItem(LIVE_KEY, payload);
      if (brandRaw) localStorage.setItem(BRAND_KEY, brandRaw);
      const splash = document.getElementById('splash-screen');
      if (splash) splash.style.display = 'none';
      const nativeLoadBtn = document.getElementById('btn-load-game');
      if (nativeLoadBtn) {
        nativeLoadBtn.click();
      } else {
        alert('找不到原生讀檔接口，請重新整理頁面。');
        return false;
      }
      closeSaveModal();
      return true;
    } catch (err) {
      alert('讀檔失敗：' + err.message);
      return false;
    }
  }

  function loadFromSlot(slotKey) {
    try {
      const raw = localStorage.getItem(slotKey);
      if (!raw) { alert('此存檔槽尚未有紀錄。'); return; }
      const rec = JSON.parse(raw);
      loadPayloadIntoGame(rec.payload || raw, rec.brandRaw || '');
    } catch (err) {
      alert('讀檔解析失敗：' + err.message);
    }
  }

  function deleteSlot(slotKey) {
    if (!confirm('確定刪除此存檔槽的紀錄？')) return;
    localStorage.removeItem(slotKey);
    renderSaveModalBody();
  }

  function exportJson() {
    const payload = captureLivePayload();
    if (!payload) { alert('目前沒有可匯出的遊戲進度。'); return; }
    const bundle = {
      app: 'future-rail-empire',
      version: 'v16.1',
      exportedAt: new Date().toISOString(),
      brandRaw: localStorage.getItem(BRAND_KEY) || '',
      payload
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    a.href = url;
    a.download = `eurasia_rail_save_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importJsonFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result || ''));
        if (obj && obj.payload) {
          loadPayloadIntoGame(obj.payload, obj.brandRaw || '');
        } else if (obj && obj.mapStates && obj.currentMapId) {
          loadPayloadIntoGame(JSON.stringify(obj), '');
        } else {
          alert('檔案格式不符：請選擇由此遊戲匯出的 .json 存檔檔。');
        }
      } catch (err) {
        alert('匯入失敗：JSON 解析錯誤。');
      }
    };
    reader.readAsText(file);
  }

  function ensureSaveModal() {
    let m = document.getElementById('v15-save-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v15-save-modal';
    m.style.cssText = 'position:fixed;inset:0;z-index:9600;background:rgba(15,23,42,0.65);backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="width:min(680px,95vw);max-height:86vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:14px;box-shadow:0 24px 60px rgba(2,6,23,0.45);border:1px solid #cbd5e1;font-family:Inter,'Noto Sans TC',sans-serif;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:linear-gradient(120deg,#0f294d,#1d4ed8);color:#fff;border-radius:13px 13px 0 0;">
          <div>
            <div style="font-size:16px;font-weight:800;">💾 存檔、讀檔與匯出管理中心</div>
            <div style="font-size:11.5px;color:#bfdbfe;margin-top:2px;">支援 3 個手動槽 ＋ 60 秒自動存檔 ＋ JSON 備份檔案匯出／還原</div>
          </div>
          <button id="v15-save-close" type="button" style="background:rgba(255,255,255,0.18);color:#fff;border:none;border-radius:8px;padding:5px 12px;font-size:12px;font-weight:700;cursor:pointer;">✕ 關閉</button>
        </div>
        <div id="v15-save-modal-body" style="padding:16px 18px;display:flex;flex-direction:column;gap:12px;"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) closeSaveModal(); });
    m.querySelector('#v15-save-close').addEventListener('click', closeSaveModal);
    return m;
  }

  function renderSaveModalBody() {
    const m = ensureSaveModal();
    const body = m.querySelector('#v15-save-modal-body');
    const liveRaw = localStorage.getItem(LIVE_KEY);
    const liveSum = liveRaw ? extractSummary(liveRaw).text : '尚無快速存檔';

    const slotsHtml = SLOTS.map(s => {
      let rec = null;
      try { rec = JSON.parse(localStorage.getItem(s.key) || 'null'); } catch (_) {}
      return `
        <div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;background:${s.isAuto ? '#f0fdf4' : '#f8fafc'};display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="min-width:220px;flex:1;">
            <div style="font-size:13.5px;font-weight:800;color:#0f172a;">${s.label}</div>
            <div style="font-size:11.5px;color:#475569;margin-top:3px;">
              ${rec ? `🕒 ${rec.savedAt}<br>${rec.summary}` : '<span style="color:#94a3b8;">（空存檔槽）</span>'}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${!s.isAuto ? `<button type="button" data-v15-save="${s.key}" style="background:#059669;color:#fff;border:none;border-radius:7px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;">💾 存入此槽</button>` : ''}
            <button type="button" data-v15-load="${s.key}" ${rec ? '' : 'disabled'} style="background:${rec ? '#2563eb' : '#cbd5e1'};color:#fff;border:none;border-radius:7px;padding:6px 11px;font-size:12px;font-weight:700;cursor:${rec ? 'pointer' : 'not-allowed'};">📂 讀取</button>
            ${rec ? `<button type="button" data-v15-del="${s.key}" style="background:#fff1f2;color:#be123c;border:1px solid #fecdd3;border-radius:7px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer;">🗑️</button>` : ''}
          </div>
        </div>`;
    }).join('');

    body.innerHTML = `
      <div style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:10px;padding:11px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div>
          <div style="font-size:13px;font-weight:800;color:#1e3a8a;">⚡ 快速存檔（瀏覽器主檔）</div>
          <div style="font-size:11.5px;color:#334155;margin-top:2px;">${liveSum}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" id="v15-quick-save" style="background:#0f294d;color:#fff;border:none;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;">💾 立即快速存檔</button>
          <button type="button" id="v15-quick-load" ${liveRaw ? '' : 'disabled'} style="background:${liveRaw ? '#0284c7' : '#cbd5e1'};color:#fff;border:none;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:700;cursor:${liveRaw ? 'pointer' : 'not-allowed'};">📂 快速讀檔</button>
        </div>
      </div>
      ${slotsHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid #e2e8f0;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="v15-export-json" style="background:#334155;color:#fff;border:none;border-radius:7px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">⬇️ 匯出 .json 備份檔</button>
          <label style="background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:7px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">
            ⬆️ 匯入 .json 存檔
            <input type="file" id="v15-import-json" accept=".json,application/json" style="display:none;">
          </label>
        </div>
        <button type="button" id="v15-reset-btn" style="background:#fff1f2;color:#be123c;border:1px solid #fda4af;border-radius:7px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">♻️ 重置本局進度</button>
      </div>`;

    body.querySelector('#v15-quick-save')?.addEventListener('click', () => {
      if (captureLivePayload()) renderSaveModalBody();
    });
    body.querySelector('#v15-quick-load')?.addEventListener('click', () => {
      loadPayloadIntoGame(localStorage.getItem(LIVE_KEY), localStorage.getItem(BRAND_KEY) || '');
    });
    body.querySelectorAll('[data-v15-save]').forEach(b => {
      b.addEventListener('click', () => saveToSlot(b.getAttribute('data-v15-save'), false));
    });
    body.querySelectorAll('[data-v15-load]').forEach(b => {
      b.addEventListener('click', () => loadFromSlot(b.getAttribute('data-v15-load')));
    });
    body.querySelectorAll('[data-v15-del]').forEach(b => {
      b.addEventListener('click', () => deleteSlot(b.getAttribute('data-v15-del')));
    });
    body.querySelector('#v15-export-json')?.addEventListener('click', exportJson);
    body.querySelector('#v15-import-json')?.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importJsonFile(f);
    });
    body.querySelector('#v15-reset-btn')?.addEventListener('click', () => {
      if (!confirm('確定重置目前遊戲進度？（已存入其他槽位的存檔不受影響）')) return;
      document.getElementById('btn-reset-game')?.click();
      closeSaveModal();
    });
  }

  function closeSaveModal() {
    const m = document.getElementById('v15-save-modal');
    if (m) m.style.display = 'none';
  }

  window.openV15SaveModal = function () {
    const m = ensureSaveModal();
    m.style.display = 'flex';
    renderSaveModalBody();
  };

  // Silent 60-second auto-save while playing
  setInterval(() => {
    const splash = document.getElementById('splash-screen');
    const inGame = !splash || splash.style.display === 'none' || splash.classList.contains('hidden');
    if (inGame && document.getElementById('btn-save-game')) {
      saveToSlot('eurasian_rail_v15_slot_auto', true);
    }
  }, 60000);
})();

/* === V41_CORE_ARCHITECTURE_AUTOLOADER === */
(function () {
  if (window.__V41_AUTOLOADED) return;
  window.__V41_AUTOLOADED = true;
  if (!document.getElementById('v41-core-css')) {
    const lk = document.createElement('link');
    lk.id = 'v41-core-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v41_core_architecture.css?v=410';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v41-core-js')) {
    const sc = document.createElement('script');
    sc.id = 'v41-core-js';
    sc.src = 'assets/v41_core_architecture.js?v=460';
    document.head.appendChild(sc);
  }
})();

/* V16_RAIL_PORTAL_AUTOLOADER */
(function loadV16PortalAssets() {
  if (!document.getElementById('v16-rail-portal-css')) {
    const lk = document.createElement('link');
    lk.id = 'v16-rail-portal-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v16_rail_portal.css?v=16.1';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v16-rail-portal-js')) {
    const sc = document.createElement('script');
    sc.id = 'v16-rail-portal-js';
    sc.src = 'assets/v16_rail_portal.js?v=20.1';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V17_EMPIRE_EXPANSION_AUTOLOADER */
(function loadV17ExpansionAssets() {
  if (!document.getElementById('v17-empire-exp-css')) {
    const lk = document.createElement('link');
    lk.id = 'v17-empire-exp-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v17_empire_exp.css?v=17';
    document.head.appendChild(lk);
  }
  const injectJs = (id, src) => {
    if (document.getElementById(id)) return;
    const sc = document.createElement('script');
    sc.id = id;
    sc.src = src;
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  };
  injectJs('v17-encyclopedia-js', 'assets/v17_encyclopedia_data.js?v=19');
  injectJs('v17-empire-exp-js', 'assets/v17_empire_exp.js?v=27');
})();

/* V18_STATION_ARCHITECT_AUTOLOADER */
(function loadV18StationArchitectAssets() {
  if (!document.getElementById('v18-station-architect-css')) {
    const lk = document.createElement('link');
    lk.id = 'v18-station-architect-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v18_station_architect.css?v=18';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v18-station-architect-js')) {
    const sc = document.createElement('script');
    sc.id = 'v18-station-architect-js';
    sc.src = 'assets/v18_station_architect.js?v=27';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V19_ZOOM_RADIO_ECONOMY_AUTOLOADER */
(function loadV19Assets() {
  if (!document.getElementById('v19-zoom-radio-css')) {
    const lk = document.createElement('link');
    lk.id = 'v19-zoom-radio-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v19_zoom_radio_economy.css?v=19';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v19-zoom-radio-js')) {
    const sc = document.createElement('script');
    sc.id = 'v19-zoom-radio-js';
    sc.src = 'assets/v19_zoom_radio_economy.js?v=20.2';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V20_FUTURISTIC_HSR_UI_AUTOLOADER */
(function loadV20FuturisticUI() {
  if (!document.getElementById('v20-futuristic-ui-css')) {
    const lk = document.createElement('link');
    lk.id = 'v20-futuristic-ui-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v20_futuristic_hsr_ui.css?v=20';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v20-futuristic-ui-js')) {
    const sc = document.createElement('script');
    sc.id = 'v20-futuristic-ui-js';
    sc.src = 'assets/v20_futuristic_hsr_ui.js?v=20.1';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V21_HSR_OFFICIAL_PORTAL_HOME_AUTOLOADER */
(function loadV21PortalHome() {
  if (!document.getElementById('v21-hsr-portal-css')) {
    const lk = document.createElement('link');
    lk.id = 'v21-hsr-portal-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v21_hsr_portal_home.css?v=21.1';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v21-hsr-portal-js')) {
    const sc = document.createElement('script');
    sc.id = 'v21-hsr-portal-js';
    sc.src = 'assets/v21_hsr_portal_home.js?v=21.1';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V22_HYPERLOOP_CABIN_AUTOLOADER */
(function loadV22HyperloopCabin() {
  if (!document.getElementById('v22-hyperloop-cabin-css')) {
    const lk = document.createElement('link');
    lk.id = 'v22-hyperloop-cabin-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v22_hyperloop_cabin_art.css?v=22';
    document.head.appendChild(lk);
  }
  /* V41.0 deferred post-first-paint idle load */
  if (!/(?:[?&])safe=1(?:&|$)/.test(window.location.search || '') && !document.getElementById('v22-hyperloop-cabin-js')) {
    const _v41Load = () => {
      if (document.getElementById('v22-hyperloop-cabin-js')) return;
      const sc = document.createElement('script');
      sc.id = 'v22-hyperloop-cabin-js';
      sc.async = true;
      sc.src = 'assets/v22_hyperloop_cabin_art.js?v=27';
      (document.body || document.head).appendChild(sc);
    };
    if (typeof window.requestIdleCallback === 'function') setTimeout(() => window.requestIdleCallback(_v41Load, { timeout: 2600 }), 1100);
    else setTimeout(_v41Load, 1400);
  }
})();

/* V23_TRACKS_RD_AIRBATTLE_AUTOLOADER */
(function loadV23TracksRdAirBattle() {
  if (!document.getElementById('v23-tracks-rd-css')) {
    const lk = document.createElement('link');
    lk.id = 'v23-tracks-rd-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v23_tracks_rd_airbattle.css?v=23';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v23-tracks-rd-js')) {
    const sc = document.createElement('script');
    sc.id = 'v23-tracks-rd-js';
    sc.src = 'assets/v23_tracks_rd_airbattle.js?v=27';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V24_MAGAZINE_SOCIAL_FOOD_AUTOLOADER */
(function loadV24MagazineSocialFood() {
  if (!document.getElementById('v24-magazine-social-food-css')) {
    const lk = document.createElement('link');
    lk.id = 'v24-magazine-social-food-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v24_magazine_social_food.css?v=24.2';
    document.head.appendChild(lk);
  }
  /* V41.0 deferred post-first-paint idle load */
  if (!/(?:[?&])safe=1(?:&|$)/.test(window.location.search || '') && !document.getElementById('v24-magazine-social-food-js')) {
    const _v41Load = () => {
      if (document.getElementById('v24-magazine-social-food-js')) return;
      const sc = document.createElement('script');
      sc.id = 'v24-magazine-social-food-js';
      sc.async = true;
      sc.src = 'assets/v24_magazine_social_food.js?v=27';
      (document.body || document.head).appendChild(sc);
    };
    if (typeof window.requestIdleCallback === 'function') setTimeout(() => window.requestIdleCallback(_v41Load, { timeout: 2600 }), 1100);
    else setTimeout(_v41Load, 1400);
  }
})();

/* V25_PERF_HEADER_AUTOLOADER */
(function loadV25PerfAndHeader() {
  if (!document.getElementById('v25-perf-header-css')) {
    const lk = document.createElement('link');
    lk.id = 'v25-perf-header-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v25_perf_and_header_fix.css?v=27';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v25-perf-header-js')) {
    const sc = document.createElement('script');
    sc.id = 'v25-perf-header-js';
    sc.src = 'assets/v25_perf_and_header_fix.js?v=361';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* V26_ARCH_CABINS_AUTOLOADER */
(function loadV26ArchCabins() {
  if (!document.getElementById('v26-arch-cabins-css')) {
    const lk = document.createElement('link');
    lk.id = 'v26-arch-cabins-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v26_architecture_cabins.css?v=26';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v26-arch-cabins-js')) {
    const sc = document.createElement('script');
    sc.id = 'v26-arch-cabins-js';
    sc.src = 'assets/v26_architecture_cabins.js?v=26';
    document.body ? document.body.appendChild(sc) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(sc));
  }
})();

/* === V28_UNIFIED_ENCYCLOPEDIA_AUTOLOADER === */
(function () {
  if (window.__V28_AUTOLOADED) return;
  window.__V28_AUTOLOADED = true;
  if (!document.getElementById('v28-unified-css')) {
    const lk = document.createElement('link');
    lk.id = 'v28-unified-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v28_unified_encyclopedia.css?v=28';
    document.head.appendChild(lk);
  }
  /* V41.0 deferred post-first-paint idle load */
  if (!/(?:[?&])safe=1(?:&|$)/.test(window.location.search || '') && !document.getElementById('v28-unified-js')) {
    const _v41Load = () => {
      if (document.getElementById('v28-unified-js')) return;
      const sc = document.createElement('script');
      sc.id = 'v28-unified-js';
      sc.async = true;
      sc.src = 'assets/v28_unified_encyclopedia.js?v=28';
      (document.body || document.head).appendChild(sc);
    };
    if (typeof window.requestIdleCallback === 'function') setTimeout(() => window.requestIdleCallback(_v41Load, { timeout: 2600 }), 1100);
    else setTimeout(_v41Load, 1400);
  }
})();

/* === V29_SMOOTH_ENGINE_AUTOLOADER === */
(function () {
  if (window.__V29_AUTOLOADED) return;
  window.__V29_AUTOLOADED = true;
  if (!document.getElementById('v29-smooth-engine-js')) {
    const sc = document.createElement('script');
    sc.id = 'v29-smooth-engine-js';
    sc.src = 'assets/v29_smooth_canvas_engine.js?v=361';
    document.head.appendChild(sc);
  }
})();

/* === V30_IMMERSION_AUTOLOADER === */
(function () {
  if (window.__V30_AUTOLOADED) return;
  window.__V30_AUTOLOADED = true;
  if (!document.getElementById('v30-immersion-css')) {
    const lk = document.createElement('link');
    lk.id = 'v30-immersion-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v30_immersion_gimmicks.css?v=30';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v30-immersion-js')) {
    const sc = document.createElement('script');
    sc.id = 'v30-immersion-js';
    sc.src = 'assets/v30_immersion_gimmicks.js?v=30';
    document.body.appendChild(sc);
  }
})();

/* === V31_REPLAYABILITY_AUTOLOADER === */
(function () {
  if (window.__V31_AUTOLOADED) return;
  window.__V31_AUTOLOADED = true;
  if (!document.getElementById('v31-ops-css')) {
    const lk = document.createElement('link');
    lk.id = 'v31-ops-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v31_replayability_ops.css?v=31';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v31-ops-js')) {
    const sc = document.createElement('script');
    sc.id = 'v31-ops-js';
    sc.src = 'assets/v31_replayability_ops.js?v=31';
    document.body.appendChild(sc);
  }
})();

/* === V32_ULTRA_VIEWPORT_PERF_AUTOLOADER === */
(function () {
  if (window.__V32_AUTOLOADED) return;
  window.__V32_AUTOLOADED = true;
  // Synchronous fetch downgrader: swap heavy 110,000-vertex countries-50m.json -> lightweight 13,000-vertex countries-110m.json (-88% vertices!)
  try {
    const ultraOn = localStorage.getItem('orbit_v32_ultra_mode') !== '0';
    if (ultraOn && typeof window.fetch === 'function' && !window.__V32_FETCH_WRAPPED) {
      window.__V32_FETCH_WRAPPED = true;
      const origFetch = window.fetch.bind(window);
      window.fetch = function (input, init) {
        if (typeof input === 'string' && input.includes('countries-50m.json')) {
          window.__V32_FETCH_DOWNGRADED = true;
          return origFetch(input.replace('countries-50m.json', 'countries-110m.json'), init);
        }
        return origFetch(input, init);
      };
    }
  } catch (e) {}
  if (!document.getElementById('v32-ultra-perf-js')) {
    const sc = document.createElement('script');
    sc.id = 'v32-ultra-perf-js';
    sc.src = 'assets/v32_ultra_viewport_perf.js?v=361';
    document.body.appendChild(sc);
  }
})();

/* === V33_HISTORY_BOOK_AUTOLOADER === */
(function () {
  if (window.__V33_AUTOLOADED) return;
  window.__V33_AUTOLOADED = true;
  if (!document.getElementById('v33-history-css')) {
    const lk = document.createElement('link');
    lk.id = 'v33-history-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v33_world_history_timeline.css?v=33';
    document.head.appendChild(lk);
  }
  /* V41.0 deferred post-first-paint idle load */
  if (!/(?:[?&])safe=1(?:&|$)/.test(window.location.search || '') && !document.getElementById('v33-history-js')) {
    const _v41Load = () => {
      if (document.getElementById('v33-history-js')) return;
      const sc = document.createElement('script');
      sc.id = 'v33-history-js';
      sc.async = true;
      sc.src = 'assets/v33_world_history_timeline.js?v=33';
      (document.body || document.head).appendChild(sc);
    };
    if (typeof window.requestIdleCallback === 'function') setTimeout(() => window.requestIdleCallback(_v41Load, { timeout: 2600 }), 1100);
    else setTimeout(_v41Load, 1400);
  }
})();

/* === V34_TRANSIT_STUDIO_AUTOLOADER === */
(function () {
  if (window.__V34_AUTOLOADED) return;
  window.__V34_AUTOLOADED = true;
  if (!document.getElementById('v34-studio-css')) {
    const lk = document.createElement('link');
    lk.id = 'v34-studio-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v34_spatial_clean_and_transit_map.css?v=390';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v34-studio-js')) {
    const sc = document.createElement('script');
    sc.id = 'v34-studio-js';
    sc.src = 'assets/v34_spatial_clean_and_transit_map.js?v=420';
    document.body.appendChild(sc);
  }
})();

/* === V37_CORE_OPS_DEPTH_AUTOLOADER === */
(function () {
  if (window.__V37_AUTOLOADED) return;
  window.__V37_AUTOLOADED = true;
  if (!document.getElementById('v37-ops-css')) {
    const lk = document.createElement('link');
    lk.id = 'v37-ops-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v37_core_ops_depth.css?v=370';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v37-ops-js')) {
    const sc = document.createElement('script');
    sc.id = 'v37-ops-js';
    sc.src = 'assets/v37_core_ops_depth.js?v=370';
    document.head.appendChild(sc);
  }
})();

/* === V38_SCENARIOS_PASSPORT_AUTOLOADER === */
(function () {
  if (window.__V38_AUTOLOADED) return;
  window.__V38_AUTOLOADED = true;
  if (!document.getElementById('v38-scn-css')) {
    const lk = document.createElement('link');
    lk.id = 'v38-scn-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v38_scenarios_and_passport.css?v=380';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v38-scn-js')) {
    const sc = document.createElement('script');
    sc.id = 'v38-scn-js';
    sc.src = 'assets/v38_scenarios_and_passport.js?v=380';
    document.head.appendChild(sc);
  }
})();

/* === V39_ROUTE_BROCHURE_AUTOLOADER === */
(function () {
  if (window.__V39_AUTOLOADED) return;
  window.__V39_AUTOLOADED = true;
  if (!document.getElementById('v39-brochure-css')) {
    const lk = document.createElement('link');
    lk.id = 'v39-brochure-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v39_route_brochure.css?v=390';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v39-brochure-js')) {
    const sc = document.createElement('script');
    sc.id = 'v39-brochure-js';
    sc.src = 'assets/v39_route_brochure.js?v=420';
    document.head.appendChild(sc);
  }
})();

/* === V40_STATION_GUIDE_AUTOLOADER === */
(function () {
  if (window.__V40_AUTOLOADED) return;
  window.__V40_AUTOLOADED = true;
  if (!document.getElementById('v40-guide-css')) {
    const lk = document.createElement('link');
    lk.id = 'v40-guide-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v40_station_guide.css?v=400';
    document.head.appendChild(lk);
  }
  // V41.0: v40_station_guide_db.js (174.6 KB) is now lazy-loaded strictly on-demand!
  if (!document.getElementById('v40-guide-js')) {
    const sc = document.createElement('script');
    sc.id = 'v40-guide-js';
    sc.src = 'assets/v40_station_guide.js?v=420';
    document.head.appendChild(sc);
  }
})();

/* === V42_LIVE_MAP_EXPORT_AUTOLOADER === */
(function () {
  if (window.__V42_AUTOLOADED) return;
  window.__V42_AUTOLOADED = true;
  if (!document.getElementById('v42-live-css')) {
    const lk = document.createElement('link');
    lk.id = 'v42-live-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v42_live_map_and_export.css?v=420';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v42-live-js')) {
    const sc = document.createElement('script');
    sc.id = 'v42-live-js';
    sc.src = 'assets/v42_live_map_and_export.js?v=420';
    document.head.appendChild(sc);
  }
})();

/* === V43_OD_TRACKS_BONDS_AUTOLOADER === */
(function () {
  if (window.__V43_AUTOLOADED) return;
  window.__V43_AUTOLOADED = true;
  if (!document.getElementById('v43-econ-css')) {
    const lk = document.createElement('link');
    lk.id = 'v43-econ-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v43_od_tracks_bonds.css?v=430';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v43-econ-js')) {
    const sc = document.createElement('script');
    sc.id = 'v43-econ-js';
    sc.src = 'assets/v43_od_tracks_bonds.js?v=430';
    document.head.appendChild(sc);
  }
})();

/* === V44_RIVALS_DAILY_AUTOLOADER === */
(function () {
  if (window.__V44_AUTOLOADED) return;
  window.__V44_AUTOLOADED = true;
  if (!document.getElementById('v44-rivals-css')) {
    const lk = document.createElement('link');
    lk.id = 'v44-rivals-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v44_rivals_crisis_daily.css?v=440';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v44-rivals-js')) {
    const sc = document.createElement('script');
    sc.id = 'v44-rivals-js';
    sc.src = 'assets/v44_rivals_crisis_daily.js?v=440';
    document.head.appendChild(sc);
  }
})();

/* === V45_STUDIO_AUTOLOADER === */
(function () {
  if (window.__V45_AUTOLOADED) return;
  window.__V45_AUTOLOADED = true;
  if (!document.getElementById('v45-studio-css')) {
    const lk = document.createElement('link');
    lk.id = 'v45-studio-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v45_a11y_sound_workshop.css?v=450';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v45-studio-js')) {
    const sc = document.createElement('script');
    sc.id = 'v45-studio-js';
    sc.src = 'assets/v45_a11y_sound_workshop.js?v=450';
    document.head.appendChild(sc);
  }
})();

/* === V46_REROUTE_PLANNER_AUTOLOADER === */
(function () {
  if (window.__V46_AUTOLOADED) return;
  window.__V46_AUTOLOADED = true;
  if (!document.getElementById('v46-planner-css')) {
    const lk = document.createElement('link');
    lk.id = 'v46-planner-css';
    lk.rel = 'stylesheet';
    lk.href = 'assets/v46_reroute_and_smart_planner.css?v=460';
    document.head.appendChild(lk);
  }
  if (!document.getElementById('v46-planner-js')) {
    const sc = document.createElement('script');
    sc.id = 'v46-planner-js';
    sc.src = 'assets/v46_reroute_and_smart_planner.js?v=460';
    document.head.appendChild(sc);
  }
})();
