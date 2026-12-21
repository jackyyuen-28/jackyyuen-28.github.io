/* ==========================================================================
   V24 Official HSR Monthly Magazine《ORBIT 軌道風物誌》& Real-Time Social
   (Threads / Instagram / YouTube Vlog) + 12 World Railway Cuisine Spreads
   assets/v24_magazine_social_food.js
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. 12 New World Railway Cuisine & Ekiben Editorial Entries
     ------------------------------------------------------------------------ */
  const V24_FOOD_CATALOG = [
    {
      id: 'beijing_duck',
      cityRegex: /北京|beijing|w_bj|bj/i,
      region: 'china',
      station: '北京南站 · 京滬／京港高鐵',
      title: '宮廷片皮鴨高鐵尊享漆盒',
      sub: '酥脆鴨皮 · 荷葉春餅 · 甜麵醬 · 茉莉花茶',
      img: 'assets/v24/foods/food_beijing_duck.webp',
      desc: '北京南站高鐵餐飲代表作：將傳統掛爐烤鴨改製為雙層漆器保溫餐盒，上層獨立蒸格鎖住荷葉餅溫熱，配搭青瓜條、京蔥絲與手工甜麵醬。',
      tip: '💡 賞味貼士：開車 15 分鐘內趁微溫捲餅配茉莉花茶，穿越華北平原最寫意。'
    },
    {
      id: 'shanghai_xlb',
      cityRegex: /上海|shanghai|w_sha|sha/i,
      region: 'china',
      station: '上海虹橋站 · 江南高鐵網',
      title: '南翔蟹粉小籠與本幫燻魚便當',
      sub: '現蒸蟹黃湯包 · 濃油赤醬燻魚 · 西湖龍井',
      img: 'assets/v24/foods/food_shanghai_xiaolongbao.webp',
      desc: '虹橋樞紐商務艙限定盒餐，以透氣小竹籠盛載皮薄汁豐的蟹粉小籠包，佐以薑絲鎮江香醋與外酥內潤的上海本幫爆魚。',
      tip: '💡 賞味貼士：先咬開一小口啜飲蟹粉高湯，再配一口清香龍井茶解膩。'
    },
    {
      id: 'xian_roujiamo',
      cityRegex: /西安|xian|w_xa|xa/i,
      region: 'china',
      station: '西安北站 · 絲路高鐵門戶',
      title: '秦韻臘汁肉夾饃與油潑涼皮食盒',
      sub: '白吉饃老滷臘肉 · 秦椒油潑涼皮 · 冰峰橙汁',
      img: 'assets/v24/foods/food_xian_roujiamo.webp',
      desc: '絲綢之路起點最具煙火氣的鐵道套餐：炭火現烤虎背菊花心白吉饃夾滿肥而不膩的老滷臘肉，旁配紅亮油潑涼皮與經典冰峰汽水。',
      tip: '💡 賞味貼士：過秦嶺隧道群前來一口冰涼油潑涼皮，瞬間喚醒旅途精神。'
    },
    {
      id: 'seoul_bibimbap',
      cityRegex: /首爾|漢城|釜山|seoul|busan|w_sel|w_pus/i,
      region: 'eastasia',
      station: '首爾站 KTX · 京釜高速線',
      title: 'KTX 全州韓牛拌飯與御膳便當',
      sub: '炭烤韓牛 · 五色山菜 · 溫泉蛋 · 烘焙大麥茶',
      img: 'assets/v24/foods/food_seoul_bibimbap.webp',
      desc: '韓國高鐵 KTX 頭等艙最受歡迎的韓式漆盒便當（도시락），集齊炭烤韓牛片、菠菜、蕨菜、紅蘿蔔與太陽蛋，拌入全州秘製辣醬香氣四溢。',
      tip: '💡 賞味貼士：趁熱將韓式辣醬與蛋黃均勻拌開，配爽脆泡菜與大麥茶最對味。'
    },
    {
      id: 'bangkok_padthai',
      cityRegex: /曼谷|清邁|bangkok|w_bkk/i,
      region: 'seasia',
      station: '曼谷阿皮瓦中央站 · 泛亞高鐵',
      title: '皇室炭炒虎蝦金邊粉與芒果糯米飯',
      sub: '大頭蝦 Pad Thai · 椰漿甜芒果糯米 · 泰式奶茶',
      img: 'assets/v24/foods/food_bangkok_padthai.webp',
      desc: '以芭蕉葉與手工竹編分隔的熱帶高鐵餐盒，左格是鍋氣十足的虎蝦金邊粉配花生碎與青檸，右格為金黃熟芒果淋上濃郁椰漿糯米飯。',
      tip: '💡 賞味貼士：擠上新鮮青檸汁再搭一口冰鎮泰式奶茶，望住窗外椰林稻田超治癒。'
    },
    {
      id: 'singapore_laksa',
      cityRegex: /新加坡|吉隆坡|singapore|kuala|w_sin|w_kul/i,
      region: 'seasia',
      station: '新加坡星耀生態樞紐 · 新隆磁浮',
      title: '娘惹加東叻沙與海南雞飯頭等席',
      sub: '椰香鮮蝦叻沙 · 嫩滑白斬雞 · 班蘭咖央多士',
      img: 'assets/v24/foods/food_singapore_laksa.webp',
      desc: '新加坡未來空中花園樞紐旗艦餐盒，一次集齊濃郁椰漿加東叻沙、油飯配嫩滑海南雞、炭烤班蘭咖央牛油多士與南洋傳統咖啡（Kopi）。',
      tip: '💡 賞味貼士：加少許參巴辣椒醬提鮮，最後以香脆咖央多士與南洋咖啡作結。'
    },
    {
      id: 'paris_tgv_bistro',
      cityRegex: /巴黎|里昂|馬賽|波爾多|paris|lyon|marseille|w_par|par/i,
      region: 'europe',
      station: '巴黎里昂站 · TGV / Eurostar',
      title: 'TGV 法式餐車：勃艮第紅酒燉牛肉',
      sub: '鑄鐵鍋紅酒燉牛 · 法棍諾曼第牛油 · 布里芝士與馬卡龍',
      img: 'assets/v24/foods/food_paris_tgv_bistro.webp',
      desc: '法國高鐵頭等艙與米芝蓮名廚聯乘的經典法式小館菜單，以迷你鑄鐵鍋慢燉勃艮第牛肉，配外脆內軟法棍、熟成布里芝士及巴黎粉彩馬卡龍。',
      tip: '💡 賞味貼士：列車飛馳過勃艮第葡萄園時舉杯細品，最能感受歐洲鐵道浪漫。'
    },
    {
      id: 'munich_ice_pretzel',
      cityRegex: /慕尼黑|法蘭克福|柏林|漢堡|維也納|munich|berlin|frankfurt|vienna|w_muc|w_ber|w_fra|w_vie/i,
      region: 'europe',
      station: '慕尼黑中央站 · ICE 餐車',
      title: 'ICE 餐車巴伐利亞白腸與黑森林蛋糕',
      sub: '傳統白腸 · 焦香扭結包 · 甜芥末 · 櫻桃黑森林',
      img: 'assets/v24/foods/food_munich_ice_pretzel.webp',
      desc: '德國高鐵 ICE Bordbistro 最具人氣的南德風味套餐：熱湯瓷盅盛載巴伐利亞白腸，搭配微溫扭結包、巴伐利亞甜芥末、小麥啤酒及黑森林櫻桃蛋糕。',
      tip: '💡 賞味貼士：按巴伐利亞傳統「正午之前吃白腸」，記得剝去腸衣再蘸甜芥末。'
    },
    {
      id: 'madrid_ave_paella',
      cityRegex: /馬德里|巴塞隆拿|瓦倫西亞|塞維利亞|madrid|barcelona|w_mad|w_bcn/i,
      region: 'europe',
      station: '馬德里阿托查站 · AVE 頭等',
      title: 'AVE 瓦倫西亞藏紅花海鮮飯與火腿席',
      sub: '藏紅花海鮮燉飯 · 伊比利亞橡果火腿 · 鮮果桑格利亞',
      img: 'assets/v24/foods/food_madrid_ave_paella.webp',
      desc: '西班牙 AVE 頭等車廂的陽光饗宴：迷你鐵鍋呈上金黃藏紅花大蝦青口海鮮飯，旁配薄切橡果級伊比利亞火腿、安達盧西亞橄欖與無酒精果味桑格利亞。',
      tip: '💡 賞味貼士：窗外掠過成片橄欖林時，擠少許鮮檸檬汁在海鮮飯上更添清香。'
    },
    {
      id: 'istanbul_kebab',
      cityRegex: /伊斯坦堡|安卡拉|杜拜|利雅德|開羅|istanbul|dubai|riyadh|cairo|w_ist|w_dxb|w_ruh|w_cai/i,
      region: 'seasia',
      station: '伊斯坦堡博斯普魯斯樞紐 · 歐亞絲路',
      title: '奧斯曼炭烤羊排藏紅花飯與果仁蜜餅',
      sub: '炭烤羊排串 · 藏紅花香飯 · 開心果巴克拉瓦 · 鬱金香紅茶',
      img: 'assets/v24/foods/food_istanbul_kebab_baklava.webp',
      desc: '橫跨歐亞兩洲的絲路高鐵標誌性餐車體驗：炭火慢烤香料羊排鋪於金黃藏紅花飯上，佐以酥脆開心果果仁蜜餅與紅寶石般透亮的土耳其鬱金香杯紅茶。',
      tip: '💡 賞味貼士：黃昏駛過博斯普魯斯海峽時品嚐最絕配，紅茶配蜜餅甜而不膩。'
    },
    {
      id: 'nyc_lobster',
      cityRegex: /紐約|波士頓|華盛頓|芝加哥|三藩市|洛杉磯|多倫多|new york|boston|washington|w_nyc|w_bos|w_was/i,
      region: 'americas',
      station: '紐約賓州站 · Acela 東北走廊',
      title: 'Acela 頭等緬因牛油龍蝦卷與冷萃',
      sub: '溫熱牛油龍蝦布里歐卷 · 手工脆薯片 · 精釀冷萃咖啡',
      img: 'assets/v24/foods/food_nyc_amtrak_lobster.webp',
      desc: '北美東北走廊 Acela 頭等車廂的星級輕食：烤至金黃微脆的牛油布里歐麵包夾滿彈牙緬因龍蝦肉，配撒香蔥融化牛油、手工厚切薯片與冰釀冷萃咖啡。',
      tip: '💡 賞味貼士：秋季沿新英格蘭紅葉海岸線北上波士頓時享用，氛圍感滿分。'
    },
    {
      id: 'sydney_barramundi',
      cityRegex: /悉尼|雪梨|墨爾本|布里斯本|奧克蘭|sydney|melbourne|w_syd|w_mel/i,
      region: 'americas',
      station: '悉尼中央站 · 澳洲東岸高鐵',
      title: '澳洲香煎盲鰽魚與澳白咖啡早午餐',
      sub: '脆皮盲鰽魚 · 牛油果酸種吐司 · 拉花 Flat White',
      img: 'assets/v24/foods/food_sydney_barramundi.webp',
      desc: '南半球海濱高鐵獨有的陽光 Brunch：外皮煎至香脆的澳洲盲鰽魚配檸檬桃金孃時蔬、牛油果酸種麵包，再附上一杯絲滑拉花澳白咖啡（Flat White）。',
      tip: '💡 賞味貼士：列車沿太平洋藍岸懸崖疾馳時，來一杯熱騰騰澳白最能體驗澳洲慢活。'
    }
  ];

  // Combine with iconic existing V17/V22 dishes so the Magazine showcases a complete global menu!
  const FEATURED_LEGACY_FOODS = [
    {
      id: 'hk_dimsum',
      region: 'china',
      station: '香港西九龍站 · 廣深港高鐵',
      title: '西九龍高鐵豪華竹籠點心席',
      sub: '水晶蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 陳年普洱',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      desc: '從西九龍出發的港式早茶名片，手工透氣竹籠鎖住蝦餃鮮甜與燒賣肉汁，配現烤酥皮蛋撻與青瓷壺普洱。',
      tip: '💡 賞味貼士：清晨頭班高鐵北上時最受香港商務客與旅客追捧。'
    },
    {
      id: 'molecular_maglev',
      region: 'eastasia',
      station: 'Hyperloop 1200 / 超導磁浮頭等艙',
      title: '2035 磁浮頭等分子料理便當',
      sub: '炙燒和牛 · 柚子魚子晶球 · 和菓子 · 全息抹茶拿鐵',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      desc: '專為時速 800–1,200 公里跨洲真空磁浮打造的未來感星級料理，以霧白鈦合金恆溫托盤呈獻精緻日式分子美學。',
      tip: '💡 賞味貼士：僅於超導磁浮與 Hyperloop 頭等觀景艙供應。'
    },
    {
      id: 'yokohama_shumai',
      region: 'eastasia',
      station: '橫濱／東京站 · 東海道新幹線',
      title: '崎陽軒「燒賣便當」（シウマイ弁当）',
      sub: '1954 年傳奇 · 天然薄木片飯盒 · 干貝燒賣',
      img: 'assets/enc/food_yokohama_shumai.webp',
      desc: '日本銷量第一的國民駅弁，薄木片盒身吸收多餘水氣，令冷食米飯依然彈牙，5 顆干貝燒賣與杏脯乾成為經典象徵。',
      tip: '💡 賞味貼士：開車前於東京或新橫濱月台搶購，傍晚常提前售罄。'
    },
    {
      id: 'taiwan_pork',
      region: 'china',
      station: '台北／台中／高雄 · 環島高鐵',
      title: '台鐵經典八角木片滷排骨便當',
      sub: '飄香七十載 · 老滷帶骨排骨 · 滷蛋酸菜',
      img: 'assets/enc/food_taiwan_pork.webp',
      desc: '先拍鬆薄炸再浸入老滷汁的厚切排骨，配滷蛋、豆干、酸菜與蓬萊米飯，是無數旅人記憶中最暖心的台灣鐵道味。',
      tip: '💡 賞味貼士：搭高鐵南下高雄前順手帶一盒八角排骨便當是老饕鐵律。'
    }
  ];

  const ALL_MAG_FOODS = [...V24_FOOD_CATALOG, ...FEATURED_LEGACY_FOODS];

  /* ------------------------------------------------------------------------
     2. Patch V17 Encyclopedia Food Lookup so Map Cities Show New V24 Foods!
     ------------------------------------------------------------------------ */
  function patchFoodEncyclopedia() {
    if (window._v24FoodPatched) return;
    if (typeof window.getEkibenEntryForCity === 'function') {
      const prevFn = window.getEkibenEntryForCity;
      window.getEkibenEntryForCity = function (city) {
        if (city) {
          const key = `${city.id || ''} ${city.name || ''} ${city.ekiben || ''}`;
          const hit = V24_FOOD_CATALOG.find(f => f.cityRegex.test(key));
          if (hit) {
            return {
              title: hit.title,
              subtitle: `${hit.station} · ${hit.sub}`,
              badge: '🍱 V24 環球鐵道名物',
              img: hit.img,
              history: hit.desc,
              craft: hit.tip.replace(/^💡\s*賞味貼士：/, ''),
              story: `隨「${city.name}」高速鐵路與跨洲磁浮網絡通車，這款地道美饌已成為《ORBIT 軌道風物誌》本月編輯部重點推介。`
            };
          }
        }
        return prevFn(city);
      };
      window._v24FoodPatched = true;
    }
  }

  /* ------------------------------------------------------------------------
     3. Dynamic Magazine Context (Time, Season, Active Routes & Stations)
     ------------------------------------------------------------------------ */
  const v24State = {
    activeTab: 'magazine', // 'magazine' | 'social'
    foodFilter: 'all',
    socialFilter: 'all',
    likedPosts: new Set()
  };

  function getLiveContext() {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const stockArr = api && api.getRollingStock ? api.getRollingStock() : [];
    const clockText = (document.getElementById('hud-clock') && document.getElementById('hud-clock').textContent) || '2035年04月 09:00';
    const monthMatch = clockText.match(/(\d{1,2})月/);
    const yearMatch = clockText.match(/(\d{4})年/);
    const month = monthMatch ? parseInt(monthMatch[1], 10) : 4;
    const year = yearMatch ? parseInt(yearMatch[1], 10) : 2035;
    const season = month >= 3 && month <= 5 ? '春' : month >= 6 && month <= 8 ? '夏' : month >= 9 && month <= 11 ? '秋' : '冬';

    const lines = (st && Array.isArray(st.lines)) ? st.lines : [];
    const cities = (st && (st.cities || window.WORLD_CITIES)) || [];

    // Pick flagship active line (fastest train)
    let flagship = null;
    lines.forEach(l => {
      const stock = stockArr.find(s => s.id === l.stockId);
      const spd = (stock && stock.maxSpeed) || 300;
      if (!flagship || spd > flagship.spd) {
        const cA = cities.find(c => c.id === (l.stops && l.stops[0]));
        const cB = cities.find(c => c.id === (l.stops && l.stops[l.stops.length - 1]));
        flagship = {
          name: l.name || '黃金跨城快線',
          stockName: (stock && stock.name) || '高速動車組',
          spd,
          fromName: (cA && cA.name) || '香港西九龍',
          toName: (cB && cB.name) || '東京／巴黎',
          stopsCount: (l.stops && l.stops.length) || 2
        };
      }
    });

    const otpText = (document.getElementById('hud-otp') && document.getElementById('hud-otp').textContent) || '99%';
    return { year, month, season, clockText, linesCount: lines.length, flagship, otpText };
  }

  function buildDynamicCoverStory(ctx) {
    if (ctx.flagship && ctx.flagship.spd >= 950) {
      return {
        kicker: `COVER STORY · ${ctx.year} 年 ${ctx.month} 月號特輯`,
        tag: 'HYPERLOOP 1200 · 跨洲超音速實測',
        title: `以 Mach ${(ctx.flagship.spd / 1225).toFixed(2)} 改寫時間：直擊「${ctx.flagship.name}」真空管道首航`,
        lead: `本刊編輯部實地登上由 ${ctx.flagship.fromName} 直達 ${ctx.flagship.toName} 的 ${ctx.flagship.stockName}。在時速 ${ctx.flagship.spd} 公里的低真空透明管道內，杯中抹茶竟然紋絲不動——從大都會核心直抵另一座國際樞紐，民航的絕對優勢正式成為歷史。`,
        img: 'assets/v22/trains/hyperloop_1200.webp',
        author: '特派主編 許文軒 · 攝影 林澄',
        meta: `沿線停靠 ${ctx.flagship.stopsCount} 大樞紐 · 全網準點率 ${ctx.otpText}`
      };
    }
    if (ctx.flagship && ctx.flagship.spd >= 450) {
      return {
        kicker: `COVER STORY · ${ctx.year} 年 ${ctx.month} 月號特輯`,
        tag: 'MAGLEV & NEXT-GEN HSR · 極速走廊',
        title: `貼地飛行的靜謐美學：「${ctx.flagship.name}」${ctx.flagship.spd} km/h 頭等艙紀行`,
        lead: `隨着 ${ctx.flagship.fromName} 往返 ${ctx.flagship.toName} 的 ${ctx.flagship.stockName} 投入全線加密營運，本刊深入全景觀景艙與星級餐車，專訪首席總工程師，拆解高溫超導磁浮如何在 40‰ 陡坡上依然安靜如書房。`,
        img: 'assets/v22/trains/euro_maglev_x.webp',
        author: '特派編輯 陳詠詩 · 鐵道攝影師 Kenji Sato',
        meta: `最高巡航 ${ctx.flagship.spd} km/h · 活躍線路 ${ctx.linesCount} 條`
      };
    }
    const seasonThemes = {
      '春': {
        title: '春季軌道巡禮：從西九龍早茶到富士山櫻花海的黃金鐵道線',
        lead: '春風拂過歐亞大陸，正是乘搭高鐵展開慢旅的最佳季節。本期《ORBIT》嚴選 12 座名城月台限定美饌，並帶你搶先探訪新加坡空中瀑布生態樞紐與中東沙漠鏡面磁浮總站。',
        img: 'assets/v22/enc/enc_singapore_skyhub.webp'
      },
      '夏': {
        title: '仲夏跨海極速：飛越海峽光能天橋與地中海陽光餐車指南',
        lead: '夏日艷陽映照蔚藍海岸線，我們從馬德里 AVE 藏紅花海鮮飯一路吃到悉尼太平洋早午餐，記錄高速鐵道如何串聯全球最迷人的海岸風光。',
        img: 'assets/v22/scenery/scenery_scifi_skybridge.webp'
      },
      '秋': {
        title: '金秋楓紅與葡萄園：乘 TGV 與 Acela 穿越最美秋色走廊',
        lead: '從勃艮第金黃葡萄園到新英格蘭楓紅海岸，秋天是餐車料理最豐盛的季節。本期特別收錄巴黎里昂站紅酒燉牛肉與紐約龍蝦卷深度評測。',
        img: 'assets/v24/foods/food_paris_tgv_bistro.webp'
      },
      '冬': {
        title: '冬日暖湯與不夜城：阿爾卑斯雪峰列車與絲路霓虹夜行專號',
        lead: '當白雪覆蓋阿爾卑斯與北海道，走進溫暖明亮的頭等車廂來一份熱氣騰騰的蟹粉小籠或巴伐利亞白腸，窗外霓虹都會與雪景交織成最難忘的冬夜。',
        img: 'assets/v22/scenery/scenery_cyber_megacity.webp'
      }
    };
    const pick = seasonThemes[ctx.season] || seasonThemes['春'];
    return {
      kicker: `COVER STORY · ${ctx.year} 年 ${ctx.month} 月號 · ${ctx.season}季號`,
      tag: 'OFFICIAL IN-TRAIN MAGAZINE · 軌道美學與風土',
      title: pick.title,
      lead: pick.lead,
      img: pick.img,
      author: 'ORBIT 編輯部 · 全球鐵道文化特約團隊',
      meta: `全網準點率 ${ctx.otpText} · 免費供頭等與商務旅客取閱`
    };
  }

  function buildDynamicSocialPosts(ctx) {
    const f = ctx.flagship;
    const routeTag = f ? `${f.fromName} ➔ ${f.toName}` : '香港西九龍 ➔ 北京／上海';
    const spdStr = f ? `${f.spd} km/h` : '1,200 km/h';

    return [
      {
        id: 'th_hk_1',
        platform: 'threads',
        author: 'Jason 鐵道日常',
        handle: '@rail_hk_jason',
        avatar: '🚆',
        avatarBg: '#0284c7',
        time: '12 分鐘前',
        text: `剛喺西九龍上車買咗盒豪華竹籠點心席，原本以為高鐵點心會淋晒，點知蝦餃皮竟然仲係彈牙😭配埋窗外晨光飲啖普洱，仲快過飛機場安檢排隊，真係返唔到轉頭！`,
        tags: '#香港西九龍 #高鐵美食 #廣深港高鐵 #Threads旅人',
        likes: 1284,
        replies: 96,
        img: 'assets/v22/enc/food_hk_dimsum_hsr.webp'
      },
      {
        id: 'yt_hyper_1',
        platform: 'youtube',
        author: 'RailNomad 鐵道旅人阿軒',
        handle: 'YouTube · 64.2萬訂閱',
        avatar: '🎬',
        avatarBg: '#dc2626',
        time: '2 小時前 · 48.6萬次觀看',
        dur: '18:42',
        text: `【實測】坐上 ${spdStr} 真空磁浮「${f ? f.name : 'Hyperloop Ω 跨洲快線'}」是什麼體驗？開箱航太加壓艙＋頭等分子料理便當，門對門完勝頭等艙飛機！`,
        tags: '#Hyperloop1200 #磁浮實測 #鐵道Vlog',
        likes: 34200,
        replies: 1840,
        img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
        cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'hyperloop_tube', demoSpeed: 1200 }
      },
      {
        id: 'ig_paris_1',
        platform: 'instagram',
        author: 'Claire · Europe by Rail',
        handle: '@eurostar_claire',
        avatar: '🥐',
        avatarBg: '#db2777',
        loc: '📍 Paris Gare de Lyon · TGV 1re Classe',
        time: '45 分鐘前',
        text: `Lunch at 320 km/h gliding past golden Burgundy vineyards 🍷✨ A miniature cocotte of Boeuf Bourguignon, warm Normandy butter baguette, and macarons. Who needs short-haul flights anymore?`,
        tags: '#TGV #ParisToLyon #SlowTravel #RailDining',
        likes: 8940,
        replies: 214,
        img: 'assets/v24/foods/food_paris_tgv_bistro.webp'
      },
      {
        id: 'th_maglev_2',
        platform: 'threads',
        author: '阿明 · 軌道工程控',
        handle: '@maglev_geek_2035',
        avatar: '⚡',
        avatarBg: '#7c3aed',
        time: '28 分鐘前',
        text: `認真講，見到今次 ${routeTag} 開通高速走廊兼全網準點率高達 ${ctx.otpText}，我真係服咗調度局👏 以前搭飛機去機場＋過關＋等行李起碼冇咗兩個半鐘，依家市中心對市中心直達仲可以睇住《ORBIT》月刊慢慢嘆茶。`,
        tags: '#高鐵調度 #準點率神話 #軌道經濟',
        likes: 942,
        replies: 73
      },
      {
        id: 'yt_asia_2',
        platform: 'youtube',
        author: 'Mika の鐵道食旅日記',
        handle: 'YouTube · 39.8萬訂閱',
        avatar: '🍱',
        avatarBg: '#ea580c',
        time: '5 小時前 · 21.3萬次觀看',
        dur: '24:15',
        text: `【亞洲鐵道便當大評比】從上海蟹粉小籠、首爾 KTX 韓牛拌飯吃到曼谷芒果糯米飯＆新加坡叻沙！邊個車站嘅便當最值得專程落車買？`,
        tags: '#駅弁 #鐵道美食Vlog #亞洲高鐵',
        likes: 19600,
        replies: 912,
        img: 'assets/v24/foods/food_singapore_laksa.webp',
        cabinDemo: { cabinMode: 'hsr', sceneryMode: 'scifi_skybridge', demoSpeed: 450 }
      },
      {
        id: 'ig_istanbul_2',
        platform: 'instagram',
        author: 'ORBIT Rail Journal',
        handle: '@orbit.rail.journal',
        avatar: '📰',
        avatarBg: '#d97706',
        loc: '📍 Istanbul Bosphorus Rail Hub',
        time: '3 小時前',
        text: `Golden hour over the Bosphorus from the Silk Road Express dining car. Char-grilled lamb kebab over saffron rice, pistachio baklava, and ruby Turkish tea — where Europe meets Asia on steel & maglev rails.`,
        tags: '#SilkRoadExpress #Istanbul #OrbitMagazine #TrainTravel',
        likes: 14320,
        replies: 388,
        img: 'assets/v24/foods/food_istanbul_kebab_baklava.webp'
      },
      {
        id: 'th_sg_3',
        platform: 'threads',
        author: '林小晴 · 建築系旅人',
        handle: '@arch_wander_tw',
        avatar: '🏛️',
        avatarBg: '#059669',
        time: '1 小時前',
        text: `剛抵達新加坡生態瀑布高鐵樞紐，抬頭見到巨型木構玻璃穹頂中間條室內瀑布傾瀉落嚟，兩層磁浮列車無聲滑過空中花園，成個畫面靚到以為自己行咗入科幻電影現場🌿🚄`,
        tags: '#新加坡高鐵樞紐 #未來建築 #生態車站',
        likes: 2150,
        replies: 145,
        img: 'assets/v22/enc/enc_singapore_skyhub.webp'
      },
      {
        id: 'ig_sydney_3',
        platform: 'instagram',
        author: 'Liam · Pacific Rail Co.',
        handle: '@pacific.rail.diaries',
        avatar: '☕',
        avatarBg: '#0891b2',
        loc: '📍 Sydney Central Coastal HSR',
        time: '6 小時前',
        text: `Crispy-skin barramundi, smashed avo sourdough, and a silky Flat White while cruising past Pacific headlands at 350 km/h. Morning commute upgraded forever.`,
        tags: '#SydneyHSR #FlatWhite #CoastalRail #Foodie',
        likes: 6410,
        replies: 129,
        img: 'assets/v24/foods/food_sydney_barramundi.webp'
      },
      {
        id: 'yt_desert_3',
        platform: 'youtube',
        author: 'Future Transit Lab',
        handle: 'YouTube · 112萬訂閱',
        avatar: '🌌',
        avatarBg: '#4f46e5',
        time: '1 天前 · 89.4萬次觀看',
        dur: '15:20',
        text: `Inside the Middle East Mirror-Glass Desert Maglev Hub: How 1,000 km/h Solar-Powered Trains Cross the Oasis at Sunset`,
        tags: '#FutureRail #DesertMaglev #Architecture',
        likes: 52100,
        replies: 2430,
        img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
        cabinDemo: { cabinMode: 'maglev', sceneryMode: 'silk_desert', demoSpeed: 800 }
      }
    ];
  }

  /* ------------------------------------------------------------------------
     4. Render Modal UI (Magazine + Social Feed)
     ------------------------------------------------------------------------ */
  function buildModal() {
    if (document.getElementById('v24-modal')) return;
    const el = document.createElement('div');
    el.id = 'v24-modal';
    el.className = 'v24-backdrop';
    el.innerHTML = `
      <div class="v24-shell" role="dialog" aria-label="ORBIT 高鐵月刊與旅人社群動態">
        <div class="v24-topbar">
          <div class="v24-tabs">
            <button type="button" class="v24-tab active" data-v24tab="magazine">📰 《ORBIT 軌道風物誌》官方月刊</button>
            <button type="button" class="v24-tab" data-v24tab="social">📱 旅人社群（Threads · IG · YouTube Vlog）</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v22-pill" id="v24-jump-cabin">🪟 切換車廂實景窗</button>
            <button type="button" class="v22-close-btn" id="v24-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v24-body" id="v24-body"></div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('v24-close').addEventListener('click', closeModal);
    el.addEventListener('click', e => { if (e.target === el) closeModal(); });
    document.getElementById('v24-jump-cabin').addEventListener('click', () => {
      closeModal();
      if (window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) window.V22_HYPERLOOP.openCinema();
    });

    el.querySelectorAll('[data-v24tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        v24State.activeTab = btn.getAttribute('data-v24tab');
        updateTabButtons();
        renderBody();
      });
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  }

  function updateTabButtons() {
    document.querySelectorAll('#v24-modal [data-v24tab]').forEach(b => {
      const t = b.getAttribute('data-v24tab');
      b.classList.remove('active', 'social-active');
      if (t === v24State.activeTab) {
        b.classList.add(t === 'social' ? 'social-active' : 'active');
      }
    });
  }

  function renderBody() {
    const body = document.getElementById('v24-body');
    if (!body) return;
    const ctx = getLiveContext();

    if (v24State.activeTab === 'magazine') {
      const cover = buildDynamicCoverStory(ctx);
      const foods = v24State.foodFilter === 'all'
        ? ALL_MAG_FOODS
        : ALL_MAG_FOODS.filter(f => f.region === v24State.foodFilter);

      body.innerHTML = `
        <div class="v24-mag-paper">
          <div class="v24-masthead">
            <div>
              <div class="v24-mast-brand">ORBIT · 軌道風物誌</div>
              <div class="v24-mast-sub">EURASIA HIGH-SPEED RAIL &amp; MAGLEV OFFICIAL IN-SEAT MONTHLY</div>
            </div>
            <div class="v24-mast-issue">
              <div><strong>NO.${(ctx.year - 2007) * 12 + ctx.month} · ${ctx.year} 年 ${String(ctx.month).padStart(2, '0')} 月號（${ctx.season}季特刊）</strong></div>
              <div>全網準點率 ${ctx.otpText} · 免費供車廂旅客翻閱</div>
            </div>
          </div>

          <div class="v24-cover-spread">
            <div class="v24-cover-photo">
              <img src="${cover.img}" alt="${cover.title}" />
              <span class="v24-cover-kicker">${cover.kicker}</span>
            </div>
            <div class="v24-cover-story">
              <div class="v24-story-tag">${cover.tag}</div>
              <h2 class="v24-story-h2">${cover.title}</h2>
              <p class="v24-story-lead">${cover.lead}</p>
              <div class="v24-story-meta">
                <span>✍️ ${cover.author}</span>
                <span>🚄 ${cover.meta}</span>
              </div>
            </div>
          </div>

          <div class="v24-sec-head">
            <div class="v24-sec-title">🍱 軌道味蕾大圖鑑賞 · 全球名城鐵道美饌全覽（${foods.length} 款）</div>
            <div class="v24-filter-pills" id="v24-food-filters">
              <button type="button" class="v24-fpill${v24State.foodFilter === 'all' ? ' active' : ''}" data-rf="all">全部 (${ALL_MAG_FOODS.length})</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'china' ? ' active' : ''}" data-rf="china">大中華與港台</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'eastasia' ? ' active' : ''}" data-rf="eastasia">日韓與磁浮</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'seasia' ? ' active' : ''}" data-rf="seasia">東南亞與絲路</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'europe' ? ' active' : ''}" data-rf="europe">歐洲名城</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'americas' ? ' active' : ''}" data-rf="americas">美澳跨洲</button>
            </div>
          </div>

          <div class="v24-food-grid">
            ${foods.map(f => `
              <article class="v24-food-card">
                <div class="v24-food-media">
                  <img src="${f.img}" alt="${f.title}" loading="lazy" />
                  <span class="v24-food-station">📍 ${f.station}</span>
                </div>
                <div class="v24-food-body">
                  <div class="v24-food-title">${f.title}</div>
                  <div class="v24-food-sub">${f.sub}</div>
                  <div class="v24-food-desc">${f.desc}</div>
                  <div class="v24-food-tip">${f.tip}</div>
                </div>
              </article>
            `).join('')}
          </div>

          <div class="v24-sec-head">
            <div class="v24-sec-title">🏛️ 名城車站建築、國家風土與旅遊博主本月私心推介</div>
          </div>
          <div class="v24-col-grid">
            <div class="v24-editorial-box">
              <img src="assets/v22/enc/enc_singapore_skyhub.webp" alt="新加坡生態樞紐" loading="lazy" />
              <div class="v24-editorial-inner">
                <div class="v24-story-tag">建築專欄 · 東南亞門戶</div>
                <div class="v24-food-title">新加坡空中瀑布生態高鐵樞紐</div>
                <div class="v24-food-desc">將熱帶雨林直接搬進磁浮月台，室內瀑布調節濕度與氣溫，令換乘變成一場森林浴。建議預留 40 分鐘於空中綠廊喝一杯南洋咖啡再登車。</div>
              </div>
            </div>
            <div class="v24-editorial-box">
              <img src="assets/v22/enc/enc_neom_maglev_hub.webp" alt="中東沙漠磁浮樞紐" loading="lazy" />
              <div class="v24-editorial-inner">
                <div class="v24-story-tag">國家風土 · 絲路新紀元</div>
                <div class="v24-food-title">沙漠鏡面穹頂下的 1,000 km/h 綠洲</div>
                <div class="v24-food-desc">從伊斯坦堡一路向東南穿越沙漠光能陣列，鏡面玻璃與伊斯蘭幾何格柵把熾熱陽光柔化成漫天光影，見證古代商道蛻變為真空超高速走廊。</div>
              </div>
            </div>
            <div class="v24-editorial-box">
              <img src="assets/v22/scenery/scenery_station_scifi.webp" alt="博主推薦路線" loading="lazy" />
              <div class="v24-editorial-inner">
                <div class="v24-story-tag">旅遊博主推介 · @rail_hk_jason</div>
                <div class="v24-food-title">${ctx.season}季必搭：頭等全景窗「黃金三小時圈」</div>
                <div class="v24-food-desc">「訂票時必搶靠海或靠山側全景座！上車前先喺月台買齊當地限定便當，再打開頂部『🪟 車廂實景』配搭古典／民族 BGM，沉浸感直接爆燈。」</div>
              </div>
            </div>
          </div>
        </div>
      `;

      body.querySelectorAll('#v24-food-filters [data-rf]').forEach(btn => {
        btn.addEventListener('click', () => {
          v24State.foodFilter = btn.getAttribute('data-rf');
          renderBody();
        });
      });
    } else {
      const allPosts = buildDynamicSocialPosts(ctx);
      const list = v24State.socialFilter === 'all'
        ? allPosts
        : allPosts.filter(p => p.platform === v24State.socialFilter);

      body.innerHTML = `
        <div class="v24-social-filters" id="v24-social-filters">
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'all' ? ' active' : ''}" data-sf="all">✨ 全部實時動態 (${allPosts.length})</button>
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'threads' ? ' active' : ''}" data-sf="threads">🧵 Threads 旅人熱話</button>
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'instagram' ? ' active' : ''}" data-sf="instagram">📸 Instagram 打卡圖集</button>
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'youtube' ? ' active' : ''}" data-sf="youtube">▶️ YouTube 鐵道 Vlog</button>
        </div>
        <div class="v24-social-grid">
          ${list.map(p => {
            const isLiked = v24State.likedPosts.has(p.id);
            const platCls = p.platform === 'threads' ? 'v24-plat-threads' : p.platform === 'instagram' ? 'v24-plat-ig' : 'v24-plat-yt';
            const platLbl = p.platform === 'threads' ? '🧵 Threads' : p.platform === 'instagram' ? '📸 Instagram' : '▶️ YouTube Vlog';
            return `
              <article class="v24-post">
                <div class="v24-post-head">
                  <div class="v24-author">
                    <div class="v24-avatar" style="background:${p.avatarBg};">${p.avatar}</div>
                    <div>
                      <div class="v24-author-name">${p.author}</div>
                      <div class="v24-author-handle">${p.handle} · ${p.time}</div>
                    </div>
                  </div>
                  <span class="v24-plat-badge ${platCls}">${platLbl}</span>
                </div>
                ${p.img ? `
                  <div class="v24-post-media">
                    <img src="${p.img}" alt="${p.author}" loading="lazy" />
                    ${p.dur ? `<span class="v24-yt-dur">▶ ${p.dur}</span>` : ''}
                    ${p.loc ? `<span class="v24-ig-loc">${p.loc}</span>` : ''}
                  </div>
                ` : ''}
                <div class="v24-post-body">
                  <div class="v24-post-text">${p.text}</div>
                  <div class="v24-post-tags">${p.tags}</div>
                  <div class="v24-post-actions">
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="v24-act-btn${isLiked ? ' liked' : ''}" data-like="${p.id}">
                        ${isLiked ? '❤️' : '🤍'} ${(p.likes + (isLiked ? 1 : 0)).toLocaleString()}
                      </button>
                      <span class="v24-act-btn" style="cursor:default;">💬 ${p.replies}</span>
                    </div>
                    ${p.cabinDemo ? `<button type="button" class="v24-watch-btn" data-watch="${p.id}">▶ 體驗同款車廂實景</button>` : ''}
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('#v24-social-filters [data-sf]').forEach(btn => {
        btn.addEventListener('click', () => {
          v24State.socialFilter = btn.getAttribute('data-sf');
          renderBody();
        });
      });

      body.querySelectorAll('[data-like]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-like');
          if (v24State.likedPosts.has(id)) v24State.likedPosts.delete(id);
          else v24State.likedPosts.add(id);
          renderBody();
        });
      });

      body.querySelectorAll('[data-watch]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-watch');
          const post = allPosts.find(x => x.id === id);
          if (post && post.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
            closeModal();
            window.V22_HYPERLOOP.openCinema({ ...post.cabinDemo, forceDemo: true });
          }
        });
      });
    }
  }

  function openModal(tab = 'magazine') {
    buildModal();
    v24State.activeTab = tab;
    updateTabButtons();
    renderBody();
    const m = document.getElementById('v24-modal');
    if (m) m.classList.add('open');
  }

  function closeModal() {
    const m = document.getElementById('v24-modal');
    if (m) m.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     5. Mount Header Entry Buttons
     ------------------------------------------------------------------------ */
  function mountHeaderButtons() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('v24-hdr-mag-btn')) return;
    const targetGroup = header.querySelector('.flex.items-center.gap-1\\.5, .flex.items-center.gap-2:last-child') || header;

    const btnMag = document.createElement('button');
    btnMag.id = 'v24-hdr-mag-btn';
    btnMag.type = 'button';
    btnMag.className = 'v24-hdr-btn v24-hdr-mag';
    btnMag.innerHTML = '📰 高鐵月刊';
    btnMag.title = '閱讀《ORBIT 軌道風物誌》官方月刊與環球美食大圖';
    btnMag.addEventListener('click', () => openModal('magazine'));

    const btnSoc = document.createElement('button');
    btnSoc.id = 'v24-hdr-soc-btn';
    btnSoc.type = 'button';
    btnSoc.className = 'v24-hdr-btn v24-hdr-social';
    btnSoc.innerHTML = '📱 旅人動態';
    btnSoc.title = '瀏覽 Threads、Instagram 與 YouTube 鐵道 Vlog 實時動態';
    btnSoc.addEventListener('click', () => openModal('social'));

    targetGroup.prepend(btnSoc);
    targetGroup.prepend(btnMag);
  }

  function initV24() {
    patchFoodEncyclopedia();
    mountHeaderButtons();
    buildModal();
  }

  window.V24_MAGAZINE_SOCIAL = {
    openMagazine: () => openModal('magazine'),
    openSocial: () => openModal('social'),
    foods: V24_FOOD_CATALOG
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV24, 550));
  } else {
    setTimeout(initV24, 550);
  }

  setInterval(() => {
    patchFoodEncyclopedia();
    mountHeaderButtons();
  }, 1800);
})();
