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
      cityRegex: /istanbul|ankara|izmir|athens|伊斯坦堡|安卡拉|雅典|土耳其/i,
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
,
    {
      id: 'rome_frecciarossa_truffle',
      region: 'europe',
      cityRegex: /rome|roma|milan|milano|florence|venice|羅馬|米蘭|佛羅倫斯|威尼斯|義大利|意大利/i,
      station: '羅馬特米尼／米蘭中央站 · Frecciarossa 1000',
      title: '紅箭行政艙托斯卡納黑松露手工意粉',
      sub: '現刨翁布里亞黑松露 · 義式濃縮咖啡 · 酸種麵包',
      img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp',
      desc: '在時速 360 公里掠過托斯卡納丘陵的紅箭行政車廂內，主廚現刨當季黑松露於手切細蛋麵之上，配搭金黃油脂豐厚的義式濃縮，將文藝復興半島的餐桌搬上鐵軌。',
      tip: '💡 賞味貼士：從羅馬北上佛羅倫斯與米蘭僅需 1.5–2.5 小時，建議一上車即點餐。'
    },
    {
      id: 'zurich_glacier_fondue',
      region: 'europe',
      cityRegex: /zurich|geneva|bern|basel|alps|蘇黎世|日內瓦|伯恩|瑞士|阿爾卑斯/i,
      station: '蘇黎世中央站 · 阿爾卑斯冰河全景列車',
      title: '阿爾卑斯全景餐車格呂耶爾芝士火鍋',
      sub: '陳年格呂耶爾與埃文達芝士 · 風乾牛肉 · 瓦萊白酒',
      img: 'assets/v24/foods/food_zurich_glacier_fondue.webp',
      desc: '車窗外是銀裝素裹的阿爾卑斯冰川與松林，桌上的紅陶鍋正咕嘟冒泡；用長叉蘸起濃郁拉絲的瑞士芝士配搭風乾高山牛肉，是歐洲最夢幻的冬日鐵道儀式。',
      tip: '💡 賞味貼士：配一杯微冰的瑞士白葡萄酒解膩，切忌喝冰水。'
    },
    {
      id: 'london_afternoon_tea',
      region: 'europe',
      cityRegex: /london|edinburgh|manchester|倫敦|愛丁堡|英國/i,
      station: '倫敦聖潘克拉斯國際站 · 歐洲之星頭等艙',
      title: '聖潘克拉斯普爾曼三層英式下午茶',
      sub: '現烤司康配凝脂奶油 · 煙燻三文魚三文治 · 伯爵茶',
      img: 'assets/v24/foods/food_london_afternoon_tea.webp',
      desc: '承襲維多利亞時代普爾曼豪華餐車傳統，由制服侍應生在窗邊斟上熱氣騰騰的伯爵紅茶，三層銀架整齊陳列青瓜與煙燻三文魚三文治、溫熱司康與手工果醬。',
      tip: '💡 賞味貼士：穿越英法海峽隧道前點上一套，抵達巴黎北站前剛好細味完畢。'
    },
    {
      id: 'mumbai_rajdhani_thali',
      region: 'mea',
      cityRegex: /mumbai|delhi|bengaluru|chennai|kolkata|孟買|德里|新德里|班加羅爾|印度/i,
      station: '孟買 CSMT／新德里站 · 致敬印度號高鐵',
      title: '皇家黃銅塔利全席與陶杯香料奶茶',
      sub: '藏紅花印度香飯 · 蒜香烤餅 · 四色咖喱 · Kulhad 奶茶',
      img: 'assets/v24/foods/food_mumbai_rajdhani_thali.webp',
      desc: '亮澤黃銅大圓盤上齊集北印奶油芝士咖喱、慢燉扁豆、藏紅花香料飯、現烤蒜香饢餅與甜奶球，再以紅泥素燒陶杯奉上剛煮沸的肉桂小荳蔻瑪薩拉奶茶。',
      tip: '💡 賞味貼士：紅泥陶杯會為熱奶茶添上獨特大地幽香，黃昏穿越德干高原時享用最為醉人。'
    },
    {
      id: 'dubai_maglev_saffron',
      region: 'mea',
      cityRegex: /dubai|abu dhabi|riyadh|doha|jeddah|杜拜|迪拜|阿布達比|利雅德|多哈|沙特|中東/i,
      station: '杜拜沙漠超高速綠洲站 · 海灣真空磁浮',
      title: '海灣真空磁浮頭等藏紅花烤羊腿飯',
      sub: '慢烤香料羊膝 · 椰棗 · 黃金壺小荳蔻阿拉伯咖啡',
      img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
      desc: '在穿越阿拉伯金黃沙海的 1,200 km/h 真空管道頭等艙，品嚐以藏紅花與烤杏仁鋪面的傳統 Machboos 羊肉飯，並由金黃阿拉伯長嘴壺注入清香微苦的 Gahwa 咖啡。',
      tip: '💡 賞味貼士：先吃一顆飽滿的帝王椰棗再啜飲阿拉伯咖啡，甘甜與香料層次瞬間綻放。'
    },
    {
      id: 'cairo_nile_koshari',
      region: 'africa',
      cityRegex: /cairo|alexandria|casablanca|tanger|marrakech|開羅|亞歷山大|卡薩布蘭卡|埃及|摩洛哥/i,
      station: '開羅拉美西斯站／丹吉爾 · 北非高鐵',
      title: '尼羅河高鐵杏脯羊肉塔吉鍋與埃及庫沙里',
      sub: '慢燉陶蓋塔吉鍋 · 酥脆洋蔥庫沙里 · 鮮泡北非薄荷茶',
      img: 'assets/v24/foods/food_cairo_nile_koshari.webp',
      desc: '結合摩洛哥 Al Boraq 高鐵與尼羅河高速走廊的雙城美饌：掀開尖頂陶蓋即湧出甜杏仁與慢燉羊肉香氣，配搭爽脆焦糖洋蔥庫沙里與滾燙青翠薄荷茶。',
      tip: '💡 賞味貼士：高舉茶壺拉出泡沫的薄荷茶是北非鐵道待客的最高禮遇。'
    },
    {
      id: 'capetown_blue_train',
      region: 'africa',
      cityRegex: /cape town|johannesburg|nairobi|lagos|開普敦|約翰內斯堡|奈羅比|南非|非洲/i,
      station: '開普敦總站 · 傳奇藍色列車餐車',
      title: '開普馬來香料烤肉派與南非國寶紅茶',
      sub: '金黃焗 Bobotie · 薑黃葡萄乾飯 · 路易博士茶',
      img: 'assets/v24/foods/food_capetown_blue_train.webp',
      desc: '當列車沿桌山海岸懸崖緩緩加速，白桌布餐車端出剛出爐的南非國菜 Bobotie：月桂葉烘烤蛋奶頂層下藏著微甜辛香肉餡，配搭無咖啡因的琥珀色國寶紅茶。',
      tip: '💡 賞味貼士：必配一匙南非甜杏桃果醬（Chutney），酸甜交織極具好望角風情。'
    },
    {
      id: 'buenosaires_asado_empanada',
      region: 'americas',
      cityRegex: /buenos aires|santiago|lima|bogota|mexico|布宜諾斯艾利斯|聖地牙哥|利馬|墨西哥|阿根廷/i,
      station: '布宜諾斯艾利斯雷蒂羅站 · 跨安第斯高速鐵路',
      title: '安第斯雪峰炭烤牛排、黃金餡餅與瑪黛茶',
      sub: '潘帕斯炭烤 Asado · 青醬 Chimichurri · 銀吸管瑪黛茶',
      img: 'assets/v24/foods/food_buenosaires_asado_empanada.webp',
      desc: '橫越終年積雪的安第斯山脈時，餐車木板奉上外焦內嫩的潘帕斯厚切炭烤牛排、兩枚手工捏花牛肉餡餅與傳統銀邊瑪黛茶壺，豪邁展現南美鐵道靈魂。',
      tip: '💡 賞味貼士：沾滿香草蒜蓉青醬並配一杯門多薩馬爾貝克紅酒，堪稱南美鐵道絕配。'
    },
    {
      id: 'rio_feijoada_pao',
      region: 'americas',
      cityRegex: /rio|sao paulo|brasilia|里約|聖保羅|巴西/i,
      station: '里約熱內盧／聖保羅高鐵 · 甜麵包山快線',
      title: '里約聖保羅高鐵陶鍋黑豆燉肉與巴西芝士球',
      sub: '慢燉 Feijoada · 現烤 Pão de Queijo · 冰涼巴西莓碗',
      img: 'assets/v24/foods/food_rio_feijoada_pao.webp',
      desc: '俯瞰瓜納巴拉灣碧藍海岸線的車窗旁，端上濃香黑豆燉肉配鮮橙片與烤木薯粉，再咬開外脆內 Q 的現烤木薯芝士麵包球，最後以冰涼巴西莓碗作結。',
      tip: '💡 賞味貼士：週三與週六班次特別供應完整陶鍋黑豆宴，是最道地的巴西節奏。'
    },
    {
      id: 'vancouver_rocky_salmon',
      region: 'americas',
      cityRegex: /vancouver|toronto|montreal|calgary|溫哥華|多倫多|滿地可|加拿大/i,
      station: '溫哥華太平洋中央站 · 洛磯山玻璃穹頂列車',
      title: '洛磯山穹頂餐車楓糖香煎野生三文魚',
      sub: '太平洋紅鮭 · 楓糖釉汁 · 香草燉飯 · 歐肯那根黑皮諾',
      img: 'assets/v24/foods/food_vancouver_rocky_salmon.webp',
      desc: '在 360 度玻璃拱頂下掠過翡翠冰川湖與針葉林海，主廚以魁北克純楓糖為野生太平洋三文魚刷上焦糖釉色，配搭烤蘆筍與卑詩省歐肯那根河谷黑皮諾紅酒。',
      tip: '💡 賞味貼士：上層全景穹頂座可邊用餐邊仰望洛磯山白頭鷹盤旋。'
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
  const STORAGE_STAMPS = 'orbit_v24_stamps_v1';
  const STORAGE_QUESTS = 'orbit_v24_quests_v1';
  function loadStoredObj(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveStoredObj(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  const v24State = {
    activeTab: 'magazine', // 'magazine' | 'social' | 'stamps' | 'quests'
    foodFilter: 'all',
    socialFilter: 'all',
    likedPosts: new Set(),
    stamps: loadStoredObj(STORAGE_STAMPS),
    claimedQuests: loadStoredObj(STORAGE_QUESTS),
    bonusPosts: []
  };

  /* ------------------------------------------------------------------------
     3B. V24 Batch 2: World Station Stamp Passport (12 Iconic Hubs)
     ------------------------------------------------------------------------ */
  const V24_STATION_STAMPS = [
    { id: 'tokyo', code: 'TYO-01', city: '東京', station: '東京駅 · 東海道／超導磁浮總站', icon: '🗼', color: '#b91c1c', rot: -7, featured: true, match: /tokyo|東京|yokohama|橫濱/i, note: '紅磚丸之內站舍與超導磁浮地下大廳交匯，鐵道迷一生必蓋的起點紀念章。' },
    { id: 'hk_wk', code: 'HKG-02', city: '香港', station: '香港西九龍站 · 廣深港高鐵', icon: '🥟', color: '#991b1b', rot: 6, featured: true, match: /hong kong|香港|west kowloon|西九龍|shenzhen|深圳|guangzhou|廣州/i, note: '流線型天幕俯瞰維港天際線，蓋章後順道在站內歎一籠熱辣辣蝦餃燒賣。' },
    { id: 'paris', code: 'PAR-03', city: '巴黎', station: '巴黎里昂站 · TGV 黃金列車樞紐', icon: '🥐', color: '#1d4ed8', rot: -10, featured: true, match: /paris|巴黎|lyon|里昂/i, note: '百年金色鐘樓與藍色列車壁畫餐廳，歐陸高鐵黃金時代的浪漫印記。' },
    { id: 'zurich', code: 'ZRH-04', city: '蘇黎世', station: '蘇黎世中央站 · 阿爾卑斯全景網', icon: '🏔️', color: '#0369a1', rot: 8, featured: false, match: /zurich|蘇黎世|geneva|日內瓦|bern|伯恩/i, note: '以秒計時的瑞士鐘錶級準點樞紐，通往冰河列車與雪山芝士火鍋的門戶。' },
    { id: 'rome', code: 'ROM-05', city: '羅馬', station: '羅馬特米尼站 · 紅箭 1000 總站', icon: '🏛️', color: '#9a3412', rot: -5, featured: false, match: /rome|羅馬|milan|米蘭|florence|佛羅倫斯/i, note: '古羅馬城牆遺跡就在月台旁，現代高鐵與千年歷史同框的奇觀印章。' },
    { id: 'mumbai', code: 'BOM-06', city: '孟買', station: '孟買 CSMT 站 · 世界遺產總站', icon: '🕌', color: '#c2410c', rot: 9, featured: false, match: /mumbai|孟買|delhi|德里|bengaluru|班加羅爾/i, note: '維多利亞哥德式圓頂與印度彩繪石雕，南亞最宏偉的鐵路宮殿印記。' },
    { id: 'dubai', code: 'DXB-07', city: '杜拜', station: '杜拜沙漠綠洲站 · 1200km/h 真空港', icon: '🌌', color: '#b45309', rot: -8, featured: false, match: /dubai|杜拜|迪拜|riyadh|利雅德|doha|多哈|istanbul|伊斯坦堡/i, note: '鏡面穹頂與太陽能光能陣列環繞，象徵海灣超高速真空管道新紀元。' },
    { id: 'cairo', code: 'CAI-08', city: '開羅', station: '開羅拉美西斯站 · 尼羅河高鐵', icon: '🌴', color: '#15803d', rot: 5, featured: false, match: /cairo|開羅|alexandria|亞歷山大|casablanca|卡薩布蘭卡/i, note: '阿拉伯風格拱廊與尼羅河畔棕櫚微風，北非跨國高鐵走廊的核心印記。' },
    { id: 'capetown', code: 'CPT-09', city: '開普敦', station: '開普敦總站 · 藍色列車終點', icon: '🌊', color: '#1e3a8a', rot: -9, featured: false, match: /cape town|開普敦|johannesburg|約翰內斯堡|nairobi|奈羅比/i, note: '背靠桌山、面向好望角兩洋交匯處，南半球最具傳奇色彩的鐵道紀念章。' },
    { id: 'buenosaires', code: 'BUE-10', city: '布宜諾斯艾利斯', station: '雷蒂羅車站 · 跨安第斯高速線', icon: '🥩', color: '#7e22ce', rot: 7, featured: false, match: /buenos aires|布宜諾斯艾利斯|santiago|聖地牙哥|rio|里約|sao paulo|聖保羅/i, note: '法式鐵藝穹頂與南美探戈風情，乘車直奔安第斯雪峰的起點紀念章。' },
    { id: 'vancouver', code: 'YVR-11', city: '溫哥華', station: '太平洋中央站 · 洛磯山全景號', icon: '🍁', color: '#be123c', rot: -6, featured: false, match: /vancouver|溫哥華|toronto|多倫多|new york|紐約/i, note: '北太平洋岸的經典紅磚總站，見證玻璃穹頂列車駛入翡翠冰川湖的起點。' },
    { id: 'sydney', code: 'SYD-12', city: '悉尼', station: '悉尼中央站 · 環澳高速走廊', icon: '⛵', color: '#0f766e', rot: 8, featured: false, match: /sydney|悉尼|雪梨|melbourne|墨爾本|singapore|新加坡|bangkok|曼谷/i, note: '砂岩鐘樓配搭未來感地下月台，南太平洋海岸高速鐵路的璀璨明珠。' }
  ];

  function getConnectedCityText(ctx) {
    const names = [];
    (ctx.lines || []).forEach(l => {
      if (l.name) names.push(l.name);
      (l.stops || []).forEach(sid => {
        const c = (ctx.cities || []).find(x => x.id === sid);
        if (c) names.push(`${c.id || ''} ${c.name || ''} ${c.en || ''}`);
      });
    });
    return names.join(' ');
  }

  /* ------------------------------------------------------------------------
     3C. V24 Batch 2: Blogger & Magazine Challenge Quests (6 Live Quests)
     ------------------------------------------------------------------------ */
  function buildBloggerQuests(ctx) {
    const stampCount = Object.keys(v24State.stamps).length;
    const lineCount = (ctx.lines || []).length;
    const otpVal = parseFloat(String(ctx.otpText || '96').replace(/[^0-9.]/g, '')) || 96;
    const maxSpd = ctx.maxSpeed || 0;
    const likeCount = v24State.likedPosts.size;

    return [
      {
        id: 'q_stamp_collector',
        avatar: '🎫',
        creator: '《ORBIT 月刊》總編室',
        handle: '官方印章巡禮企劃',
        title: '世界樞紐印章收藏家',
        desc: '在「車站打卡印章簿」收集至少 3 個世界名城車站紀念印章（本月 3 座特邀站可直接試乘蓋章）。',
        cur: Math.min(stampCount, 3),
        target: 3,
        unit: '枚印章',
        reward: 35,
        reviewPost: {
          platform: 'instagram',
          author: 'ORBIT 軌道風物誌 官方帳號',
          handle: '@orbit.rail.magazine',
          avatar: '📰',
          avatarBg: '#b91c1c',
          time: '剛剛 · 官方專題發布',
          text: `🎉 恭喜本網營運團隊率先達成「世界樞紐印章收藏家」里程碑！旅客爭相晒出紅印紀念護照，本月沿線站弁銷量暴升 40%！`,
          tags: '#ORBIT月刊 #車站印章簿 #鐵道護照',
          likes: 14200,
          replies: 620,
          img: 'assets/v24/foods/food_paris_tgv_bistro.webp'
        }
      },
      {
        id: 'q_social_buzz',
        avatar: '🔥',
        creator: '高鐵試車員阿健',
        handle: '@railfan_kin · Threads',
        title: '社群話題引爆：互動點讚挑戰',
        desc: '在「旅人社群動態」為至少 2 則旅人貼文按讚互動，提升鐵道品牌在 Threads 與 IG 的演算法曝光！',
        cur: Math.min(likeCount, 2),
        target: 2,
        unit: '次互動',
        reward: 25,
        reviewPost: {
          platform: 'threads',
          author: '高鐵試車員阿健',
          handle: '@railfan_kin',
          avatar: '🚄',
          avatarBg: '#0ea5e9',
          time: '剛剛 · Threads 熱門',
          text: `官方小編竟然落場逐個 post 互動派心心！！呢間高鐵公司好識玩社群行銷，即刻約埋班鐵道迷週末搭頭等餐車打卡！🔥`,
          tags: '#Threads熱門 #高鐵小編 #鐵道迷',
          likes: 8890,
          replies: 412,
          img: 'assets/v24/foods/food_shanghai_xiaolongbao.webp'
        }
      },
      {
        id: 'q_first_network',
        avatar: '🌍',
        creator: 'Elena · 美洲全景鐵道 Vlog',
        handle: 'YouTube · 58萬訂閱',
        title: '跨城鐵道網絡首航實測',
        desc: '在主地圖上開行至少 1 條營運中的高速鐵路或磁浮線路，邀請百萬旅遊博主登車拍攝開箱片。',
        cur: Math.min(lineCount, 1),
        target: 1,
        unit: '條營運線路',
        reward: 50,
        reviewPost: {
          platform: 'youtube',
          author: 'Elena · 美洲全景鐵道 Vlog',
          handle: 'YouTube · 58萬訂閱',
          avatar: '🦅',
          avatarBg: '#0f766e',
          time: '剛剛 · 獨家首航片',
          dur: '12:45',
          text: `【獨家首航開箱】直擊全新通車的「${ctx.topLineName}」！月台設計、全景車窗到沿線限定美食一鏡到底零濾鏡實測！`,
          tags: '#首航開箱 #高鐵Vlog #旅遊博主實測',
          likes: 34500,
          replies: 1480,
          img: 'assets/v24/foods/food_london_afternoon_tea.webp',
          cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 450 }
        }
      },
      {
        id: 'q_otp_gold',
        avatar: '⏱️',
        creator: 'Marco · 義式鐵道食記',
        handle: '@marco.frecciarossa · IG',
        title: '95% 準點率金牌口碑認證',
        desc: '開行線路並維持全網準點率 ≥ 95%，奪得《ORBIT 月刊》年度「全球最可靠鐵道營運商」頭條推薦。',
        cur: lineCount > 0 ? Math.min(Math.round(otpVal), 95) : 0,
        target: 95,
        unit: '% 準點率',
        reward: 60,
        reviewPost: {
          platform: 'instagram',
          author: 'Marco · 義式鐵道食記',
          handle: '@marco.frecciarossa',
          avatar: '🍝',
          avatarBg: '#b91c1c',
          time: '剛剛 · 金牌評測',
          text: `連搭五程全部準時到站唔差一分鐘！全網準點率高達 ${ctx.otpText}，難怪商務客全部棄機轉搭高鐵，餐車黑松露意粉都食得特別安心。`,
          tags: '#金牌準點率 #棄機搭高鐵 #ORBIT認證',
          likes: 19600,
          replies: 730,
          img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp'
        }
      },
      {
        id: 'q_nextgen_450',
        avatar: '⚡',
        creator: 'Samir · 環球極速鐵道評測',
        handle: 'YouTube · 74萬訂閱',
        title: '450+ km/h 次代極速專題片',
        desc: '於地圖上開行時速 ≥ 450 km/h 的次代無砟高鐵（如 ALFA-X 450）或超導磁浮列車，引爆科技圈討論！',
        cur: Math.min(maxSpd, 450),
        target: 450,
        unit: 'km/h',
        reward: 90,
        reviewPost: {
          platform: 'youtube',
          author: 'Samir · 環球極速鐵道評測',
          handle: 'YouTube · 74萬訂閱',
          avatar: '⚡',
          avatarBg: '#7c3aed',
          time: '剛剛 · 科技實測',
          dur: '16:10',
          text: `實測 ${maxSpd || 450} km/h 極速巡航！立起硬幣十分鐘紋風不動，呢個就係陸地貼地飛行嘅未來！`,
          tags: '#450kmh #磁浮時代 #科技Vlog',
          likes: 58200,
          replies: 2810,
          img: 'assets/v24/foods/food_zurich_glacier_fondue.webp',
          cabinDemo: { cabinMode: 'maglev', sceneryMode: 'mt_fuji', demoSpeed: 500 }
        }
      },
      {
        id: 'q_hyperloop_1200',
        avatar: '🚀',
        creator: 'Future Transit Lab',
        handle: 'YouTube · 112萬訂閱',
        title: '1,200 km/h 真空管道全球頭條',
        desc: '成功建成並開行時速 1,200 km/h 的 Hyperloop 真空管道列車，登上《ORBIT》世紀特刊封面並獲得巨額贊助！',
        cur: Math.min(maxSpd, 1200),
        target: 1200,
        unit: 'km/h',
        reward: 180,
        reviewPost: {
          platform: 'youtube',
          author: 'Future Transit Lab',
          handle: 'YouTube · 112萬訂閱',
          avatar: '🚀',
          avatarBg: '#4f46e5',
          time: '剛剛 · 世紀頭條',
          dur: '22:05',
          text: `HISTORY MADE! 1,200 km/h Vacuum Tube Hyperloop Is Officially Operational — Faster Than Commercial Aviation With Zero Airport Queues!`,
          tags: '#Hyperloop1200 #CenturyHeadline #FutureTransit',
          likes: 124000,
          replies: 6420,
          img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
          cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'silk_desert', demoSpeed: 1200 }
        }
      }
    ];
  }

  function awardBudget(millions) {
    try {
      const api = window.__RAIL_API;
      const st = api && api.getState ? api.getState() : null;
      if (st && typeof st.budget === 'number') {
        st.budget += millions;
        const el = document.getElementById('hud-budget');
        if (el) el.textContent = `$${Math.round(st.budget).toLocaleString()}M`;
      }
    } catch (e) {}
  }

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
      },
      {
        id: 'ig_rome_truffle',
        platform: 'instagram',
        author: 'Marco · 義式鐵道食記',
        handle: '@marco.frecciarossa',
        avatar: '🍝',
        avatarBg: '#b91c1c',
        time: '3 小時前 · 羅馬特米尼 → 米蘭中央站',
        text: `時速 360km 掠過托斯卡納葡萄園，侍應喺你面前即刨黑松露落手工蛋麵到，再配一杯 Espresso——呢個先叫歐洲高鐵行政艙！🇮🇹✨`,
        tags: '#Frecciarossa1000 #黑松露意粉 #意大利高鐵',
        likes: 11420,
        replies: 289,
        img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp'
      },
      {
        id: 'th_swiss_fondue',
        platform: 'threads',
        author: '雪山旅人 Chloe',
        handle: '@chloe.alps.rail',
        avatar: '🏔️',
        avatarBg: '#0369a1',
        time: '4 小時前 · 蘇黎世冰河全景列車',
        text: `認真問：有冇人同我一樣覺得喺零下十度嘅阿爾卑斯全景車廂食滾燙芝士火鍋，係人生必做清單 Top 3？拉絲拉到隔離座法國大叔都拍手 🧀🍷`,
        tags: '#瑞士冰河列車 #芝士火鍋 #AlpsRail',
        likes: 6340,
        replies: 512,
        img: 'assets/v24/foods/food_zurich_glacier_fondue.webp'
      },
      {
        id: 'yt_dubai_hyperloop',
        platform: 'youtube',
        author: 'Samir · 環球極速鐵道評測',
        handle: 'YouTube · 74萬訂閱',
        avatar: '🐪',
        avatarBg: '#d97706',
        time: '8 小時前 · 62.8萬次觀看',
        dur: '14:08',
        text: `1,200 km/h 杜拜至利雅德海灣真空管道首航！頭等艙食藏紅花烤羊腿配黃金壺阿拉伯咖啡，45 分鐘橫越沙漠係咩體驗？`,
        tags: '#GulfHyperloop #杜拜磁浮 #頭等餐車評測',
        likes: 41200,
        replies: 1960,
        img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
        cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'silk_desert', demoSpeed: 1200 }
      },
      {
        id: 'ig_mumbai_thali',
        platform: 'instagram',
        author: 'Aarav · 南亞鐵道攝影',
        handle: '@aarav.rails.in',
        avatar: '🍛',
        avatarBg: '#ea580c',
        time: '12 小時前 · 孟買 → 新德里致敬印度號',
        text: `黃昏金色陽光打入車窗，一盤亮晶晶嘅黃銅皇家塔利加埋紅泥陶杯 Masala Chai，成個車廂都係小荳蔻同藏紅花香氣。`,
        tags: '#VandeBharat #印度高鐵美食 #RoyalThali',
        likes: 15800,
        replies: 410,
        img: 'assets/v24/foods/food_mumbai_rajdhani_thali.webp'
      },
      {
        id: 'th_capetown_blue',
        platform: 'threads',
        author: '好望角慢旅筆記',
        handle: '@cape.bluetrain.log',
        avatar: '🦁',
        avatarBg: '#1d4ed8',
        time: '16 小時前 · 開普敦藍色列車',
        text: `窗外就係桌山同大西洋海浪，餐車端上熱辣辣 Bobotie 香料烤肉派同國寶紅茶。如果將來有高速磁浮直通開普敦同開羅，我一定即買全線套票！`,
        tags: '#南非藍色列車 #開普敦 #非洲鐵道夢',
        likes: 5210,
        replies: 244,
        img: 'assets/v24/foods/food_capetown_blue_train.webp'
      },
      {
        id: 'yt_andes_rockies',
        platform: 'youtube',
        author: 'Elena · 美洲全景鐵道 Vlog',
        handle: 'YouTube · 58萬訂閱',
        avatar: '🦅',
        avatarBg: '#0f766e',
        time: '1 天前 · 44.5萬次觀看',
        dur: '19:42',
        text: `從安第斯雪峰炭烤牛排到加拿大洛磯山玻璃穹頂楓糖三文魚：雙洲最靚雪山餐車一次過大比拼！`,
        tags: '#RockyMountaineer #安第斯列車 #全景餐車Vlog',
        likes: 28900,
        replies: 1120,
        img: 'assets/v24/foods/food_vancouver_rocky_salmon.webp',
        cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 500 }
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
            <button type="button" class="v24-tab active" data-v24tab="magazine">📰 官方月刊</button>
            <button type="button" class="v24-tab" data-v24tab="social">📱 旅人社群</button>
            <button type="button" class="v24-tab" data-v24tab="stamps">🎫 車站印章簿</button>
            <button type="button" class="v24-tab" data-v24tab="quests">🎬 博主挑戰</button>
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
      b.classList.remove('active', 'social-active', 'stamp-active', 'quest-active');
      if (t === v24State.activeTab) {
        if (t === 'social') b.classList.add('social-active');
        else if (t === 'stamps') b.classList.add('stamp-active');
        else if (t === 'quests') b.classList.add('quest-active');
        else b.classList.add('active');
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
              <button type="button" class="v24-fpill${v24State.foodFilter === 'mea' ? ' active' : ''}" data-rf="mea">中東與南亞</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'africa' ? ' active' : ''}" data-rf="africa">非洲大陸</button>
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
    } else if (v24State.activeTab === 'social') {
      const allPosts = [...v24State.bonusPosts, ...buildDynamicSocialPosts(ctx)];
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
    } else if (v24State.activeTab === 'stamps') {
      const connText = getConnectedCityText(ctx);
      const collected = Object.keys(v24State.stamps).length;
      body.innerHTML = `
        <div class="v24-passport-wrap">
          <div class="v24-passport-head">
            <div>
              <div class="v24-passport-title">🎫 環球高鐵車站打卡印章簿 · RAIL PASSPORT</div>
              <div class="v24-passport-sub">鋪設路線通車至世界名城樞紐（或前往本期 3 座特邀試乘站），即可親手蓋上車站專屬紀念紅印並獲得宣傳獎金！</div>
            </div>
            <div class="v24-passport-stats">
              <span class="v24-stat-chip">已收集 ${collected} / ${V24_STATION_STAMPS.length} 枚</span>
              <span class="v24-stat-chip">每枚宣傳獎金 +$12M</span>
            </div>
          </div>

          <div class="v24-stamp-grid">
            ${V24_STATION_STAMPS.map(st => {
              const stampedDate = v24State.stamps[st.id];
              const isConnected = st.match.test(connText);
              const canStamp = !stampedDate && (isConnected || st.featured);
              const badgeHtml = isConnected
                ? '<span class="v24-stamp-badge live">🟢 已通車直達</span>'
                : st.featured
                  ? '<span class="v24-stamp-badge featured">✨ 本期特邀試乘</span>'
                  : '<span class="v24-stamp-badge locked">🔒 待鋪軌通車</span>';
              return `
                <article class="v24-stamp-card${stampedDate ? ' stamped' : ''}">
                  <div class="v24-stamp-top">
                    <div>
                      <div class="v24-stamp-city">${st.city}</div>
                      <div class="v24-stamp-station">${st.station}</div>
                    </div>
                    ${badgeHtml}
                  </div>
                  <div class="v24-seal-zone">
                    ${stampedDate ? `
                      <div class="v24-ink-seal" style="--seal-color:${st.color};--seal-rot:${st.rot}deg;">
                        <div class="v24-ink-code">${st.code}</div>
                        <div class="v24-ink-icon">${st.icon}</div>
                        <div class="v24-ink-name">${st.city}紀念</div>
                        <div class="v24-ink-date">${stampedDate}</div>
                      </div>
                    ` : `
                      <div class="v24-seal-placeholder">
                        <div style="font-size:22px;opacity:0.55;">${st.icon}</div>
                        <div>${st.code}</div>
                        <div>尚未蓋章</div>
                      </div>
                    `}
                  </div>
                  <div class="v24-stamp-note">${st.note}</div>
                  ${stampedDate
                    ? `<button type="button" class="v24-stamp-btn done" disabled>✅ 已於 ${stampedDate} 完成打卡</button>`
                    : canStamp
                      ? `<button type="button" class="v24-stamp-btn ready" data-v24-stamp="${st.id}">📸 立即打卡蓋章（+$12M）</button>`
                      : `<button type="button" class="v24-stamp-btn locked" disabled>🔒 鋪軌連接${st.city}即可解鎖</button>`
                  }
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v24-stamp]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.getAttribute('data-v24-stamp');
          if (!sid || v24State.stamps[sid]) return;
          const dateLabel = `${ctx.year}.${String(ctx.month).padStart(2, '0')}`;
          v24State.stamps[sid] = dateLabel;
          saveStoredObj(STORAGE_STAMPS, v24State.stamps);
          awardBudget(12);
          renderBody();
        });
      });
    } else if (v24State.activeTab === 'quests') {
      const quests = buildBloggerQuests(ctx);
      const doneCount = quests.filter(q => v24State.claimedQuests[q.id]).length;
      body.innerHTML = `
        <div class="v24-quests-wrap">
          <div class="v24-quests-banner">
            <div>
              <div style="font-size:18px;font-weight:800;color:#f8fafc;">🎬 旅遊博主與《ORBIT 月刊》聯乘挑戰任務</div>
              <div style="font-size:12px;color:#bae6fd;margin-top:3px;">完成博主與編輯部的實測挑戰，領取巨額品牌贊助費，並即時於「📱 旅人社群」刊登認證好評貼文！</div>
            </div>
            <div style="font-size:13px;font-weight:700;color:#6ee7b7;background:rgba(15,23,42,0.6);padding:6px 14px;border-radius:999px;border:1px solid rgba(52,211,153,0.35);">
              已完成 ${doneCount} / ${quests.length} 項企劃
            </div>
          </div>

          <div class="v24-quest-grid">
            ${quests.map(q => {
              const claimed = !!v24State.claimedQuests[q.id];
              const ready = !claimed && q.cur >= q.target;
              const pct = Math.min(100, Math.round((q.cur / Math.max(1, q.target)) * 100));
              return `
                <article class="v24-quest-card${ready ? ' ready' : ''}${claimed ? ' claimed' : ''}">
                  <div class="v24-quest-creator">
                    <div class="v24-quest-avatar">${q.avatar}</div>
                    <div>
                      <div class="v24-quest-title">${q.title}</div>
                      <div class="v24-quest-handle">${q.creator} · ${q.handle}</div>
                    </div>
                  </div>
                  <div class="v24-quest-desc">${q.desc}</div>
                  <div>
                    <div class="v24-quest-prog-row">
                      <span>目前進度</span>
                      <span><strong>${q.cur}</strong> / ${q.target} ${q.unit} (${pct}%)</span>
                    </div>
                    <div class="v24-quest-bar"><span style="width:${pct}%"></span></div>
                  </div>
                  <div class="v24-quest-foot">
                    <div class="v24-quest-reward">🏆 贊助 +$${q.reward}M ＋ 社群頭條</div>
                    ${claimed
                      ? `<button type="button" class="v24-quest-btn done" disabled>✅ 已發佈好評</button>`
                      : ready
                        ? `<button type="button" class="v24-quest-btn claim" data-v24-claim="${q.id}">🎁 領獎並發帖</button>`
                        : `<button type="button" class="v24-quest-btn pending" disabled>進行中…</button>`
                    }
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v24-claim]').forEach(btn => {
        btn.addEventListener('click', () => {
          const qid = btn.getAttribute('data-v24-claim');
          const q = quests.find(x => x.id === qid);
          if (!q || v24State.claimedQuests[qid]) return;
          v24State.claimedQuests[qid] = true;
          saveStoredObj(STORAGE_QUESTS, v24State.claimedQuests);
          awardBudget(q.reward);
          if (q.reviewPost) {
            v24State.bonusPosts.unshift({ id: 'bonus_' + q.id, ...q.reviewPost });
          }
          renderBody();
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
    openStamps: () => openModal('stamps'),
    openQuests: () => openModal('quests'),
    foods: V24_FOOD_CATALOG,
    stamps: V24_STATION_STAMPS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV24, 550));
  } else {
    setTimeout(initV24, 550);
  }

  setInterval(() => {
    patchFoodEncyclopedia();
    mountHeaderButtons();
  }, 6000);
})();
