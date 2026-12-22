/* ==========================================================================
   V28 Unified Encyclopedia, Magazine Hub & Data Consolidation
   Single Source of Truth for Global Foods, Iconic Stations & First-Class Cabins
   assets/v28_unified_encyclopedia.js
   ========================================================================== */
(function () {
  if (window.__V28_UNIFIED_LOADED) return;
  window.__V28_UNIFIED_LOADED = true;

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     1. Extra Complete Station & Food Entries to Eliminate Missing Art / Text
     ------------------------------------------------------------------------ */
  const EXTRA_STATIONS = {
    w_sin: {
      badge: '🇸🇬 新加坡 · 雨林瀑布生態高鐵樞紐',
      title: '新加坡空中瀑布生態磁浮樞紐（Singapore Eco-Hub）',
      subtitle: '親自然建築（Biophilic Design）· 室內熱帶雨林微氣候',
      img: 'assets/v26/stations/station_singapore_ecohub.webp',
      specs: ['40 米室內瀑布', '零碳太陽能穹頂', '泛亞高速磁浮南端'],
      history: '作為泛亞高鐵與超導磁浮網絡的赤道南端總站，新加坡將「花園城市」理念延伸至車站內部，打造全球首座結合巨型室內熱帶雨林與零碳太陽能玻璃穹頂的跨國樞紐。',
      craft: '40 米高室內瀑布結合雨水回收與自然蒸發降溫系統，令無柱大堂無需高耗能冷氣即可維持清涼微氣候；磁浮列車沿空中高架連廊無聲滑過蕨類樹冠。',
      story: '正午陽光直射穹頂時，瀑布水霧會折射出彩虹，剛好與進站的流線型磁浮列車同框，令每一次轉乘都像漫步於未來植物園。',
      tip: '📷 建築師私藏機位：正午陽光直射穹頂時，從二層雨林空中步道可一次捕捉瀑布彩虹與磁浮進站。',
      aliases: ['sin', 'sg', '新加坡']
    },
    w_dxb: {
      badge: '🇦🇪 杜拜 · 沙漠鏡面幾何真空港',
      title: '杜拜沙漠鏡面穹頂 Hyperloop 真空港（Dubai Hyperloop Oasis）',
      subtitle: '伊斯蘭星紋光柵穹頂 · 1,200 km/h 沙漠高架真空管',
      img: 'assets/v26/stations/station_dubai_hyperloop_oasis.webp',
      specs: ['1,200 km/h 真空管', '太陽能自給 100%', '海灣超高速走廊'],
      history: '矗立於阿拉伯金色沙海與波斯灣沿岸之間的旗艦真空管總站，串聯阿布達比、利雅德與多哈，徹底改寫中東沙漠城際通勤時間尺度。',
      craft: '鏡面金屬星紋穹頂靈感源自傳統阿拉伯 Mashrabiya 窗格，兼顧高效率遮陽與光伏發電；兩條高架透明真空管道筆直伸向地平線，實現全自動密封對接。',
      story: '日落前半小時走上高架觀景連廊，金色星紋投影灑滿大廳地面，窗外沙丘曲線與高速膠囊車廂構成最具科幻張力的中東新地標。',
      tip: '📷 建築師私藏機位：日落前半小時從高架觀景連廊拍攝，金色星紋投影與沙丘曲線最具科幻張力。',
      aliases: ['dxb', 'dubai', '杜拜', '迪拜']
    },
    w_neo: {
      badge: '🇸🇦 未來新城 · 沙漠鏡面高架磁浮總站',
      title: 'NEOM 鏡面線城磁浮總站（NEOM Maglev Hub）',
      subtitle: '紅海沿岸零碳垂直樞紐 · 600 km/h 跨沙漠磁浮干線',
      img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
      specs: ['零碳太陽能供電', '鏡面幕牆建築', '中東歐亞陸橋節點'],
      history: '為連接紅海沿岸未來新城與歐亞大陸橋而建的超現代磁浮總站，以全鏡面幾何立面與沙漠景觀融為一體。',
      craft: '車站將高鐵月台、垂直生態花園與太陽能儲能塔整合於同一中軸結構內，採用無接觸超導磁浮導軌與全自動無人駕駛調度。',
      story: '當夜幕低垂、沙漠星空亮起時，車站內部的暖金光帶在鏡面外牆反射出無限延伸的科幻長廊，成為跨洲旅人最難忘的中途站。',
      tip: '📷 建築師私藏機位：傍晚藍調時刻站在南側觀景平台，能拍出沙漠餘暉與磁浮導軌光跡的強烈對比。',
      aliases: ['neo', 'neom', 'ruh', 'w_ruh', '利雅德', '新未來城']
    }
  };

  // Map V26 upgrades onto existing V17 ICONIC_STATIONS keys so EVERY view gets the newest high-res art & rich copy
  const V26_TO_V17_STATION_UPGRADES = {
    st_tokyo: { key: 'w_tyo', aliases: ['tyo', 'tokyo', '東京'] },
    st_hk: { key: 'w_hk', aliases: ['hk', 'hk_west', '香港', '西九龍'] },
    st_paris: { key: 'w_par', aliases: ['par', 'paris', '巴黎'] },
    st_zurich: { key: 'w_zur', aliases: ['zur', 'zurich', '蘇黎世'] },
    st_sg: { key: 'w_sin', aliases: ['sin', 'sg', '新加坡'] },
    st_dubai: { key: 'w_dxb', aliases: ['dxb', 'dubai', '杜拜', '迪拜'] }
  };

  // Alias map so regional maps (hk, tyo, kyo, osa, spk, par, lon, zur, etc.) ALWAYS resolve to their iconic station!
  const STATION_ALIASES = {
    w_hk: ['hk', '香港', '西九龍'],
    w_tyo: ['tyo', '東京'],
    w_kyo: ['kyo', '京都'],
    w_osa: ['osa', '大阪', '新大阪'],
    w_spk: ['spk', '札幌'],
    w_tpe: ['tpe', '台北'],
    w_par: ['par', '巴黎'],
    w_lon: ['lon', '倫敦'],
    w_vce: ['vce', '威尼斯'],
    w_bjs: ['bjs', 'pek', '北京'],
    w_zur: ['zur', '蘇黎世'],
    w_ist: ['ist', '伊斯坦堡'],
    w_nyc: ['nyc', '紐約'],
    w_skd: ['skd', '撒馬爾罕'],
    w_pet: ['pet', '佩特拉'],
    w_cuz: ['cuz', '庫斯科', '馬丘比丘'],
    w_sin: ['sin', 'sg', '新加坡'],
    w_dxb: ['dxb', '杜拜', '迪拜'],
    w_neo: ['neo', 'neom', '新未來城']
  };

  // Extra V22 futuristic foods to merge into the single global food catalog
  const EXTRA_FUTURE_FOODS = [
    {
      id: 'v22_hk_dimsum',
      region: 'east_asia',
      regionLabel: '🌏 東亞',
      station: '香港西九龍 · 商務頭等餐車',
      title: '高鐵限定「維港竹籠點心懷石餐盒」',
      sub: '蝦餃燒賣叉燒酥 · 恆溫竹籠蒸汽盒',
      price: '$26',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      desc: '專為廣深港高鐵與跨國頭等車廂研發的現代竹籠點心盒：內藏微量蒸汽恆溫層，令水晶蝦餃、蟹籽燒賣與酥皮叉燒包在時速 350 公里下依然保持酒樓剛出籠的彈牙口感。',
      tip: '💡 賞味貼士：配搭車廂現沖一壺陳年普洱或壽眉，窗外正掠過珠江口與南嶺群山。',
      cityRegex: /香港|西九龍|廣州|深圳|珠海|澳門|hk|gz|sz/i
    },
    {
      id: 'v22_maglev_molecular',
      region: 'europe',
      regionLabel: '🚀 未來磁浮',
      station: '超導磁浮與 Hyperloop 頭等艙',
      title: '星際分子料理「零壓磁浮精釀便當」',
      sub: '低溫慢煮和牛肉 · 液態氮柚子泡沫 · 磁浮限定',
      price: '$48',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      desc: '由米芝蓮主廚為時速 600–1,200 公里磁浮及真空管頭等客艙量身設計的現代餐盒：採用恆溫磁吸餐盤防止微震滑動，將低溫慢煮和牛、松露蒸蛋與清爽柚子泡沫濃縮於極簡美學食盒中。',
      tip: '💡 賞味貼士：開行磁浮或 Hyperloop 路線時於頭等艙自動供應，亦可於總站貴賓室預訂。',
      cityRegex: /磁浮|超迴路|hyperloop|maglev|neom|w_neo/i
    }
  ];

  // Unified Fallback / Normalization Helper so NO entry ever has empty history/craft/story/img
  function normalizeStationEntry(key, raw) {
    const e = Object.assign({}, raw);
    e.id = e.id || key;
    e.img = e.img || 'assets/stations/style_china_hsr.webp';
    e.badge = e.badge || '🏛️ 世界地標鐵路名站';
    e.title = e.title || '國際高速鐵路樞紐';
    e.subtitle = e.subtitle || e.sub || '世界級高速鐵路與城市門戶建築';
    e.history = e.history || e.desc || `${e.title}是區域高速鐵路與跨國列車的核心樞紐，見證鐵道工程與城市美學的演進。`;
    e.craft = e.craft || e.tip || `採用大跨度採光屋頂與高效率立體換乘流線設計，兼顧百年城市地標氣派與現代高密度客流調度需求。`;
    e.story = e.story || e.desc || `走進${e.title}的月台大堂，抬頭即可感受光影、鋼構與列車進站交織而成的鐵道儀式感。`;
    e.specs = Array.isArray(e.specs) && e.specs.length ? e.specs : ['高速鐵路樞紐', '地標建築考據', '全網通車核心'];
    e.tip = e.tip || `📷 旅人小貼士：建議於開車前 30 分鐘抵達車站大堂，細細欣賞穹頂光影與月台列車風景。`;
    e.aliases = Array.from(new Set([...(e.aliases || []), ...(STATION_ALIASES[key] || []), key, key.replace(/^w_/, '')]));
    return e;
  }

  function normalizeFoodEntry(raw, idx) {
    const e = Object.assign({}, raw);
    e.id = e.id || ('food_' + idx);
    e.img = e.img || 'assets/foods/food_style_japan.webp';
    e.title = e.title || '沿線特色火車便當';
    e.station = e.station || e.subtitle || '沿線車站與餐車限定';
    e.sub = e.sub || e.subtitle || '精選在地食材 · 月台熱賣';
    e.region = e.region || 'east_asia';
    e.regionLabel = e.regionLabel || ({
      east_asia: '🌏 東亞',
      europe: '🌍 歐洲',
      americas: '🌎 美洲',
      mena_africa: '🌍 中東／非洲',
      se_asia: '🌏 東南亞／南亞'
    }[e.region] || '🌐 環球');
    e.price = e.price || '$16';
    e.desc = e.desc || e.history || e.story || `這款「${e.title}」選用當地時令食材精心烹調，是旅人搭乘高速列車途經此地必嚐的經典駅弁風味。`;
    e.tip = e.tip || (e.craft ? `💡 賞味貼士：${e.craft}` : '💡 賞味貼士：建議於開車前 15 分鐘在月台老店購入，配搭窗外風景趁熱享用。');
    e.history = e.history || e.desc;
    e.craft = e.craft || e.tip.replace(/^💡\s*賞味貼士：/, '');
    e.story = e.story || `隨高速鐵路與跨洲磁浮網絡串聯各地，「${e.title}」已成為《ORBIT 軌道風物誌》與旅人社群熱議的必吃鐵道名物。`;
    e.badge = e.badge || `🍱 ${e.regionLabel} 鐵道名物`;
    e.subtitle = e.subtitle || `${e.station} · ${e.sub}`;
    return e;
  }

  /* ------------------------------------------------------------------------
     2. Build Single Source of Truth (window.V28_UNIFIED_DB)
     ------------------------------------------------------------------------ */
  const UNIFIED_DB = {
    foods: [],
    stations: [],
    regionalStyles: [],
    cabins: [],
    fleetAndScenery: [],
    ready: false
  };

  function buildUnifiedDatabase() {
    const v17 = window.V17_ENCYCLOPEDIA || { ICONIC_STATIONS: {}, REGIONAL_STATIONS: {}, REAL_EKIBEN: {} };
    const v24 = window.V24_MAGAZINE_SOCIAL || {};
    const v26 = window.V26_ARCH_CABINS || {};

    // --- A. Unify Iconic Stations (V17 + V26 upgrades + Extra Singapore/Dubai/NEOM) ---
    const stationMap = {};
    Object.entries(v17.ICONIC_STATIONS || {}).forEach(([k, val]) => {
      stationMap[k] = normalizeStationEntry(k, val);
    });
    Object.entries(EXTRA_STATIONS).forEach(([k, val]) => {
      stationMap[k] = normalizeStationEntry(k, val);
    });
    (v26.stations || []).forEach(st => {
      const mapping = V26_TO_V17_STATION_UPGRADES[st.id];
      const key = mapping ? mapping.key : st.id;
      const existing = stationMap[key] || {};
      stationMap[key] = normalizeStationEntry(key, {
        ...existing,
        id: key,
        v26Id: st.id,
        badge: st.badge || existing.badge,
        title: st.title || existing.title,
        subtitle: st.sub || existing.subtitle,
        img: st.img || existing.img,
        specs: st.specs || existing.specs,
        history: existing.history || st.desc,
        craft: st.desc || existing.craft,
        story: existing.story ? `${st.desc} ${existing.story}` : st.desc,
        tip: st.tip || existing.tip,
        aliases: [...(existing.aliases || []), ...(mapping ? mapping.aliases : [])]
      });
    });

    // Write back into V17_ENCYCLOPEDIA.ICONIC_STATIONS so V18/V17/Portal are 100% synced!
    if (v17.ICONIC_STATIONS) {
      Object.entries(stationMap).forEach(([k, v]) => {
        v17.ICONIC_STATIONS[k] = v;
      });
    }
    UNIFIED_DB.stations = Object.values(stationMap);
    UNIFIED_DB.regionalStyles = Object.entries(v17.REGIONAL_STATIONS || {}).map(([k, v]) =>
      normalizeStationEntry('reg_' + k, { ...v, isRegional: true })
    );

    // --- B. Unify Global Foods (V24 22 dishes + V17 7 real ekiben + V22 2 future foods, deduplicated) ---
    const foodList = [];
    const seenImgs = new Set();
    const seenKeys = new Set();

    function pushFood(raw, idx) {
      const item = normalizeFoodEntry(raw, idx);
      const normImg = (item.img || '').split('?')[0];
      if (seenKeys.has(item.id) || (normImg && seenImgs.has(normImg))) return;
      seenKeys.add(item.id);
      if (normImg) seenImgs.add(normImg);
      foodList.push(item);
    }

    // 1) V24 22 bespoke global foods first (highest visual quality)
    (v24.foods || []).forEach((f, i) => pushFood(f, i));

    // 2) V17 7 real ekiben (mapped cleanly with regions & cityRegex)
    const v17FoodMeta = {
      yokohama_shumai: { region: 'east_asia', regionLabel: '🌏 東亞', station: '橫濱／新橫濱站', price: '$12', cityRegex: /橫濱|yok|w_yok|燒賣便當/i },
      akashi_tako: { region: 'east_asia', regionLabel: '🌏 東亞', station: '神戶／西明石站', price: '$14', cityRegex: /神戶|明石|kob|w_ukb|章魚/i },
      taiwan_pork: { region: 'east_asia', regionLabel: '🌏 東亞', station: '台北車站 · 台鐵便當本舖', price: '$8', cityRegex: /台北|高雄|台中|tpe|w_tpe|滷排骨/i },
      sendai_gyutan: { region: 'east_asia', regionLabel: '🌏 東亞', station: '仙台站 · 東北新幹線', price: '$17', cityRegex: /仙台|sdj|w_sdj|牛舌/i },
      sapporo_kaisen: { region: 'east_asia', regionLabel: '🌏 東亞', station: '札幌站 · 北海道新幹線', price: '$20', cityRegex: /札幌|函館|spk|hkd|w_spk|海鮮丼/i },
      hk_roast: { region: 'east_asia', regionLabel: '🌏 東亞', station: '香港西九龍／廣州南站', price: '$15', cityRegex: /香港|西九龍|廣州|佛山|東莞|hk|gz|叉燒|燒味/i },
      samarkand_plov: { region: 'mena_africa', regionLabel: '🌍 中東／中亞', station: '撒馬爾罕 · 絲路高鐵', price: '$13', cityRegex: /撒馬爾罕|布哈拉|塔什干|skd|w_skd|手抓飯/i }
    };
    Object.entries(v17.REAL_EKIBEN || {}).forEach(([k, val], i) => {
      const meta = v17FoodMeta[k] || {};
      pushFood({
        id: 'v17_' + k,
        ...meta,
        title: val.title,
        sub: val.subtitle,
        img: val.img,
        desc: val.history,
        history: val.history,
        craft: val.craft,
        story: val.story,
        tip: val.craft ? `💡 賞味貼士：${val.craft}` : undefined
      }, 100 + i);
    });

    // 3) V22 futuristic foods
    EXTRA_FUTURE_FOODS.forEach((f, i) => pushFood(f, 200 + i));

    // Write back into V17_ENCYCLOPEDIA.REAL_EKIBEN so V18/Portal Encyclopedia shows ALL 30+ foods too!
    if (v17.REAL_EKIBEN) {
      foodList.forEach(f => {
        const key = f.id.replace(/^v17_/, '');
        if (!v17.REAL_EKIBEN[key]) {
          v17.REAL_EKIBEN[key] = {
            title: f.title,
            subtitle: f.subtitle,
            badge: f.badge,
            img: f.img,
            history: f.history,
            craft: f.craft,
            story: f.story
          };
        }
      });
    }
    UNIFIED_DB.foods = foodList;

    // --- C. Unify Cabins & Future Fleet (V26 6 cabins + V22 10 trains/cabins/scenery) ---
    UNIFIED_DB.cabins = (v26.cabins || []).map(c => ({
      ...c,
      cat: 'cabin',
      specs: c.specs || ['旗艦頭等艙', '全景觀景窗']
    }));

    UNIFIED_DB.fleetAndScenery = [
      { id: 'tr_tr09', cat: 'train', badge: '🇩🇪 德國 · 500 km/h 常導磁浮', title: 'Transrapid TR-09 跨歐磁浮', sub: '高架導軌靜音飛馳 · 歐洲高速走廊', specs: ['500 km/h', '零輪軌磨耗', '2028 商轉'], img: 'assets/v22/trains/tr09_maglev.webp', desc: '承襲德國電磁懸浮工程精髓的新世代城際磁浮列車，具備極高爬坡能力與低噪音優勢，輕鬆穿越阿爾卑斯與中歐丘陵。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 500 } },
      { id: 'tr_eurox', cat: 'train', badge: '🇪🇺 歐亞 · 650 km/h 超導磁浮', title: 'Euro-Maglev X 跨洲旗艦', sub: '流線氣動車頭 · 低阻真空降噪', specs: ['650 km/h', '雙層全景艙', '歐亞幹線'], img: 'assets/v22/trains/euro_maglev_x.webp', desc: '為巴黎—伊斯坦堡—北京超長距客運設計的超導磁浮旗艦，將跨洲飛行時間壓縮至陸路高鐵級別，同時碳排放僅為民航的十分之一。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'scifi_skybridge', demoSpeed: 650 } },
      { id: 'tr_tflight', cat: 'train', badge: '🇨🇳 中國 · 1,000 km/h 高速飛車', title: 'T-Flight 1000 低真空磁浮飛車', sub: '低氣壓管道 · 超音速級陸地巡航', specs: ['1,000 km/h', '低真空管道', '2035 紀元'], img: 'assets/v22/trains/tflight_1000.webp', desc: '將超導磁浮與低真空管道結合的「貼地飛行」革命性列車，從香港西九龍直達北京只需 2.5 小時，徹底改寫洲際商務版圖。', cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'hyperloop_tube', demoSpeed: 1000 } },
      { id: 'tr_hyper1200', cat: 'train', badge: '🚀 全球 · 1,200 km/h 終極超迴路', title: 'Hyperloop 1200 洲際真空膠囊', sub: '近音速跨洲網路 · 全自動 AI 調度', specs: ['1,200 km/h', '零空氣阻力', '未來紀元旗艦'], img: 'assets/v22/trains/hyperloop_1200.webp', desc: '全線採用太陽能驅動與磁力直線電機推進的終極真空膠囊系統，讓倫敦、東京、紐約與新加坡進入同日生活圈。', cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'neon_tokyo', demoSpeed: 1200 } },
      { id: 'sc_megacity', cat: 'scenery', badge: '🌃 實時窗景 · 未來巨型都會', title: '霓虹超高速跨海高架都會景觀', sub: '磁浮車廂全景窗 · 夜間模式', specs: ['實時視差捲動', '可於車廂窗體驗'], img: 'assets/v22/scenery/scenery_cyber_megacity.webp', desc: '列車以時速 600 公里掠過燈火通明的未來海灣都會天際線，高架磁浮橋樑與摩天玻璃幕牆交織出震撼夜景。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'neon_tokyo', demoSpeed: 600 } },
      { id: 'sc_skybridge', cat: 'scenery', badge: '🌉 實時窗景 · 雲端跨海大橋', title: '雲海之上的斜張磁浮跨海天橋', sub: '高空平流層晨曦 · 全景車窗', specs: ['實時視差捲動', '跨海幹線專屬'], img: 'assets/v22/scenery/scenery_scifi_skybridge.webp', desc: '橫越海峽的巨型懸索磁浮天橋穿過翻湧雲海，清晨陽光灑在銀白車廂上，帶來宛如在雲端滑行的視覺奇觀。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'scifi_skybridge', demoSpeed: 550 } },
      { id: 'sc_desert', cat: 'scenery', badge: '🏜️ 實時窗景 · 絲路金色沙海', title: '新絲綢之路沙漠太陽能磁浮走廊', sub: '中亞／中東高速幹線 · 日落光影', specs: ['實時視差捲動', '絲路幹線專屬'], img: 'assets/v22/scenery/scenery_silk_desert.webp', desc: '筆直的太陽能遮陽高架軌道橫貫無垠沙海與綠洲古城，將古老絲綢之路轉化為潔淨高效的洲際高速大動脈。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'silk_desert', demoSpeed: 600 } }
    ];

    UNIFIED_DB.ready = true;
  }

  /* ------------------------------------------------------------------------
     3. Patch Global Lookup Functions (Zero ID Mismatch, Zero Missing Art)
     ------------------------------------------------------------------------ */
  function patchGlobalLookups() {
    if (window.__v28LookupsPatched) return;
    window.__v28LookupsPatched = true;

    const prevStationFn = window.getStationVisualForCity;
    window.getStationVisualForCity = function (city) {
      if (city && UNIFIED_DB.stations.length) {
        const cid = String(city.id || '').toLowerCase();
        const cname = String(city.name || '');
        const hit = UNIFIED_DB.stations.find(st =>
          st.id.toLowerCase() === cid ||
          st.id.toLowerCase() === 'w_' + cid ||
          (st.aliases || []).some(a => {
            const al = String(a).toLowerCase();
            return al === cid || (al.length >= 2 && cname.includes(a));
          })
        );
        if (hit) return { ...hit, isIconic: true };
      }
      return typeof prevStationFn === 'function' ? prevStationFn(city) : (UNIFIED_DB.regionalStyles[0] || null);
    };

    const prevFoodFn = window.getEkibenEntryForCity;
    window.getEkibenEntryForCity = function (city) {
      if (city && UNIFIED_DB.foods.length) {
        const key = `${city.id || ''} ${city.name || ''} ${city.ekiben || ''}`;
        const hit = UNIFIED_DB.foods.find(f => f.cityRegex && f.cityRegex.test(key));
        if (hit) {
          return {
            title: hit.title,
            subtitle: `${hit.station} · ${hit.sub}`,
            badge: hit.badge,
            img: hit.img,
            history: hit.history,
            craft: hit.craft,
            story: hit.story
          };
        }
      }
      return typeof prevFoodFn === 'function' ? prevFoodFn(city) : (UNIFIED_DB.foods[0] || null);
    };
  }

  /* ------------------------------------------------------------------------
     4. Unified Full-Article Reader Modal (Works for Food, Station, Cabin)
     ------------------------------------------------------------------------ */
  function ensureReaderModal() {
    let m = document.getElementById('v28-reader-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v28-reader-modal';
    m.innerHTML = `
      <div class="v28-reader-shell" role="dialog" aria-label="詳細圖文鑑賞">
        <div class="v28-reader-hero">
          <img id="v28-r-img" src="" alt="" />
          <button type="button" class="v28-reader-close" id="v28-r-close" title="關閉">✕</button>
        </div>
        <div class="v28-reader-content">
          <div id="v28-r-badge" style="font-size:12px;font-weight:700;color:#38bdf8;"></div>
          <div id="v28-r-title" style="font-size:20px;font-weight:800;color:#f8fafc;line-height:1.3;"></div>
          <div id="v28-r-sub" style="font-size:13px;color:#94a3b8;"></div>
          <div id="v28-r-specs" class="v28-spec-row"></div>
          <div class="v28-reader-grid" id="v28-r-grid"></div>
          <div id="v28-r-tip" class="v28-card-tip" style="display:none;"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v28-r-close').addEventListener('click', () => m.classList.remove('open'));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function openUnifiedReader(item) {
    if (!item) return;
    const m = ensureReaderModal();
    m.querySelector('#v28-r-img').src = item.img || '';
    m.querySelector('#v28-r-img').alt = item.title || '';
    m.querySelector('#v28-r-badge').textContent = item.badge || '📖 軌道風物總圖鑑';
    m.querySelector('#v28-r-title').textContent = item.title || '';
    m.querySelector('#v28-r-sub').textContent = item.subtitle || item.sub || '';
    const specs = item.specs || (item.price ? [item.regionLabel || '環球名物', `參考價 ${item.price}`] : []);
    m.querySelector('#v28-r-specs').innerHTML = specs.map(s => `<span class="v28-spec-tag">${escHtml(s)}</span>`).join('');

    const sec1 = item.history || item.desc || '';
    const sec2 = item.craft || (item.tip ? item.tip.replace(/^[💡📷✨]\s*[^：:]+[：:]/, '') : '') || '';
    const sec3 = item.story || item.desc || '';
    m.querySelector('#v28-r-grid').innerHTML = `
      <div class="v28-reader-box"><h4>🏛️ 背景與特色</h4><p>${escHtml(sec1)}</p></div>
      <div class="v28-reader-box"><h4>⚙️ 工藝與亮點</h4><p>${escHtml(sec2 || sec1)}</p></div>
      <div class="v28-reader-box" style="grid-column:1/-1;"><h4>✨ 鐵道文化與旅人視角</h4><p>${escHtml(sec3)}</p></div>`;

    const tipEl = m.querySelector('#v28-r-tip');
    if (item.tip) {
      tipEl.textContent = item.tip;
      tipEl.style.display = 'block';
    } else {
      tipEl.style.display = 'none';
    }
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     5. Upgrade #v24-modal into the Single Unified Hub (6 Complete Tabs)
     ------------------------------------------------------------------------ */
  const v28UiState = {
    stationFilter: 'iconic', // 'iconic' | 'regional' | 'all'
    fleetFilter: 'all',      // 'all' | 'cabin' | 'train' | 'scenery'
    foodRegion: 'all',
    activeV28Tab: null       // 'stations' | 'fleet' | 'foods_all' | null
  };

  function renderUnifiedStationsTab(body) {
    const iconic = UNIFIED_DB.stations;
    const regional = UNIFIED_DB.regionalStyles;
    const list = v28UiState.stationFilter === 'iconic'
      ? iconic
      : v28UiState.stationFilter === 'regional'
        ? regional
        : [...iconic, ...regional];

    body.innerHTML = `
      <div class="v28-wrap">
        <div class="v28-banner">
          <div>
            <div class="v28-banner-title">🏛️ 全球地標車站建築與區域風格總館</div>
            <div class="v28-banner-sub">已整合 V17 全部世界名站、V22 未來磁浮總站與 V26 高清建築專刊，點擊任意卡片可展開完整大圖與三段式考據。</div>
          </div>
          <div class="v28-count-pill">共收錄 ${iconic.length} 座地標名站 ＋ ${regional.length} 種區域風格</div>
        </div>
        <div class="v28-filter-row">
          <button type="button" class="v28-fpill${v28UiState.stationFilter === 'iconic' ? ' active' : ''}" data-stf="iconic">🏛️ 世界地標名站 (${iconic.length})</button>
          <button type="button" class="v28-fpill${v28UiState.stationFilter === 'regional' ? ' active' : ''}" data-stf="regional">🗺️ 區域建築風格 (${regional.length})</button>
          <button type="button" class="v28-fpill${v28UiState.stationFilter === 'all' ? ' active' : ''}" data-stf="all">✨ 全部建築 (${iconic.length + regional.length})</button>
        </div>
        <div class="v28-grid">
          ${list.map((st, idx) => `
            <article class="v28-card">
              <div class="v28-card-media" data-v28-open-st="${idx}">
                <img src="${escHtml(st.img)}" alt="${escHtml(st.title)}" loading="lazy" />
                <span class="v28-card-badge">${escHtml(st.badge)}</span>
              </div>
              <div class="v28-card-body">
                <div class="v28-card-title">${escHtml(st.title)}</div>
                <div class="v28-card-sub">${escHtml(st.subtitle)}</div>
                <div class="v28-spec-row">${(st.specs || []).slice(0, 3).map(sp => `<span class="v28-spec-tag">${escHtml(sp)}</span>`).join('')}</div>
                <div class="v28-card-desc">${escHtml(st.history)}</div>
                <div class="v28-card-tip">${escHtml(st.tip)}</div>
                <div class="v28-card-actions">
                  <button type="button" class="v28-btn primary" data-v28-open-st="${idx}">📖 展開高清大圖與全文考據</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-stf]').forEach(btn => {
      btn.addEventListener('click', () => {
        v28UiState.stationFilter = btn.getAttribute('data-stf');
        renderUnifiedStationsTab(body);
      });
    });
    body.querySelectorAll('[data-v28-open-st]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-v28-open-st'));
        if (list[idx]) openUnifiedReader(list[idx]);
      });
    });
  }

  function renderUnifiedFleetTab(body) {
    const all = [...UNIFIED_DB.cabins, ...UNIFIED_DB.fleetAndScenery];
    const list = v28UiState.fleetFilter === 'all' ? all : all.filter(x => x.cat === v28UiState.fleetFilter);

    body.innerHTML = `
      <div class="v28-wrap">
        <div class="v28-banner" style="background:linear-gradient(135deg,rgba(49,46,129,0.92),rgba(15,23,42,0.92));border-color:rgba(167,139,250,0.35);">
          <div>
            <div class="v28-banner-title">🛋️ 頭等車廂美學、乘務制服與未來磁浮車隊總覽</div>
            <div class="v28-banner-sub">已整合 V26 奢華頭等車廂誌與 V22 磁浮／Hyperloop 未來圖鑑，支援一鍵跳入 16:9 實時車廂全景窗體驗。</div>
          </div>
          <div class="v28-count-pill">共收錄 ${all.length} 幅高清設計與車隊檔案</div>
        </div>
        <div class="v28-filter-row">
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'all' ? ' active' : ''}" data-flf="all">✨ 全部收錄 (${all.length})</button>
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'cabin' ? ' active' : ''}" data-flf="cabin">🛋️ 頭等車廂與乘務 (${UNIFIED_DB.cabins.length})</button>
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'train' ? ' active' : ''}" data-flf="train">🚀 磁浮與超迴路車隊 (4)</button>
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'scenery' ? ' active' : ''}" data-flf="scenery">🪟 未來實時窗景 (3)</button>
        </div>
        <div class="v28-grid">
          ${list.map((it, idx) => `
            <article class="v28-card">
              <div class="v28-card-media" data-v28-open-fl="${idx}">
                <img src="${escHtml(it.img)}" alt="${escHtml(it.title)}" loading="lazy" />
                <span class="v28-card-badge">${escHtml(it.badge)}</span>
              </div>
              <div class="v28-card-body">
                <div class="v28-card-title">${escHtml(it.title)}</div>
                <div class="v28-card-sub">${escHtml(it.sub)}</div>
                <div class="v28-spec-row">${(it.specs || []).map(sp => `<span class="v28-spec-tag">${escHtml(sp)}</span>`).join('')}</div>
                <div class="v28-card-desc">${escHtml(it.desc)}</div>
                ${it.tip ? `<div class="v28-card-tip">${escHtml(it.tip)}</div>` : ''}
                <div class="v28-card-actions">
                  <button type="button" class="v28-btn" data-v28-open-fl="${idx}">🔍 放大鑑賞</button>
                  ${it.cabinDemo ? `<button type="button" class="v28-btn primary" data-v28-cinema="${idx}">🪟 進入此車廂實景窗</button>` : ''}
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-flf]').forEach(btn => {
      btn.addEventListener('click', () => {
        v28UiState.fleetFilter = btn.getAttribute('data-flf');
        renderUnifiedFleetTab(body);
      });
    });
    body.querySelectorAll('[data-v28-open-fl]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-v28-open-fl'));
        if (list[idx]) openUnifiedReader(list[idx]);
      });
    });
    body.querySelectorAll('[data-v28-cinema]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-v28-cinema'));
        const item = list[idx];
        const m = document.getElementById('v24-modal');
        if (m) m.classList.remove('open');
        if (item && item.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
          window.V22_HYPERLOOP.openCinema({ ...item.cabinDemo, forceDemo: true });
        }
      });
    });
  }

  function renderUnifiedFoodsTab(body) {
    const all = UNIFIED_DB.foods;
    const list = v28UiState.foodRegion === 'all' ? all : all.filter(f => f.region === v28UiState.foodRegion);

    body.innerHTML = `
      <div class="v28-wrap">
        <div class="v28-banner" style="background:linear-gradient(135deg,rgba(146,64,14,0.88),rgba(15,23,42,0.92));border-color:rgba(251,191,36,0.35);">
          <div>
            <div class="v28-banner-title">🍱 全球鐵道美食與駅弁完整總錄</div>
            <div class="v28-banner-sub">已統一整合 V24 環球名物、V17 經典真實駅弁與 V22 磁浮未來餐飲，全數具備高清配圖與完整典故，零缺圖零缺字。</div>
          </div>
          <div class="v28-count-pill">完整收錄 ${all.length} 款全球美食</div>
        </div>
        <div class="v28-filter-row">
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'all' ? ' active' : ''}" data-fr="all">🌐 全部美食 (${all.length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'east_asia' ? ' active' : ''}" data-fr="east_asia">🌏 東亞 (${all.filter(x => x.region === 'east_asia').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'europe' ? ' active' : ''}" data-fr="europe">🌍 歐洲與磁浮 (${all.filter(x => x.region === 'europe').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'se_asia' ? ' active' : ''}" data-fr="se_asia">🌴 東南亞／南亞 (${all.filter(x => x.region === 'se_asia').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'americas' ? ' active' : ''}" data-fr="americas">🌎 美洲 (${all.filter(x => x.region === 'americas').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'mena_africa' ? ' active' : ''}" data-fr="mena_africa">🏜️ 中東／中亞／非洲 (${all.filter(x => x.region === 'mena_africa').length})</button>
        </div>
        <div class="v28-grid">
          ${list.map((f, idx) => `
            <article class="v28-card">
              <div class="v28-card-media" data-v28-open-fd="${idx}">
                <img src="${escHtml(f.img)}" alt="${escHtml(f.title)}" loading="lazy" />
                <span class="v28-card-badge">${escHtml(f.regionLabel)} · ${escHtml(f.price)}</span>
              </div>
              <div class="v28-card-body">
                <div class="v28-card-title">${escHtml(f.title)}</div>
                <div class="v28-card-sub">${escHtml(f.station)} · ${escHtml(f.sub)}</div>
                <div class="v28-card-desc">${escHtml(f.desc)}</div>
                <div class="v28-card-tip">${escHtml(f.tip)}</div>
                <div class="v28-card-actions">
                  <button type="button" class="v28-btn primary" data-v28-open-fd="${idx}">📖 閱讀完整典故與大圖</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-fr]').forEach(btn => {
      btn.addEventListener('click', () => {
        v28UiState.foodRegion = btn.getAttribute('data-fr');
        renderUnifiedFoodsTab(body);
      });
    });
    body.querySelectorAll('[data-v28-open-fd]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-v28-open-fd'));
        if (list[idx]) openUnifiedReader(list[idx]);
      });
    });
  }

  function clearV28ActiveTabs() {
    document.querySelectorAll('#v24-modal .v28-extra-tab').forEach(b => {
      b.classList.remove('active', 'arch-active', 'fleet-active');
    });
    v28UiState.activeV28Tab = null;
  }

  function activateV28Tab(tabKey) {
    const modal = document.getElementById('v24-modal');
    const body = document.getElementById('v24-body');
    if (!modal || !body) return;
    v28UiState.activeV28Tab = tabKey;
    modal.querySelectorAll('[data-v24tab]').forEach(b => b.classList.remove('active', 'social-active', 'stamp-active', 'quest-active'));
    modal.querySelectorAll('.v28-extra-tab').forEach(b => {
      const k = b.getAttribute('data-v28tab');
      b.classList.remove('active', 'arch-active', 'fleet-active');
      if (k === tabKey) {
        if (k === 'stations') b.classList.add('arch-active');
        else if (k === 'fleet') b.classList.add('fleet-active');
        else b.classList.add('active');
      }
    });
    if (tabKey === 'stations') renderUnifiedStationsTab(body);
    else if (tabKey === 'fleet') renderUnifiedFleetTab(body);
    else if (tabKey === 'foods_all') renderUnifiedFoodsTab(body);
  }

  function enhanceV24ModalToUnifiedHub() {
    const modal = document.getElementById('v24-modal');
    if (!modal) return;
    const tabsWrap = modal.querySelector('.v24-tabs');
    if (!tabsWrap || tabsWrap.dataset.v28Upgraded === '1') return;
    tabsWrap.dataset.v28Upgraded = '1';

    // Update existing button label to clearly reflect unified hub
    const magBtn = document.getElementById('v24-hdr-mag-btn');
    if (magBtn) {
      magBtn.innerHTML = '📰 月刊與總圖鑑';
      magBtn.title = '《ORBIT 軌道風物誌》統一總館：月刊專題、30+全球美食、19座地標車站、車廂與未來車隊';
    }

    // Add 3 unified tabs right after "官方月刊"
    const firstTab = tabsWrap.querySelector('[data-v24tab="magazine"]');
    const extraDefs = [
      { key: 'foods_all', label: `🍱 美食總錄 (${UNIFIED_DB.foods.length})` },
      { key: 'stations', label: `🏛️ 地標車站 (${UNIFIED_DB.stations.length})` },
      { key: 'fleet', label: `🛋️ 車廂與車隊 (${UNIFIED_DB.cabins.length + UNIFIED_DB.fleetAndScenery.length})` }
    ];

    let anchor = firstTab;
    extraDefs.forEach(def => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v24-tab v28-extra-tab';
      btn.setAttribute('data-v28tab', def.key);
      btn.textContent = def.label;
      btn.addEventListener('click', () => activateV28Tab(def.key));
      if (anchor && anchor.nextSibling) {
        tabsWrap.insertBefore(btn, anchor.nextSibling);
      } else {
        tabsWrap.appendChild(btn);
      }
      anchor = btn;
    });

    // Clear V28 tab active state when user clicks original V24 tabs
    tabsWrap.querySelectorAll('[data-v24tab]').forEach(origBtn => {
      origBtn.addEventListener('click', () => clearV28ActiveTabs());
    });
  }

  /* ------------------------------------------------------------------------
     6. Redirect Legacy Duplicate Modals (V26 & V22 Gallery) into Unified Hub
     ------------------------------------------------------------------------ */
  function openUnifiedHub(tabKey) {
    if (window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openMagazine) {
      window.V24_MAGAZINE_SOCIAL.openMagazine();
    }
    enhanceV24ModalToUnifiedHub();
    if (tabKey === 'stations' || tabKey === 'fleet' || tabKey === 'foods_all') {
      activateV28Tab(tabKey);
    } else if (tabKey === 'social' && window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openSocial) {
      clearV28ActiveTabs();
      window.V24_MAGAZINE_SOCIAL.openSocial();
    }
  }

  function redirectLegacyApis() {
    if (window.V26_ARCH_CABINS && !window.V26_ARCH_CABINS.__v28Wrapped) {
      window.V26_ARCH_CABINS.openStations = () => openUnifiedHub('stations');
      window.V26_ARCH_CABINS.openCabins = () => openUnifiedHub('fleet');
      window.V26_ARCH_CABINS.openReviews = () => openUnifiedHub('social');
      window.V26_ARCH_CABINS.__v28Wrapped = true;
    }
    if (window.V22_HYPERLOOP && !window.V22_HYPERLOOP.__v28Wrapped) {
      window.V22_HYPERLOOP.openGallery = (cat) => {
        if (cat === 'dining') openUnifiedHub('foods_all');
        else openUnifiedHub('fleet');
      };
      window.V22_HYPERLOOP.__v28Wrapped = true;
    }
  }

  /* ------------------------------------------------------------------------
     7. Sync Right-Panel Station Detail Ekiben Thumbnail with Unified DB
     ------------------------------------------------------------------------ */
  function syncStationDetailThumbnail() {
    const card = document.getElementById('station-detail-card');
    if (!card || typeof window.getEurasiaState !== 'function' || typeof window.getEkibenEntryForCity !== 'function') return;
    const st = window.getEurasiaState();
    if (!st || !st.selectedStationId) return;
    const city = (st.cities || []).find(c => c.id === st.selectedStationId);
    if (!city) return;
    const entry = window.getEkibenEntryForCity(city);
    if (!entry || !entry.img) return;
    const ekBtn = card.querySelector('#btn-unlock-ekiben');
    if (!ekBtn) return;
    const row = ekBtn.parentElement;
    const img = row && row.querySelector('img');
    if (img && img.getAttribute('src') !== entry.img) {
      img.src = entry.img;
      img.alt = entry.title || city.ekiben || '';
    }
  }

  /* ------------------------------------------------------------------------
     8. Boot & Periodic Lightweight Sync
     ------------------------------------------------------------------------ */
  function initV28() {
    buildUnifiedDatabase();
    patchGlobalLookups();
    enhanceV24ModalToUnifiedHub();
    redirectLegacyApis();
    syncStationDetailThumbnail();
  }

  window.V28_UNIFIED_DB = UNIFIED_DB;
  window.openV28UnifiedHub = openUnifiedHub;
  window.openV28Reader = openUnifiedReader;

  // Run after V17, V22, V24, V26 have initialized
  setTimeout(initV28, 1200);
  setTimeout(initV28, 2800);
  setInterval(() => {
    if (!UNIFIED_DB.ready || UNIFIED_DB.foods.length < 25) buildUnifiedDatabase();
    enhanceV24ModalToUnifiedHub();
    redirectLegacyApis();
    syncStationDetailThumbnail();
  }, 3500);
})();
