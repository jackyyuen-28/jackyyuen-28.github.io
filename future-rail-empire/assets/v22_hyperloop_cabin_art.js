/* ==========================================================================
   V22 Futuristic Maglev/Hyperloop Fleet, Real-Time Cabin Window Cinema & Art
   assets/v22_hyperloop_cabin_art.js
   ========================================================================== */
(function () {
  'use strict';

  const V22_MAGLEV_FLEET = [
    {
      id: 'tr09_maglev',
      name: 'Transrapid TR-09 常導磁浮 ⚡',
      maxSpeed: 450,
      cost: 520,
      upkeep: 21.0,
      era: 1,
      accel: 2.1,
      maglev: true,
      multiSys: true,
      powerMW: 22.0,
      color: '#38bdf8',
      img: 'assets/v22/trains/tr09_maglev.webp',
      tag: '現代常導磁浮 · 450 km/h',
      desc: '經典常導電磁懸浮技術，靜音貼地飛行，適合大都會機場快線與近郊城際走廊。'
    },
    {
      id: 'euro_maglev_x',
      name: 'EuroMaglev X 洲際超導磁浮 ⚡',
      maxSpeed: 800,
      cost: 820,
      upkeep: 36.0,
      era: 2,
      accel: 3.1,
      maglev: true,
      multiSys: true,
      powerMW: 42.0,
      color: '#a855f7',
      img: 'assets/v22/trains/euro_maglev_x.webp',
      tag: '次代超導磁浮 · 800 km/h',
      desc: '液氮高溫超導磁浮旗艦，配備流體氣動外殼與低噪音懸浮架，直通亞歐干線。'
    },
    {
      id: 'tflight_1000',
      name: 'T-Flight 1000 低真空管道磁浮 🚀',
      maxSpeed: 1000,
      cost: 1080,
      upkeep: 48.0,
      era: 2,
      accel: 3.8,
      maglev: true,
      multiSys: true,
      powerMW: 56.0,
      color: '#f472b6',
      img: 'assets/v22/trains/tflight_1000.webp',
      tag: '高速飛車 · 1,000 km/h',
      desc: '結合超導磁浮與低真空管道減阻技術，巡航速度突破千公里，30 分鐘串聯鄰近大都會。'
    },
    {
      id: 'hyperloop_1200',
      name: 'Hyperloop Ω 超音速真空磁浮 🌌',
      maxSpeed: 1200,
      cost: 1380,
      upkeep: 62.0,
      era: 3,
      accel: 4.5,
      maglev: true,
      multiSys: true,
      powerMW: 68.0,
      color: '#22d3ee',
      img: 'assets/v22/trains/hyperloop_1200.webp',
      tag: '極速真空 · 1,200 km/h (Mach 0.98)',
      desc: '近未來跨洲真空磁浮極致形態，以接近音速在透明防爆真空管道內平穩巡航，徹底改寫洲際版圖。'
    }
  ];

  const CABIN_THEMES = {
    auto: { id: 'auto', label: '自動配對車型' },
    hsr: {
      id: 'hsr',
      label: '當代頭等艙',
      img: 'assets/v22/cabins/cabin_hsr_first.webp',
      desc: '溫潤胡桃木與全景大窗，享受茶席與駅弁時光'
    },
    maglev: {
      id: 'maglev',
      label: '超導觀景艙',
      img: 'assets/v22/cabins/cabin_maglev_lounge.webp',
      desc: '珍珠白未來感全息觀景廊，零震動極速巡航'
    },
    hyperloop: {
      id: 'hyperloop',
      label: 'Hyperloop 1200 真空艙',
      img: 'assets/v22/cabins/cabin_hyperloop_pod.webp',
      desc: '航太級碳纖維與鈦合金加壓客艙，窗外光軌飛逝'
    }
  };

  const SCENERY_LIBRARY = {
    auto: { id: 'auto', label: '🌐 自動實地實時' },
    hyperloop_tube: {
      id: 'hyperloop_tube',
      label: '🌌 1200 真空管',
      img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
      caption: '超音速低真空透明管道 · 光環極速掠影',
      isTube: true
    },
    scifi_skybridge: {
      id: 'scifi_skybridge',
      label: '🌉 未來跨海大橋',
      img: 'assets/v22/scenery/scenery_scifi_skybridge.webp',
      caption: '近未來跨海光能高架橋 · 蔚藍海岸都會'
    },
    cyber_megacity: {
      id: 'cyber_megacity',
      label: '🌃 科幻不夜城',
      img: 'assets/v22/scenery/scenery_cyber_megacity.webp',
      caption: '近未來都會夜景 · 光軌立交與摩天群樓'
    },
    silk_desert: {
      id: 'silk_desert',
      label: '🏜️ 絲路太陽能綠洲',
      img: 'assets/v22/scenery/scenery_silk_desert.webp',
      caption: '絲綢之路沙漠太陽能矩陣 · 翡翠綠洲走廊'
    },
    station_scifi: {
      id: 'station_scifi',
      label: '🚉 未來進站月台',
      img: 'assets/v22/scenery/scenery_station_scifi.webp',
      caption: '進站減速停靠 · 生態木構玻璃巨型月台',
      isStation: true
    },
    fuji: {
      id: 'fuji',
      label: '🗻 富士山東海道',
      img: 'assets/backdrops/fuji.webp',
      caption: '日本東海道新幹線經典遠眺 · 富士山雪頂'
    },
    alps: {
      id: 'alps',
      label: '🏔️ 阿爾卑斯雪峰',
      img: 'assets/backdrops/alps.webp',
      caption: '歐洲跨阿爾卑斯高速鐵道 · 冰川與松林'
    },
    karst: {
      id: 'karst',
      label: '⛰️ 喀斯特峰林',
      img: 'assets/backdrops/karst.webp',
      caption: '中國西南喀斯特高架橋隧群 · 雲霧峰林'
    }
  };

  const GALLERY_ITEMS = [
    // Fleet
    ...V22_MAGLEV_FLEET.map(f => ({
      cat: 'fleet',
      title: f.name,
      sub: f.tag,
      desc: f.desc,
      img: f.img,
      tag: '⚡ 磁浮車隊',
      demoSpeed: f.maxSpeed,
      demoCabin: f.maxSpeed >= 950 ? 'hyperloop' : 'maglev',
      demoScenery: f.maxSpeed >= 950 ? 'hyperloop_tube' : 'scifi_skybridge'
    })),
    // Cabins & Scenery
    {
      cat: 'cabin',
      title: '當代高鐵頭等艙實景窗',
      sub: '胡桃木茶席 · 全景實時窗景',
      desc: '可即時配對全線高速列車，窗外風景隨所在地區、日夜與進站狀態動態切換。',
      img: 'assets/v22/cabins/cabin_hsr_first.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 350,
      demoCabin: 'hsr',
      demoScenery: 'fuji'
    },
    {
      cat: 'cabin',
      title: '超導磁浮全景觀景艙',
      sub: '流線珍珠白客艙 · 800 km/h',
      desc: '低重力感懸浮客艙配搭超大弧形全景玻璃，俯瞰未來跨海橋與都會天際線。',
      img: 'assets/v22/cabins/cabin_maglev_lounge.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 800,
      demoCabin: 'maglev',
      demoScenery: 'scifi_skybridge'
    },
    {
      cat: 'cabin',
      title: 'Hyperloop 1200 航太真空艙',
      sub: '碳纖維鈦合金加壓艙 · Mach 0.98',
      desc: '專為時速 1,200 公里真空管道打造的近未來加壓客艙，體驗近音速地平線掠影。',
      img: 'assets/v22/cabins/cabin_hyperloop_pod.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 1200,
      demoCabin: 'hyperloop',
      demoScenery: 'hyperloop_tube'
    },
    {
      cat: 'cabin',
      title: '1,200 km/h 透明真空管道風光',
      sub: '動態光環視差 · 超音速視覺',
      desc: '透明複合材料真空管與電磁推進光環，在黃昏天際間高速延伸。',
      img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
      tag: '🌌 窗外風景',
      demoSpeed: 1200,
      demoCabin: 'hyperloop',
      demoScenery: 'hyperloop_tube'
    },
    {
      cat: 'cabin',
      title: '近未來跨海光能天橋',
      sub: '大灣區／沿海都會實時風景',
      desc: '太陽能高架磁浮橋橫越碧藍海灣，遠方為生態垂直都會群。',
      img: 'assets/v22/scenery/scenery_scifi_skybridge.webp',
      tag: '🌉 窗外風景',
      demoSpeed: 650,
      demoCabin: 'maglev',
      demoScenery: 'scifi_skybridge'
    },
    {
      cat: 'cabin',
      title: '科幻都會霓虹不夜城',
      sub: '夜間巡航自動切換風景',
      desc: '遊戲時鐘進入夜間（19:00–06:00）時，車窗外自動呈現璀璨立體交通與摩天群樓。',
      img: 'assets/v22/scenery/scenery_cyber_megacity.webp',
      tag: '🌃 窗外風景',
      demoSpeed: 550,
      demoCabin: 'maglev',
      demoScenery: 'cyber_megacity'
    },
    {
      cat: 'cabin',
      title: '絲綢之路沙漠光能綠洲',
      sub: '中亞／中東／西北實時風景',
      desc: '金色沙丘間鋪設大片太陽能集電陣列與翡翠綠洲，磁浮高架筆直貫穿大陸腹地。',
      img: 'assets/v22/scenery/scenery_silk_desert.webp',
      tag: '🏜️ 窗外風景',
      demoSpeed: 800,
      demoCabin: 'maglev',
      demoScenery: 'silk_desert'
    },
    {
      cat: 'cabin',
      title: '近未來生態木構進站月台',
      sub: '進站減速與停靠實時實景',
      desc: '當列車減速進站或停靠上下客時，窗外將切換為通透明亮的未來巨型車站月台。',
      img: 'assets/v22/scenery/scenery_station_scifi.webp',
      tag: '🚉 進站實景',
      demoSpeed: 40,
      demoCabin: 'maglev',
      demoScenery: 'station_scifi'
    },
    // Architecture
    {
      cat: 'arch',
      title: '中東沙漠鏡面玻璃磁浮樞紐',
      sub: '沙漠綠洲幾何穹頂 · 絲路未來門戶',
      desc: '融合伊斯蘭幾何光影網格與鏡面生態建築，銀翼超音速磁浮列車自翡翠水池與沙丘間飛馳進站。',
      img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
      tag: '🏛️ 科幻建築'
    },
    {
      cat: 'arch',
      title: '新加坡空中瀑布生態高鐵樞紐',
      sub: '熱帶雨林穹頂 · 多層高架磁浮換乘',
      desc: '巨型木構玻璃穹頂中央傾瀉室內瀑布，雙層磁浮列車穿梭於立體空中花園之間。',
      img: 'assets/v22/enc/enc_singapore_skyhub.webp',
      tag: '🏛️ 科幻建築'
    },
    // Dining
    {
      cat: 'dining',
      title: '磁浮頭等艙分子料理便當',
      sub: '炙燒和牛 · 柚子魚子晶球 · 全息杯墊抹茶',
      desc: '專為時速 800–1,200 公里超導磁浮頭等艙設計的近未來星級餐盒，以鈦合金保溫盤承載精緻料理。',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      tag: '🍱 未來餐飲'
    },
    {
      cat: 'dining',
      title: '香港西九龍高鐵豪華點心餐盒',
      sub: '水晶蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 普洱名茶',
      desc: '從香港西九龍站出發必嚐的粵式早茶便當，手工竹籠盛載熱騰騰點心，伴隨晨光窗景細味。',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      tag: '🥟 粵式餐飲'
    }
  ];

  /* ------------------------------------------------------------------------
     1. Engine Integration: Inject Maglev/Hyperloop Stock & 1200 km/h Tracks
     ------------------------------------------------------------------------ */
  function injectFleetAndTracks() {
    const api = window.__RAIL_API;
    if (!api) return false;

    const stockArr = api.getRollingStock && api.getRollingStock();
    const specs = api.getTrackSpecs && api.getTrackSpecs();
    const st = api.getState && api.getState();

    if (specs && specs.maglev && specs.maglev.maxSpeed < 1200) {
      specs.maglev.maxSpeed = 1200;
      if (specs.maglev.name && !specs.maglev.name.includes('1200')) {
        specs.maglev.name = '超導磁浮 / Hyperloop 真空管道 (1200km/h)';
      }
    }

    let added = false;
    if (Array.isArray(stockArr)) {
      V22_MAGLEV_FLEET.forEach(item => {
        if (!stockArr.some(s => s.id === item.id)) {
          stockArr.push({
            id: item.id,
            name: item.name,
            maxSpeed: item.maxSpeed,
            cost: item.cost,
            upkeep: item.upkeep,
            era: item.era,
            accel: item.accel,
            maglev: item.maglev,
            multiSys: item.multiSys,
            powerMW: item.powerMW,
            color: item.color
          });
          added = true;
        }
      });
    }

    // Upgrade existing maglev track segments so 800-1200 km/h trains hit true top speed
    if (st && Array.isArray(st.tracks)) {
      st.tracks.forEach(tr => {
        if (tr.specId === 'maglev' && tr.maxSpeed < 1200) {
          tr.maxSpeed = 1200;
        }
      });
    }

    syncStockSelectOptions(stockArr, st);
    return added;
  }

  function syncStockSelectOptions(stockArr, st) {
    const sel = document.getElementById('sel-line-train');
    if (!sel || !Array.isArray(stockArr)) return;
    const existingIds = new Set(Array.from(sel.options).map(o => o.value));
    const isCareer = st && st.mode === 'career';
    const curEra = (st && st.era) || 1;

    stockArr.forEach(s => {
      if (!existingIds.has(s.id)) {
        const opt = document.createElement('option');
        opt.value = s.id;
        const locked = isCareer && curEra < s.era;
        opt.disabled = locked;
        opt.textContent = `${s.name} (${s.maxSpeed}km/h${locked ? ` · 紀元${s.era}解鎖` : ''})`;
        sel.appendChild(opt);
      }
    });

    ensureStockPreviewCard(sel);
  }

  function ensureStockPreviewCard(sel) {
    if (!sel || sel.dataset.v22Bound) return;
    sel.dataset.v22Bound = '1';
    const card = document.createElement('div');
    card.id = 'v22-stock-preview-card';
    card.innerHTML = `
      <div class="v22-sp-media">
        <img id="v22-sp-img" src="" alt="" />
        <span class="v22-sp-badge" id="v22-sp-badge"></span>
      </div>
      <div class="v22-sp-body">
        <div class="v22-sp-title" id="v22-sp-title"></div>
        <div id="v22-sp-desc"></div>
      </div>
    `;
    sel.parentElement && sel.parentElement.appendChild(card);

    const updatePreview = () => {
      const found = V22_MAGLEV_FLEET.find(f => f.id === sel.value);
      if (!found) {
        card.classList.remove('visible');
        return;
      }
      const img = document.getElementById('v22-sp-img');
      const badge = document.getElementById('v22-sp-badge');
      const title = document.getElementById('v22-sp-title');
      const desc = document.getElementById('v22-sp-desc');
      if (img) img.src = found.img;
      if (badge) badge.textContent = `${found.maxSpeed} km/h`;
      if (title) title.textContent = found.name;
      if (desc) desc.textContent = found.desc;
      card.classList.add('visible');
    };
    sel.addEventListener('change', updatePreview);
    updatePreview();
  }

  /* ------------------------------------------------------------------------
     2. Patch Encyclopedia Hooks with New V22 Stations & Dining
     ------------------------------------------------------------------------ */
  function patchEncyclopediaHooks() {
    if (window._v22EncPatched) return;
    if (typeof window.getV17StationEntry === 'function') {
      const origStation = window.getV17StationEntry;
      window.getV17StationEntry = function (city) {
        if (city && (city.id === 'w_sin' || (city.name && city.name.includes('新加坡')))) {
          return {
            title: '新加坡生態瀑布空中花園高鐵樞紐',
            subtitle: '熱帶生物親和穹頂 · 多層磁浮換乘中心',
            badge: '🏛️ 近未來地標樞紐',
            img: 'assets/v22/enc/enc_singapore_skyhub.webp',
            history: '作為東南亞泛亞鐵路南端總站，新加坡樞紐將熱帶花園城市理念與高速磁浮立體軌道完美融合。',
            craft: '巨型無柱木構與玻璃穹頂中央引入室內瀑布調節微氣候，雙層高架股道穿梭於立體空中綠廊之間。',
            story: '列車在鬱鬱蔥蔥的雨林穹頂中無聲滑過，旅客步出車廂即可在瀑布水霧與植物清香中輕鬆換乘。'
          };
        }
        if (city && (city.id === 'w_dxb' || city.id === 'w_ruh' || (city.name && (city.name.includes('杜拜') || city.name.includes('利雅德') || city.name.includes('阿布扎比'))))) {
          return {
            title: `${city.name}沙漠鏡面玻璃磁浮樞紐`,
            subtitle: '伊斯蘭幾何穹頂 · 絲路真空磁浮門戶',
            badge: '🏛️ 近未來地標樞紐',
            img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
            history: '矗立於金色沙丘與翡翠綠洲之間的跨洲超導磁浮總站，串聯歐亞非三大洲高速走廊。',
            craft: '大跨度懸挑晶體玻璃頂棚結合伊斯蘭傳統幾何格柵遮陽系統，有效過濾沙漠強光並引入自然通風。',
            story: '夕陽西下時，銀翼真空磁浮列車自翡翠水池與穹頂光影間飛馳而出，宛如未來絲路海市蜃樓。'
          };
        }
        return origStation(city);
      };
      window._v22EncPatched = true;
    }

    if (typeof window.getV17FoodEntry === 'function') {
      const origFood = window.getV17FoodEntry;
      window.getV17FoodEntry = function (city) {
        if (city && (city.id === 'w_hk' || (city.name && city.name.includes('香港')))) {
          return {
            title: '香港西九龍高鐵豪華點心餐盒',
            subtitle: '手工竹籠蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 普洱名茶',
            badge: '🥟 西九龍限定美饌',
            img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
            history: '自香港西九龍高鐵站啟用以來，粵式飲茶文化與精緻鐵道餐飲結合，成為大灣區出發最具代表性的旅途味道。',
            craft: '以特製透氣手工竹籠鎖住蝦餃皮彈牙口感與燒賣肉汁，配搭現烤酥皮蛋撻及青瓷壺上等陳年普洱。',
            story: '在晨光灑落的車窗旁打開竹籠，熱氣裊裊升起，是南來北往旅人最難忘的香港印象。'
          };
        }
        return origFood(city);
      };
    }
  }

  /* ------------------------------------------------------------------------
     3. Real-Time Location-Aware Passenger Cabin & Window Cinema
     ------------------------------------------------------------------------ */
  const imgCache = new Map();
  function getLoadedImg(src) {
    if (!src) return null;
    if (imgCache.has(src)) return imgCache.get(src);
    const im = new Image();
    im.src = src;
    imgCache.set(src, im);
    return im;
  }

  // Preload core V22 visuals lazily after load
  function preloadCoreAssets() {
    Object.values(CABIN_THEMES).forEach(c => c.img && getLoadedImg(c.img));
    Object.values(SCENERY_LIBRARY).forEach(s => s.img && getLoadedImg(s.img));
  }

  const cinemaState = {
    open: false,
    rafId: null,
    selectedTrainId: '__demo__',
    cabinMode: 'auto',
    sceneryMode: 'auto',
    demoSpeed: 1200,
    scrollX: 0,
    lastTs: 0,
    pylonX: 0
  };

  function getActiveTrainSnapshot() {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const stockArr = api && api.getRollingStock ? api.getRollingStock() : [];

    if (!st || !Array.isArray(st.trains) || st.trains.length === 0 || cinemaState.selectedTrainId === '__demo__') {
      const spd = cinemaState.sceneryMode === 'station_scifi' ? 18 : cinemaState.demoSpeed;
      const isStation = cinemaState.sceneryMode === 'station_scifi';
      return {
        isDemo: true,
        label: spd >= 950 ? 'Hyperloop Ω 1200 試乘號' : spd >= 450 ? 'EuroMaglev X 試乘號' : '高速動車組 試乘號',
        speedKmh: spd,
        maxSpeed: Math.max(spd, 350),
        fromName: '香港西九龍',
        toName: spd >= 950 ? '東京／巴黎跨洲走廊' : '上海虹橋',
        fromId: 'w_hk',
        toId: 'w_sha',
        progress: 0.45,
        dwellTimer: isStation ? 2.0 : 0,
        hour: 14,
        isMaglev: spd >= 450,
        stockId: spd >= 950 ? 'hyperloop_1200' : spd >= 450 ? 'euro_maglev_x' : 'cr400af'
      };
    }

    let tr = st.trains.find(t => String(t.id) === String(cinemaState.selectedTrainId));
    if (!tr) tr = st.trains.find(t => String(t.id) === String(st.selectedTrainId)) || st.trains[0];
    const line = (st.lines || []).find(l => l.id === tr.lineId);
    const stock = stockArr.find(s => s.id === (tr.stockId || (line && line.stockId)));
    const stops = (line && line.stops) || [];
    const fromId = stops[tr.fromIdx] || stops[0] || '';
    const toId = stops[tr.toIdx] || stops[stops.length - 1] || '';

    const cities = (st.cities || window.WORLD_CITIES || []);
    const findCity = id => cities.find(c => c.id === id);
    const fromCity = findCity(fromId);
    const toCity = findCity(toId);

    const spd = Math.round(tr.speedKmh || tr.speed || (stock ? stock.maxSpeed * 0.82 : 300));
    return {
      isDemo: false,
      label: `${(line && line.name) || '高鐵班次'} · ${(stock && stock.name) || tr.stockId || '高速列車'}`,
      speedKmh: tr.dwellTimer > 0 ? 0 : spd,
      maxSpeed: (stock && stock.maxSpeed) || 350,
      fromName: (fromCity && fromCity.name) || fromId || '始發站',
      toName: (toCity && toCity.name) || toId || '終點站',
      fromId,
      toId,
      fromCity,
      toCity,
      progress: typeof tr.progress === 'number' ? tr.progress : 0.5,
      dwellTimer: tr.dwellTimer || 0,
      hour: typeof st.hour === 'number' ? st.hour : 14,
      isMaglev: !!(stock && stock.maglev),
      stockId: (stock && stock.id) || ''
    };
  }

  function resolveCabinTheme(snap) {
    if (cinemaState.cabinMode !== 'auto' && CABIN_THEMES[cinemaState.cabinMode]) {
      return CABIN_THEMES[cinemaState.cabinMode];
    }
    if (snap.maxSpeed >= 950 || snap.stockId === 'hyperloop_1200' || snap.stockId === 'tflight_1000') {
      return CABIN_THEMES.hyperloop;
    }
    if (snap.isMaglev || snap.maxSpeed >= 450) {
      return CABIN_THEMES.maglev;
    }
    return CABIN_THEMES.hsr;
  }

  function resolveWindowScenery(snap) {
    if (cinemaState.sceneryMode !== 'auto' && SCENERY_LIBRARY[cinemaState.sceneryMode]) {
      return SCENERY_LIBRARY[cinemaState.sceneryMode];
    }
    // Real-time station dwell or approach/departure
    if (snap.dwellTimer > 0 || snap.progress < 0.08 || snap.progress > 0.92) {
      return {
        ...SCENERY_LIBRARY.station_scifi,
        caption: snap.dwellTimer > 0
          ? `🚏 停靠月台：${snap.fromName} 站上下客中`
          : (snap.progress > 0.92 ? `🚉 減速進站：即將抵達 ${snap.toName} 站` : `🚦 緩緩駛離：${snap.fromName} 站月台`)
      };
    }
    // Vacuum Hyperloop cruising
    if (snap.speedKmh >= 880 || snap.stockId === 'hyperloop_1200' || snap.stockId === 'tflight_1000') {
      return SCENERY_LIBRARY.hyperloop_tube;
    }
    // Nighttime megacity
    if (snap.hour >= 19 || snap.hour < 6) {
      return SCENERY_LIBRARY.cyber_megacity;
    }
    // Regional geography matching
    const locStr = `${snap.fromId} ${snap.toId} ${snap.fromName} ${snap.toName}`.toLowerCase();
    if (/tyo|osa|ngo|kyoto|fuk|spk|sdj|yok|東京|大阪|名古屋|京都|福岡|札幌|仙台/.test(locStr)) {
      return SCENERY_LIBRARY.fuji;
    }
    if (/par|lon|zrh|mil|mun|vie|fra|ber|mad|rom|巴黎|倫敦|蘇黎世|米蘭|慕尼黑|維也納|柏林/.test(locStr)) {
      return SCENERY_LIBRARY.alps;
    }
    if (/dxb|ruh|cai|skd|bhk|urc|ist|teh|doh|杜拜|利雅德|開羅|撒馬爾罕|烏魯木齊|伊斯坦堡/.test(locStr)) {
      return SCENERY_LIBRARY.silk_desert;
    }
    if (/kmg|cd|cq|gg|昆明|成都|重慶|桂林|貴陽/.test(locStr)) {
      return SCENERY_LIBRARY.karst;
    }
    return SCENERY_LIBRARY.scifi_skybridge;
  }

  function renderCinemaFrame(ts) {
    if (!cinemaState.open) return;
    const dt = cinemaState.lastTs ? Math.min(0.05, (ts - cinemaState.lastTs) / 1000) : 0.016;
    cinemaState.lastTs = ts;

    const canvas = document.getElementById('v22-scenery-canvas');
    const overlay = document.getElementById('v22-cabin-overlay');
    if (!canvas) {
      cinemaState.rafId = requestAnimationFrame(renderCinemaFrame);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(640, Math.round(rect.width * dpr));
    const ch = Math.max(360, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const ctx = canvas.getContext('2d');
    const snap = getActiveTrainSnapshot();
    const cabin = resolveCabinTheme(snap);
    const scenery = resolveWindowScenery(snap);

    if (overlay && overlay.dataset.src !== cabin.img) {
      overlay.dataset.src = cabin.img;
      overlay.src = cabin.img;
    }

    // Effective visual speed (smoothly slower when pulling into station)
    let effSpeed = snap.speedKmh;
    if (scenery.isStation) {
      effSpeed = snap.dwellTimer > 0 ? 0 : Math.min(effSpeed, 45);
    }

    // Horizontal seamless panoramic scroll
    const pxPerSec = (effSpeed / 300) * (cw * 0.24);
    cinemaState.scrollX = (cinemaState.scrollX + pxPerSec * dt) % cw;
    cinemaState.pylonX = (cinemaState.pylonX + pxPerSec * 4.4 * dt) % (cw * 0.75);

    ctx.clearRect(0, 0, cw, ch);

    // Background sky fallback gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    const scImg = getLoadedImg(scenery.img);
    if (scImg && scImg.complete && scImg.naturalWidth > 0) {
      // Draw tiled mirror-seamless panorama so there is never a hard seam!
      const imgAspect = scImg.naturalWidth / scImg.naturalHeight;
      const drawH = ch * 1.06;
      const drawW = Math.max(cw, drawH * imgAspect);
      const cycleW = drawW * 2;
      const offset = (cinemaState.scrollX * (drawW / cw)) % cycleW;

      // Micro cabin vibration proportional to speed (ultra-smooth for maglev)
      const vibAmp = snap.isMaglev ? 0.5 : Math.min(1.8, effSpeed / 240);
      const vibY = effSpeed > 15 ? Math.sin(ts * 0.025) * vibAmp * dpr : 0;
      const yPos = -ch * 0.03 + vibY;

      // Tile 1 (normal)
      ctx.drawImage(scImg, -offset, yPos, drawW, drawH);
      // Tile 2 (horizontally mirrored for seamless loop)
      ctx.save();
      ctx.translate(-offset + drawW * 2, yPos);
      ctx.scale(-1, 1);
      ctx.drawImage(scImg, 0, 0, drawW, drawH);
      ctx.restore();
      // Tile 3 (wrap-around)
      if (-offset + cycleW < cw) {
        ctx.drawImage(scImg, -offset + cycleW, yPos, drawW, drawH);
      }
    }

    // High-speed motion streaks / Hyperloop plasma rings / catenary poles
    if (effSpeed >= 180 && !scenery.isStation) {
      ctx.save();
      if (scenery.isTube || effSpeed >= 880) {
        // Futuristic glowing cyan/violet vacuum tube rings whizzing past
        const ringSpacing = cw * 0.34;
        const shift = (cinemaState.pylonX * 1.8) % ringSpacing;
        for (let x = cw - shift; x > -120; x -= ringSpacing) {
          const grad = ctx.createLinearGradient(x - 36, 0, x + 36, 0);
          grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
          grad.addColorStop(0.5, 'rgba(34, 211, 238, 0.32)');
          grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(x - 36, 0, 72, ch);
        }
        // Horizontal speed light streaks
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 2 * dpr;
        for (let i = 0; i < 9; i++) {
          const ly = ((i * 89 + ts * 0.06) % (ch * 0.72)) + ch * 0.08;
          const lx = cw - ((ts * (1.2 + i * 0.14) + i * 240) % (cw + 280));
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + (110 + effSpeed * 0.16) * dpr, ly);
          ctx.stroke();
        }
      } else {
        // Subtle blurred overhead catenary / viaduct pylon flash
        const px = cw - cinemaState.pylonX;
        const pGrad = ctx.createLinearGradient(px - 14, 0, px + 14, 0);
        pGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
        pGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.24)');
        pGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = pGrad;
        ctx.fillRect(px - 14, 0, 28, ch);
      }
      ctx.restore();
    }

    // Update HUD text smoothly
    updateCinemaHud(snap, scenery);

    cinemaState.rafId = requestAnimationFrame(renderCinemaFrame);
  }

  function updateCinemaHud(snap, scenery) {
    const elSpd = document.getElementById('v22-hud-speed');
    const elMach = document.getElementById('v22-hud-mach');
    const elRoute = document.getElementById('v22-hud-route');
    const elStatus = document.getElementById('v22-hud-status');
    const elCap = document.getElementById('v22-hud-caption');
    const elDiningImg = document.getElementById('v22-dining-thumb');
    const elDiningText = document.getElementById('v22-dining-label');

    if (elSpd) elSpd.textContent = `${Math.round(snap.speedKmh)} km/h`;
    if (elMach) {
      if (snap.speedKmh >= 600) {
        elMach.style.display = 'inline-block';
        elMach.textContent = `Mach ${(snap.speedKmh / 1225).toFixed(2)}`;
      } else {
        elMach.style.display = 'none';
      }
    }
    if (elRoute) elRoute.textContent = `${snap.fromName} ➔ ${snap.toName}`;
    if (elStatus) {
      const isStop = scenery.isStation || snap.dwellTimer > 0;
      elStatus.className = `v22-hud-status-badge${isStop ? ' station' : ''}`;
      elStatus.textContent = snap.dwellTimer > 0
        ? '🚏 進站停靠'
        : (scenery.isStation ? '🚉 進站減速' : (snap.speedKmh >= 950 ? '🌌 真空極速巡航' : '⚡ 實時運行中'));
    }
    if (elCap) elCap.textContent = scenery.caption || '';

    if (elDiningImg && elDiningText) {
      const isHk = /w_hk|香港/.test(`${snap.fromId} ${snap.toId} ${snap.fromName} ${snap.toName}`);
      const targetSrc = isHk ? 'assets/v22/enc/food_hk_dimsum_hsr.webp' : 'assets/v22/enc/food_molecular_maglev.webp';
      if (elDiningImg.dataset.src !== targetSrc) {
        elDiningImg.dataset.src = targetSrc;
        elDiningImg.src = targetSrc;
      }
      elDiningText.textContent = isHk ? '本班餐車：西九龍豪華點心盒' : '本班餐車：磁浮頭等分子料理便當';
    }
  }

  function refreshCinemaTrainDropdown() {
    const sel = document.getElementById('v22-cinema-train-sel');
    if (!sel) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const prev = cinemaState.selectedTrainId;
    sel.innerHTML = '';

    const demoOpt = document.createElement('option');
    demoOpt.value = '__demo__';
    demoOpt.textContent = '🎬 自由試乘預覽（1200km/h Hyperloop / 各國風景）';
    sel.appendChild(demoOpt);

    if (st && Array.isArray(st.trains) && st.trains.length > 0) {
      st.trains.forEach((tr, idx) => {
        const line = (st.lines || []).find(l => l.id === tr.lineId);
        const opt = document.createElement('option');
        opt.value = String(tr.id);
        opt.textContent = `🚆 ${(line && line.name) || `班次 #${idx + 1}`} (${Math.round(tr.speedKmh || 0)} km/h)`;
        sel.appendChild(opt);
      });
      if (prev === '__demo__' && st.selectedTrainId && st.trains.some(t => String(t.id) === String(st.selectedTrainId))) {
        cinemaState.selectedTrainId = String(st.selectedTrainId);
      } else if (prev !== '__demo__' && !st.trains.some(t => String(t.id) === String(prev))) {
        cinemaState.selectedTrainId = String(st.trains[0].id);
      }
    } else {
      cinemaState.selectedTrainId = '__demo__';
    }
    sel.value = cinemaState.selectedTrainId;
  }

  function buildModals() {
    if (document.getElementById('v22-cinema-modal')) return;

    // 1. Real-Time Cabin Cinema Modal
    const cinemaModal = document.createElement('div');
    cinemaModal.id = 'v22-cinema-modal';
    cinemaModal.className = 'v22-modal-backdrop';
    cinemaModal.innerHTML = `
      <div class="v22-cinema-shell" role="dialog" aria-label="車廂實景與實時窗外風光">
        <div class="v22-cinema-topbar">
          <div class="v22-cinema-title">
            <span>🪟 車廂實景全景窗 · 實時實地窗外風光</span>
          </div>
          <div class="v22-cinema-controls">
            <select id="v22-cinema-train-sel" class="v22-select" title="選擇追蹤列車"></select>
            <button type="button" class="v22-pill" id="v22-open-gallery-from-cinema">🚀 磁浮與科幻圖鑑</button>
            <button type="button" class="v22-close-btn" id="v22-cinema-close" title="關閉">✕</button>
          </div>
        </div>

        <div class="v22-stage-wrap">
          <canvas id="v22-scenery-canvas"></canvas>
          <img id="v22-cabin-overlay" src="assets/v22/cabins/cabin_hyperloop_pod.webp" alt="列車客艙實景" />
          <div class="v22-hud-top">
            <div class="v22-hud-pill">
              <span class="v22-hud-speed" id="v22-hud-speed">1200 km/h</span>
              <span class="v22-hud-mach" id="v22-hud-mach">Mach 0.98</span>
              <span class="v22-hud-status-badge" id="v22-hud-status">🌌 真空極速巡航</span>
            </div>
            <div class="v22-hud-pill">
              <span id="v22-hud-route">香港西九龍 ➔ 東京／巴黎跨洲走廊</span>
            </div>
          </div>
          <div class="v22-hud-bottom">
            <div class="v22-hud-pill" style="font-size:11px; color:#bae6fd;" id="v22-hud-caption">
              超音速低真空透明管道 · 光環極速掠影
            </div>
            <button type="button" class="v22-hud-dining-chip" id="v22-dining-btn">
              <img id="v22-dining-thumb" src="assets/v22/enc/food_molecular_maglev.webp" alt="餐車料理" />
              <span id="v22-dining-label">本班餐車：磁浮頭等分子料理便當</span>
            </button>
          </div>
        </div>

        <div class="v22-cinema-footer">
          <div class="v22-pill-row" id="v22-cabin-pills">
            <span class="v22-row-label">車廂內裝：</span>
            ${Object.values(CABIN_THEMES).map(c => `<button type="button" class="v22-pill${c.id === 'auto' ? ' active' : ''}" data-cabin="${c.id}">${c.label}</button>`).join('')}
          </div>
          <div class="v22-pill-row" id="v22-scenery-pills">
            <span class="v22-row-label">窗外風景：</span>
            ${Object.values(SCENERY_LIBRARY).map(s => `<button type="button" class="v22-pill${s.id === 'auto' ? ' active' : ''}" data-scenery="${s.id}">${s.label}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(cinemaModal);

    // 2. Futuristic Maglev Fleet & Sci-Fi Art Gallery Modal
    const galleryModal = document.createElement('div');
    galleryModal.id = 'v22-gallery-modal';
    galleryModal.className = 'v22-modal-backdrop';
    galleryModal.innerHTML = `
      <div class="v22-gallery-shell" role="dialog" aria-label="未來磁浮車隊與近未來科幻圖鑑">
        <div class="v22-cinema-topbar">
          <div class="v22-cinema-title">
            <span>🚀 V22 未來磁浮車隊、車廂實景與科幻風光圖鑑（16 幅全新原創大圖）</span>
          </div>
          <div class="v22-cinema-controls">
            <button type="button" class="v22-pill active" id="v22-open-cinema-from-gallery">🪟 開啟實時車廂全景窗</button>
            <button type="button" class="v22-close-btn" id="v22-gallery-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v22-gallery-tabs" id="v22-gallery-tabs">
          <button type="button" class="v22-pill active" data-cat="all">✨ 全部圖鑑 (16)</button>
          <button type="button" class="v22-pill" data-cat="fleet">⚡ 磁浮與 Hyperloop 車隊 (4)</button>
          <button type="button" class="v22-pill" data-cat="cabin">🪟 車廂與實時窗景 (8)</button>
          <button type="button" class="v22-pill" data-cat="arch">🏛️ 近未來科幻車站 (2)</button>
          <button type="button" class="v22-pill" data-cat="dining">🍱 頭等與西九龍餐飲 (2)</button>
        </div>
        <div class="v22-gallery-grid" id="v22-gallery-grid"></div>
      </div>
    `;
    document.body.appendChild(galleryModal);

    // Wire Cinema events
    document.getElementById('v22-cinema-close').addEventListener('click', closeCinema);
    cinemaModal.addEventListener('click', e => { if (e.target === cinemaModal) closeCinema(); });

    document.getElementById('v22-cinema-train-sel').addEventListener('change', e => {
      cinemaState.selectedTrainId = e.target.value;
    });

    document.getElementById('v22-cabin-pills').addEventListener('click', e => {
      const btn = e.target.closest('[data-cabin]');
      if (!btn) return;
      cinemaState.cabinMode = btn.dataset.cabin;
      document.querySelectorAll('#v22-cabin-pills .v22-pill').forEach(p => p.classList.toggle('active', p === btn));
    });

    document.getElementById('v22-scenery-pills').addEventListener('click', e => {
      const btn = e.target.closest('[data-scenery]');
      if (!btn) return;
      cinemaState.sceneryMode = btn.dataset.scenery;
      if (cinemaState.sceneryMode === 'hyperloop_tube') cinemaState.demoSpeed = 1200;
      else if (cinemaState.sceneryMode === 'station_scifi') cinemaState.demoSpeed = 25;
      else if (cinemaState.sceneryMode === 'fuji' || cinemaState.sceneryMode === 'alps' || cinemaState.sceneryMode === 'karst') cinemaState.demoSpeed = 350;
      else if (cinemaState.sceneryMode !== 'auto') cinemaState.demoSpeed = 680;
      document.querySelectorAll('#v22-scenery-pills .v22-pill').forEach(p => p.classList.toggle('active', p === btn));
    });

    document.getElementById('v22-open-gallery-from-cinema').addEventListener('click', () => {
      closeCinema();
      openGallery('all');
    });
    document.getElementById('v22-dining-btn').addEventListener('click', () => {
      closeCinema();
      openGallery('dining');
    });

    // Wire Gallery events
    document.getElementById('v22-gallery-close').addEventListener('click', closeGallery);
    galleryModal.addEventListener('click', e => { if (e.target === galleryModal) closeGallery(); });
    document.getElementById('v22-open-cinema-from-gallery').addEventListener('click', () => {
      closeGallery();
      openCinema();
    });

    document.getElementById('v22-gallery-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      renderGalleryCards(btn.dataset.cat);
      document.querySelectorAll('#v22-gallery-tabs .v22-pill').forEach(p => p.classList.toggle('active', p === btn));
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (cinemaState.open) closeCinema();
        closeGallery();
      }
    });
  }

  function renderGalleryCards(cat) {
    const grid = document.getElementById('v22-gallery-grid');
    if (!grid) return;
    const list = cat === 'all' ? GALLERY_ITEMS : GALLERY_ITEMS.filter(it => it.cat === cat);
    grid.innerHTML = '';

    list.forEach(item => {
      const card = document.createElement('div');
      card.className = 'v22-card';
      card.innerHTML = `
        <div class="v22-card-media">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
          <span class="v22-card-tag">${item.tag}</span>
        </div>
        <div class="v22-card-body">
          <div class="v22-card-title">${item.title}</div>
          <div class="v22-card-sub">${item.sub}</div>
          <div class="v22-card-desc">${item.desc}</div>
          ${item.demoCabin ? `<div class="v22-card-action"><button type="button" class="v22-card-btn">🪟 進入車廂體驗此視角</button></div>` : ''}
        </div>
      `;
      const btn = card.querySelector('.v22-card-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          closeGallery();
          openCinema({
            cabinMode: item.demoCabin || 'auto',
            sceneryMode: item.demoScenery || 'auto',
            demoSpeed: item.demoSpeed || 800,
            forceDemo: true
          });
        });
      }
      grid.appendChild(card);
    });
  }

  function openCinema(opts = {}) {
    buildModals();
    preloadCoreAssets();
    refreshCinemaTrainDropdown();

    if (opts.forceDemo) {
      cinemaState.selectedTrainId = '__demo__';
      const sel = document.getElementById('v22-cinema-train-sel');
      if (sel) sel.value = '__demo__';
    }
    if (opts.cabinMode) {
      cinemaState.cabinMode = opts.cabinMode;
      document.querySelectorAll('#v22-cabin-pills .v22-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.cabin === opts.cabinMode);
      });
    }
    if (opts.sceneryMode) {
      cinemaState.sceneryMode = opts.sceneryMode;
      document.querySelectorAll('#v22-scenery-pills .v22-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.scenery === opts.sceneryMode);
      });
    }
    if (opts.demoSpeed) cinemaState.demoSpeed = opts.demoSpeed;

    const modal = document.getElementById('v22-cinema-modal');
    if (modal) modal.classList.add('open');
    cinemaState.open = true;
    cinemaState.lastTs = 0;
    if (cinemaState.rafId) cancelAnimationFrame(cinemaState.rafId);
    cinemaState.rafId = requestAnimationFrame(renderCinemaFrame);
  }

  function closeCinema() {
    cinemaState.open = false;
    if (cinemaState.rafId) {
      cancelAnimationFrame(cinemaState.rafId);
      cinemaState.rafId = null;
    }
    const modal = document.getElementById('v22-cinema-modal');
    if (modal) modal.classList.remove('open');
  }

  function openGallery(cat = 'all') {
    buildModals();
    renderGalleryCards(cat);
    document.querySelectorAll('#v22-gallery-tabs .v22-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.cat === cat);
    });
    const modal = document.getElementById('v22-gallery-modal');
    if (modal) modal.classList.add('open');
  }

  function closeGallery() {
    const modal = document.getElementById('v22-gallery-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     4. Mount UI Entry Points (Header & #tab-cab)
     ------------------------------------------------------------------------ */
  function mountUiButtons() {
    // A. Mount inside #tab-cab right below #cab-window-canvas container
    const tabCab = document.getElementById('tab-cab');
    if (tabCab && !document.getElementById('v22-cab-launch-bar')) {
      const cabCanvas = document.getElementById('cab-window-canvas');
      const bar = document.createElement('div');
      bar.id = 'v22-cab-launch-bar';
      bar.className = 'v22-cab-launch-bar';
      bar.innerHTML = `
        <button type="button" class="v22-cab-launch-btn" id="v22-btn-open-cabin-tab">🪟 全景車廂實景窗</button>
        <button type="button" class="v22-cab-launch-btn" id="v22-btn-open-gallery-tab" style="background:linear-gradient(135deg,#6d28d9,#0284c7);">🚀 磁浮科幻圖鑑</button>
      `;
      if (cabCanvas && cabCanvas.parentElement) {
        cabCanvas.parentElement.insertAdjacentElement('afterend', bar);
      } else {
        tabCab.prepend(bar);
      }
      document.getElementById('v22-btn-open-cabin-tab').addEventListener('click', () => openCinema());
      document.getElementById('v22-btn-open-gallery-tab').addEventListener('click', () => openGallery('all'));
    }

    // B. Mount compact pills into header bar (beside radio / right controls)
    const header = document.querySelector('header');
    if (header && !document.getElementById('v22-hdr-cabin-btn')) {
      const targetGroup = header.querySelector('.flex.items-center.gap-1\\.5, .flex.items-center.gap-2:last-child') || header;
      const btnCabin = document.createElement('button');
      btnCabin.id = 'v22-hdr-cabin-btn';
      btnCabin.type = 'button';
      btnCabin.className = 'v22-header-btn';
      btnCabin.innerHTML = '🪟 車廂實景';
      btnCabin.title = '開啟實時車廂內景與窗外風光 (16:9)';
      btnCabin.addEventListener('click', () => openCinema());

      const btnGallery = document.createElement('button');
      btnGallery.id = 'v22-hdr-gallery-btn';
      btnGallery.type = 'button';
      btnGallery.className = 'v22-header-btn v22-btn-accent';
      btnGallery.innerHTML = '🚀 未來磁浮圖鑑';
      btnGallery.title = '瀏覽 V22 磁浮/Hyperloop 車隊與近未來科幻圖鑑';
      btnGallery.addEventListener('click', () => openGallery('all'));

      targetGroup.prepend(btnGallery);
      targetGroup.prepend(btnCabin);
    }
  }

  /* ------------------------------------------------------------------------
     5. Bootstrap & Periodic Sync
     ------------------------------------------------------------------------ */
  function initV22() {
    injectFleetAndTracks();
    patchEncyclopediaHooks();
    mountUiButtons();
    buildModals();
  }

  window.V22_HYPERLOOP = {
    openCinema,
    closeCinema,
    openGallery,
    closeGallery,
    fleet: V22_MAGLEV_FLEET
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV22, 350));
  } else {
    setTimeout(initV22, 350);
  }

  // Lightweight 1.5s sync to keep maglev track speeds at 1200 & new stock options populated after map/mode switch
  setInterval(() => {
    injectFleetAndTracks();
    patchEncyclopediaHooks();
    mountUiButtons();
  }, 1500);
})();
