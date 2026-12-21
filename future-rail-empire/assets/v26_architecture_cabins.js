/* ==========================================================================
   V26 Iconic Railway Station Architecture & First-Class Cabin Design Magazine
   assets/v26_architecture_cabins.js
   ========================================================================== */
(function () {
  if (window.__V26_ARCH_CABINS_LOADED) return;
  window.__V26_ARCH_CABINS_LOADED = true;

  const V26_STATIONS = [
    {
      id: 'st_tokyo',
      badge: '🇯🇵 東京 · 紅磚與超導磁浮共生',
      title: '東京站丸之內赤煉瓦 × 未來磁浮光廊',
      sub: '1914 辰野金吾古典穹頂 · 2035 玻璃天橋延伸工程',
      specs: ['跨距 335 米', '日均客流 110 萬+', '東海道／中央超導磁浮'],
      img: 'assets/v26/stations/station_tokyo_marunouchi.webp',
      desc: '百年赤煉瓦與八角形黑板岩圓頂在黃昏藍調中綻放暖光，而全新落成的低風阻玻璃磁浮光廊輕盈橫越丸之內廣場，讓明治紅磚美學與時速 500 公里未來交通完美對話。',
      tip: '📷 建築師私藏機位：雨後黃昏立於丸之內站前廣場，可一次捕捉紅磚穹頂倒影與磁浮流線車頭。'
    },
    {
      id: 'st_hk',
      badge: '🇭🇰 香港 · 維港波浪天幕與天空綠廊',
      title: '香港西九龍高鐵站：城市雕塑與海濱綠坡',
      sub: '流線鋼骨玻璃天幕 · 天空走廊直望維多利亞港',
      specs: ['4,000+ 塊不規則玻璃', '地下 4 層總站', '廣深港高鐵起點'],
      img: 'assets/v26/stations/station_hk_westkowloon.webp',
      desc: '以逾四千塊獨立訂製玻璃與巨型 V 形鋼柱托起波浪狀天幕，將自然光引入地底月台；建築頂部更化身可漫步的立體園林「天空走廊」，登車前即可飽覽整個維多利亞港日落。',
      tip: '📷 建築師私藏機位：傍晚 6 時沿天台綠坡步道拾級而上，順光拍攝中環天際線與波浪屋頂曲線。'
    },
    {
      id: 'st_paris',
      badge: '🇫🇷 巴黎 · 美好年代金色鐘樓大堂',
      title: '巴黎里昂站（Gare de Lyon）光影鑄鐵穹頂',
      sub: '1900 巴黎世博地標 · 67 米金色鐘樓 · TGV 南歐總站',
      specs: ['67 米大鐘樓', '藍色列車壁畫廳', '法國東南高速線'],
      img: 'assets/v26/stations/station_paris_garedelyon.webp',
      desc: '為 1900 年世界博覽會興建的巨型玻璃鋼架月台大堂，至今仍是歐陸最浪漫的出發起點。當新世代銀藍色 TGV 停靠在灑滿夕陽的石造月台，百年鐵道工藝與極速科技交織出無可取代的法式氣派。',
      tip: '📷 建築師私藏機位：開車前 45 分鐘先到二樓「藍色列車餐廳」喝一杯濃縮咖啡，俯瞰整座大堂光影。'
    },
    {
      id: 'st_sg',
      badge: '🇸🇬 新加坡 · 雨林瀑布生態高鐵樞紐',
      title: '新加坡空中瀑布生態磁浮樞紐',
      sub: '親自然建築（Biophilic Design）· 室內熱帶雨林微氣候',
      specs: ['40 米室內瀑布', '零碳太陽能穹頂', '泛亞高速磁浮南端'],
      img: 'assets/v26/stations/station_singapore_ecohub.webp',
      desc: '顛覆傳統冰冷車站想像，將整座多層熱帶雨林與 40 米高室內瀑布搬進巨型玻璃穹頂。靜音白色磁浮列車無聲滑過翠綠蕨類空中連廊，令每次轉乘都像漫步於未來植物園。',
      tip: '📷 建築師私藏機位：正午陽光直射穹頂時，瀑布水霧會折射出彩虹，剛好與列車進站同框。'
    },
    {
      id: 'st_dubai',
      badge: '🇦🇪 杜拜 · 沙漠鏡面幾何真空港',
      title: '杜拜沙漠鏡面穹頂 Hyperloop 真空港',
      sub: '伊斯蘭星紋光柵穹頂 · 1,200 km/h 沙漠高架真空管',
      specs: ['1,200 km/h 真空管', '太陽能自給 100%', '海灣超高速走廊'],
      img: 'assets/v26/stations/station_dubai_hyperloop_oasis.webp',
      desc: '矗立於阿拉伯金色沙海之上的鏡面金屬星紋穹頂，靈感源自傳統 Mashrabiya 窗格，有效阻隔熾熱陽光並在候車大廳投下如星河般的幾何光影；兩條透明真空管道筆直伸向地平線。',
      tip: '📷 建築師私藏機位：日落前半小時從高架觀景連廊拍攝，金色星紋投影與沙丘曲線最具科幻張力。'
    },
    {
      id: 'st_zurich',
      badge: '🇨🇭 蘇黎世 · 阿爾卑斯參數化木構總站',
      title: '蘇黎世阿爾卑斯雪山木構光影總站',
      sub: '瑞士落葉松參數化網格拱頂 · 鐘錶級準點樞紐',
      specs: ['無柱木構大拱頂', '瑞士 99% 準點網', '阿爾卑斯全景快線'],
      img: 'assets/v26/stations/station_zurich_alpine_hub.webp',
      desc: '以永續瑞士高山落葉松編織出流動的參數化木構網格屋頂，把阿爾卑斯雪山直接框成月台盡頭的巨幅自然畫作。溫潤木色中和冬日寒意，展現北歐與瑞士建築的極致精準美學。',
      tip: '📷 建築師私藏機位：清晨冬陽穿過木格天窗落在銀紅車身上，線條層次最為立體。'
    }
  ];

  const V26_CABINS = [
    {
      id: 'cb_granclass',
      badge: '🇯🇵 日本 · 新幹線 Gran Class',
      title: '和紙與檜木包覆的極致靜謐頭等艙',
      sub: '1+2 獨立蛋殼式真皮座 · 專屬乘務員懷石餐飲',
      specs: ['座距 1,300mm', '車內噪音 54 dB', '富士山側全景窗'],
      img: 'assets/v26/cabins/cabin_japan_granclass.webp',
      desc: '取法日本傳統溫泉旅館的「間」之美學：溫潤檜木飾板配搭和紙柔和漫射天光，奶白色小牛皮座椅一鍵即可展開至 45 度零壓姿態，窗外正對白雪皚皚的富士山。',
      tip: '✨ 乘務亮點：登車即奉上溫熱毛巾、迎賓香檳及由名廚監製的季節和食輕膳。',
      cabinDemo: { cabinMode: 'maglev', sceneryMode: 'mt_fuji', demoSpeed: 500 }
    },
    {
      id: 'cb_euro_lounge',
      badge: '🇪🇺 歐洲 · 雙層全景觀景酒吧車',
      title: '阿爾卑斯暮色雙層玻璃穹頂酒廊',
      sub: '上層 270° 弧形天幕 · 祖母綠絲絨卡座 · 大理石調酒吧',
      specs: ['上層全景穹頂', '手調經典雞尾酒', '歐洲跨國高鐵旗艦'],
      img: 'assets/v26/cabins/cabin_europe_panoramic_lounge.webp',
      desc: '致敬黃金年代東方快車的現代演繹：上層整片曲面玻璃直通車頂，祖母綠絲絨卡座配搭拉絲黃銅檯燈，傍晚穿行阿爾卑斯雪谷時點一杯特調酒，盡享慢活奢華。',
      tip: '✨ 乘務亮點：持頭等或商務車票可免費預約暮色時段觀景酒廊座位。',
      cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 400 }
    },
    {
      id: 'cb_hyperloop',
      badge: '🚀 2035 · Hyperloop 1200 私人包廂',
      title: '1,200 km/h 零重力光環 OLED 天幕套房',
      sub: '仿極光 OLED 虛擬天頂 · 香檳金浮空茶几 · 主動降噪',
      specs: ['極速 1,200 km/h', '超靜音 46 dB', '全息視窗系統'],
      img: 'assets/v26/cabins/cabin_hyperloop_pod_suite.webp',
      desc: '專為跨洲真空管道設計的近未來單人頭等座艙：即使在真空管內高速疾馳，頭頂曲面 OLED 天幕仍能即時投影北極光或實時地景，配搭溫潤香檳金光帶與懸浮茶台，徹底消除幽閉感。',
      tip: '✨ 乘務亮點：座椅內建氣壓微調與熱茶自動恆溫系統，1 小時跨洲毫無疲勞。',
      cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'neon_tokyo', demoSpeed: 1200 }
    },
    {
      id: 'cb_majlis',
      badge: '🇦🇪 中東 · 海灣磁浮皇家 Majlis',
      title: '阿拉伯星紋光影沙漠觀景客廳車',
      sub: 'Mashrabiya 雕花金柵 · 環繞沙色沙發 · 黃金壺咖啡禮遇',
      specs: ['私人客廳包廂', '專屬咖啡侍酒師', '海灣沙漠高速線'],
      img: 'assets/v26/cabins/cabin_middleeast_majlis.webp',
      desc: '將阿拉伯傳統待客客廳 Majlis 搬進時速 800 公里沙漠磁浮列車：夕陽穿透金色幾何雕花窗格灑在厚實沙色沙發上，旅伴可圍坐黃銅矮桌品茗椰棗與小荳蔻咖啡。',
      tip: '✨ 乘務亮點：支援家族或商務團隊整間包廂預訂，配設專屬高速衛星會議系統。',
      cabinDemo: { cabinMode: 'maglev', sceneryMode: 'silk_desert', demoSpeed: 800 }
    },
    {
      id: 'cb_sleeper',
      badge: '🌙 歐亞 · 夜行高鐵星空臥鋪套房',
      title: '月光雪峰落地窗頭等私人臥鋪房',
      sub: '飯店級獨立雙人床 · 胡桃木書桌 · 床邊現煮濃縮咖啡',
      specs: ['獨立衛浴套房', '落地星空景觀窗', '跨國夕發朝至專線'],
      img: 'assets/v26/cabins/cabin_eurasia_night_sleeper.webp',
      desc: '顛覆傳統狹窄臥鋪印象：胡桃木包覆的獨立套房內設飯店級潔白大床，枕邊即是整面無框落地觀景窗，伴隨月光下的阿爾卑斯或西伯利亞雪原入眠，翌晨於香氣四溢的咖啡中醒來。',
      tip: '✨ 乘務亮點：睡前於巴黎或蘇黎世登車，清晨醒來已直抵維也納、羅馬或伊斯坦堡市中心。',
      cabinDemo: { cabinMode: 'sleeper', sceneryMode: 'alps_snow', demoSpeed: 320 }
    },
    {
      id: 'cb_crew',
      badge: '✨ 服務美學 · 國際高鐵乘務團隊',
      title: '午夜藍與香檳金：新世代頭等迎賓制服誌',
      sub: '多語種專屬禮賓 · 月台迎賓與車廂管家服務',
      specs: ['支援 8 種語言', '一對一頭等管家', '高訂立領制服'],
      img: 'assets/v26/cabins/cabin_crew_hospitality.webp',
      desc: '好的鐵道體驗不只來自時速與軌道，更來自月台車門開啟那一刻的微笑。新世代高鐵乘務制服採用午夜深藍配香檳金滾邊立領剪裁，兼具未來航空感與歐亞經典鐵道禮儀。',
      tip: '✨ 乘務亮點：頭等艙旅客享有月台行李專人接送、沿線餐廳代訂及車上個人化餐飲配酒建議。',
      cabinDemo: { cabinMode: 'hsr', sceneryMode: 'hk_bay', demoSpeed: 350 }
    }
  ];

  const V26_DESIGN_REVIEWS = [
    {
      id: 'v26_rev_arch',
      platform: 'instagram',
      author: 'ArchDaily 鐵道建築精選',
      handle: '@arch.transit.daily',
      avatar: '🏛️',
      avatarBg: '#b45309',
      time: '1 小時前 · 建築專題',
      text: `從東京丸之內紅磚磁浮天橋到新加坡 40 米瀑布雨林車站，高鐵樞紐早已不只是轉車站，而是 21 世紀最迷人的城市客廳！你最想打卡邊一座？`,
      tags: '#車站建築美學 #東京站 #新加坡生態樞紐 #ORBIT建築誌',
      likes: 23400,
      replies: 845,
      img: 'assets/v26/stations/station_singapore_ecohub.webp'
    },
    {
      id: 'v26_rev_sleeper',
      platform: 'youtube',
      author: 'Kaito · 奢華鐵道開箱',
      handle: 'YouTube · 92萬訂閱',
      avatar: '🌙',
      avatarBg: '#4338ca',
      time: '5 小時前 · 108萬次觀看',
      dur: '18:24',
      text: `【頭等臥鋪實測】在時速 320 km/h 落地窗旁看雪山月光入睡！歐亞夜行高鐵星空套房值唔值這個票價？`,
      tags: '#夜行高鐵 #星空臥鋪 #奢華鐵道Vlog',
      likes: 64200,
      replies: 3120,
      img: 'assets/v26/cabins/cabin_eurasia_night_sleeper.webp',
      cabinDemo: { cabinMode: 'sleeper', sceneryMode: 'alps_snow', demoSpeed: 320 }
    },
    {
      id: 'v26_rev_hyperloop',
      platform: 'threads',
      author: '工業設計筆記 Leo',
      handle: '@leo.id.notes',
      avatar: '🛋️',
      avatarBg: '#0f766e',
      time: '9 小時前 · 設計拆解',
      text: `Hyperloop 1200 最聰明嘅設計唔係極速，而係用曲面 OLED 極光天幕解決真空管道無自然光嘅壓迫感！香檳金光帶加 46 分貝靜音艙，搭完完全唔想再坐紅眼航班 ✈️❌`,
      tags: '#Hyperloop設計 #工業設計 #頭等艙美學',
      likes: 9840,
      replies: 462,
      img: 'assets/v26/cabins/cabin_hyperloop_pod_suite.webp'
    },
    {
      id: 'v26_rev_hk',
      platform: 'instagram',
      author: '維港光影攝影師 Ken',
      handle: '@ken.hk.architecture',
      avatar: '📸',
      avatarBg: '#0369a1',
      time: '1 天前 · 香港西九龍站',
      text: `黃昏六點企喺西九龍站天空走廊，一邊係波浪鋼骨玻璃天幕，一邊係金黃色維多利亞港——每次北上搭高鐵都要提早半個鐘上嚟影相。`,
      tags: '#西九龍站 #香港建築 #維多利亞港',
      likes: 17900,
      replies: 530,
      img: 'assets/v26/stations/station_hk_westkowloon.webp'
    }
  ];

  const v26State = {
    activeTab: 'stations', // 'stations' | 'cabins' | 'reviews'
    liked: new Set()
  };

  /* ------------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------------ */
  function ensureLightbox() {
    if (document.getElementById('v26-lightbox')) return;
    const lb = document.createElement('div');
    lb.id = 'v26-lightbox';
    lb.innerHTML = `
      <img id="v26-lb-img" src="" alt="" />
      <div id="v26-lb-caption"></div>
      <button type="button" class="v26-btn" id="v26-lb-close" style="margin-top:14px;">✕ 關閉大圖鑑賞</button>
    `;
    document.body.appendChild(lb);
    lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
    document.getElementById('v26-lb-close').addEventListener('click', () => lb.classList.remove('open'));
  }

  function openLightbox(imgSrc, title, sub) {
    ensureLightbox();
    document.getElementById('v26-lb-img').src = imgSrc;
    document.getElementById('v26-lb-caption').innerHTML = `<div style="font-size:17px;font-weight:800;">${title}</div><div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">${sub}</div>`;
    document.getElementById('v26-lightbox').classList.add('open');
  }

  /* ------------------------------------------------------------------------
     Modal UI
     ------------------------------------------------------------------------ */
  function buildModal() {
    if (document.getElementById('v26-modal')) return;
    const el = document.createElement('div');
    el.id = 'v26-modal';
    el.className = 'v26-backdrop';
    el.innerHTML = `
      <div class="v26-shell" role="dialog" aria-label="ORBIT 建築與車廂美學特刊">
        <div class="v26-topbar">
          <div class="v26-tabs">
            <button type="button" class="v26-tab active" data-v26tab="stations">🏛️ 標誌火車站建築誌 (6)</button>
            <button type="button" class="v26-tab" data-v26tab="cabins">🛋️ 頭等車廂與乘務美學 (6)</button>
            <button type="button" class="v26-tab" data-v26tab="reviews">📸 建築與設計博主評測 (4)</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v26-btn" id="v26-jump-mag">📰 返回《ORBIT 月刊》</button>
            <button type="button" class="v26-btn" id="v26-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v26-body" id="v26-body"></div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('v26-close').addEventListener('click', closeModal);
    el.addEventListener('click', e => { if (e.target === el) closeModal(); });
    document.getElementById('v26-jump-mag').addEventListener('click', () => {
      closeModal();
      if (window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openMagazine) {
        window.V24_MAGAZINE_SOCIAL.openMagazine();
      }
    });

    el.querySelectorAll('[data-v26tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        v26State.activeTab = btn.getAttribute('data-v26tab');
        updateTabButtons();
        renderBody();
      });
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('v26-lightbox');
        if (lb && lb.classList.contains('open')) { lb.classList.remove('open'); return; }
        closeModal();
      }
    });
  }

  function updateTabButtons() {
    document.querySelectorAll('#v26-modal [data-v26tab]').forEach(b => {
      const t = b.getAttribute('data-v26tab');
      b.classList.remove('active', 'cabin-active', 'review-active');
      if (t === v26State.activeTab) {
        if (t === 'cabins') b.classList.add('cabin-active');
        else if (t === 'reviews') b.classList.add('review-active');
        else b.classList.add('active');
      }
    });
  }

  function renderBody() {
    const body = document.getElementById('v26-body');
    if (!body) return;

    if (v26State.activeTab === 'stations') {
      body.innerHTML = `
        <div class="v26-spread">
          <div class="v26-header-strip">
            <div>
              <div class="v26-kicker">ORBIT ARCHITECTURE SPECIAL · 全球鐵道建築特刊</div>
              <h2 class="v26-h1">六大世界標誌性火車站：從百年紅磚到沙漠真空港</h2>
            </div>
            <div class="v26-deck">點擊任何建築大圖可開啟全幅鑑賞模式，細看鋼構、木網格、雨林穹頂與光影細節。</div>
          </div>
          <div class="v26-grid">
            ${V26_STATIONS.map(st => `
              <article class="v26-card">
                <div class="v26-media" data-v26-zoom="${st.id}">
                  <img src="${st.img}" alt="${st.title}" loading="lazy" />
                  <span class="v26-badge">${st.badge}</span>
                  <span class="v26-zoom-hint">🔍 點擊放大鑑賞</span>
                </div>
                <div class="v26-card-body">
                  <div class="v26-card-title">${st.title}</div>
                  <div class="v26-card-sub">${st.sub}</div>
                  <div class="v26-specs">${st.specs.map(s => `<span class="v26-spec-chip">${s}</span>`).join('')}</div>
                  <div class="v26-desc">${st.desc}</div>
                  <div class="v26-tip">${st.tip}</div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v26-zoom]').forEach(el => {
        el.addEventListener('click', () => {
          const item = V26_STATIONS.find(x => x.id === el.getAttribute('data-v26-zoom'));
          if (item) openLightbox(item.img, item.title, item.sub);
        });
      });
    } else if (v26State.activeTab === 'cabins') {
      body.innerHTML = `
        <div class="v26-spread dark-lounge">
          <div class="v26-header-strip">
            <div>
              <div class="v26-kicker">FIRST-CLASS INTERIOR &amp; HOSPITALITY · 頭等車廂與乘務美學</div>
              <h2 class="v26-h1">移動中的五星級建築：各國頭等座艙與乘務制服專題</h2>
            </div>
            <div class="v26-deck">探索和紙檜木、阿爾卑斯玻璃酒廊、OLED 極光真空包廂與星空臥鋪，並可一按跳轉實景窗體驗。</div>
          </div>
          <div class="v26-grid">
            ${V26_CABINS.map(cb => `
              <article class="v26-card">
                <div class="v26-media" data-v26-zoom="${cb.id}">
                  <img src="${cb.img}" alt="${cb.title}" loading="lazy" />
                  <span class="v26-badge">${cb.badge}</span>
                  <span class="v26-zoom-hint">🔍 全幅鑑賞</span>
                </div>
                <div class="v26-card-body">
                  <div class="v26-card-title">${cb.title}</div>
                  <div class="v26-card-sub">${cb.sub}</div>
                  <div class="v26-specs">${cb.specs.map(s => `<span class="v26-spec-chip">${s}</span>`).join('')}</div>
                  <div class="v26-desc">${cb.desc}</div>
                  <div class="v26-tip">${cb.tip}</div>
                  <div class="v26-actions">
                    <button type="button" class="v26-btn primary" data-v26-cinema="${cb.id}">🪟 立即體驗同款車廂實景</button>
                    <button type="button" class="v26-btn" data-v26-zoom-btn="${cb.id}">🔍 全幅鑑賞</button>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v26-zoom], [data-v26-zoom-btn]').forEach(el => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-v26-zoom') || el.getAttribute('data-v26-zoom-btn');
          const item = V26_CABINS.find(x => x.id === id);
          if (item) openLightbox(item.img, item.title, item.sub);
        });
      });

      body.querySelectorAll('[data-v26-cinema]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = V26_CABINS.find(x => x.id === btn.getAttribute('data-v26-cinema'));
          if (item && item.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
            closeModal();
            window.V22_HYPERLOOP.openCinema({ ...item.cabinDemo, forceDemo: true });
          }
        });
      });
    } else {
      body.innerHTML = `
        <div class="v26-spread dark-lounge">
          <div class="v26-header-strip">
            <div>
              <div class="v26-kicker">CREATOR ARCHITECTURE &amp; CABIN REVIEWS · 設計博主精選評測</div>
              <h2 class="v26-h1">Threads · Instagram · YouTube 鐵道建築與車廂熱話</h2>
            </div>
            <div class="v26-deck">來自全球建築媒體、工業設計師與百萬鐵道 Vlog 博主的即時開箱短評。</div>
          </div>
          <div class="v26-grid">
            ${V26_DESIGN_REVIEWS.map(p => {
              const liked = v26State.liked.has(p.id);
              const platLbl = p.platform === 'threads' ? '🧵 Threads' : p.platform === 'instagram' ? '📸 Instagram' : '▶️ YouTube Vlog';
              return `
                <article class="v26-card">
                  <div class="v26-media" data-v26-rev-zoom="${p.id}">
                    <img src="${p.img}" alt="${p.author}" loading="lazy" />
                    <span class="v26-badge">${platLbl}${p.dur ? ' · ' + p.dur : ''}</span>
                  </div>
                  <div class="v26-card-body">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <div style="width:34px;height:34px;border-radius:50%;background:${p.avatarBg};display:flex;align-items:center;justify-content:center;font-size:17px;">${p.avatar}</div>
                      <div>
                        <div style="font-size:14px;font-weight:800;font-family:ui-sans-serif,sans-serif;">${p.author}</div>
                        <div style="font-size:11px;color:#94a3b8;font-family:ui-sans-serif,sans-serif;">${p.handle} · ${p.time}</div>
                      </div>
                    </div>
                    <div class="v26-desc" style="margin-top:4px;">${p.text}</div>
                    <div style="font-size:11.5px;color:#38bdf8;font-family:ui-sans-serif,sans-serif;">${p.tags}</div>
                    <div class="v26-actions">
                      <button type="button" class="v26-btn" data-v26-like="${p.id}">${liked ? '❤️' : '🤍'} ${(p.likes + (liked ? 1 : 0)).toLocaleString()}</button>
                      ${p.cabinDemo ? `<button type="button" class="v26-btn primary" data-v26-rev-cinema="${p.id}">▶ 體驗同款車廂實景</button>` : ''}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v26-rev-zoom]').forEach(el => {
        el.addEventListener('click', () => {
          const item = V26_DESIGN_REVIEWS.find(x => x.id === el.getAttribute('data-v26-rev-zoom'));
          if (item) openLightbox(item.img, item.author, item.text);
        });
      });
      body.querySelectorAll('[data-v26-like]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-v26-like');
          if (v26State.liked.has(id)) v26State.liked.delete(id);
          else v26State.liked.add(id);
          renderBody();
        });
      });
      body.querySelectorAll('[data-v26-rev-cinema]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = V26_DESIGN_REVIEWS.find(x => x.id === btn.getAttribute('data-v26-rev-cinema'));
          if (item && item.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
            closeModal();
            window.V22_HYPERLOOP.openCinema({ ...item.cabinDemo, forceDemo: true });
          }
        });
      });
    }
  }

  function openModal(tab = 'stations') {
    buildModal();
    v26State.activeTab = tab;
    updateTabButtons();
    renderBody();
    const m = document.getElementById('v26-modal');
    if (m) m.classList.add('open');
  }

  function closeModal() {
    const m = document.getElementById('v26-modal');
    if (m) m.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     Mount Button Cleanly into V25 Feature Dock (Zero Header Overlap!)
     ------------------------------------------------------------------------ */
  function mountV26Button() {
    if (document.getElementById('v26-hdr-arch-btn')) return;
    const dockLeft = document.getElementById('v25-dock-left');
    const target = dockLeft || (document.querySelector('header > div:first-child'));
    if (!target) return;

    const btn = document.createElement('button');
    btn.id = 'v26-hdr-arch-btn';
    btn.type = 'button';
    btn.className = 'v26-dock-btn v25-dock-pill';
    btn.innerHTML = '🏛️ 建築與車廂誌';
    btn.title = '鑑賞全球標誌性火車站建築與各國頭等車廂內部設計特刊';
    btn.addEventListener('click', () => openModal('stations'));
    target.appendChild(btn);
  }

  window.V26_ARCH_CABINS = {
    openStations: () => openModal('stations'),
    openCabins: () => openModal('cabins'),
    openReviews: () => openModal('reviews'),
    stations: V26_STATIONS,
    cabins: V26_CABINS
  };

  function boot() {
    mountV26Button();
    setTimeout(mountV26Button, 900);
    setTimeout(mountV26Button, 2200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
