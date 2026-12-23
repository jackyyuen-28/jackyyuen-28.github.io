/* ==========================================================================
   V19 Authentic Railway Encyclopedia Data & Full-Screen Pop-up Viewer
   - 16 Iconic World Stations + 12 Regional Station Styles (Smart Fallback)
   - 7 Real Ekiben Classics + 12 Regional Railway Food Styles (Zero Empty Fallbacks)
   assets/v17_encyclopedia_data.js
   ========================================================================== */
(function () {
  'use strict';

  const REGIONAL_STATIONS = {
    china_hsr: {
      title: '中國現代高鐵綜合樞紐風格',
      subtitle: '大跨度流線鋼網架 · 高進低出立體換乘',
      img: 'assets/stations/style_china_hsr.webp',
      history: '2008 年京津城際與北京南站啟用以來，中國高速鐵路站房演化出獨特的「站城融合」巨構美學，從早期仿宮殿大屋頂走向現代大跨度流線型空間鋼網架與自然採光天窗。',
      craft: '典型設計採用「上進下出」立體分流：旅客由高架候車大廳俯瞰全場股道，經檢票口下樓直達島式月台；站前廣場對稱開闊，無縫銜接地鐵、高鐵與長途客運。',
      story: '中國高鐵站常以「某某東站／北站／南站」命名，將地方意象（如武漢的黃鶴展翅、昆明的孔雀開屏、廣州南的芭蕉葉）抽象為巨型白色雨棚曲線，成為當代中國城市的新門戶。'
    },
    japan_shinkansen: {
      title: '日本新幹線與地方名站風格',
      subtitle: '俐落機能美學 · 月台幕門與站前商圈',
      img: 'assets/stations/style_japan_shinkansen.webp',
      history: '自 1964 年東海道新幹線通車以來，日本高鐵車站以極致準點與高密度通勤效率聞名，兼顧抗震高架結構與緊湊的城市土地利用。',
      craft: '白色極簡高架站體配搭落地玻璃與高規格月台安全門，站內指標以色彩分級清晰引導；站體下方與周邊緊密結合百貨商場、駅弁專賣店與在來線轉乘通道。',
      story: '春季時站前廣場常見成排染井吉野櫻盛放，旅客在出發前五分鐘於月台買一盒地方特色「駅弁」與熱綠茶，已成為日本鐵道旅行最具儀式感的風景。'
    },
    europe_classic: {
      title: '歐洲古典鐵路總站風格',
      subtitle: '19 世紀鍛鐵玻璃大拱頂 · 石造鐘樓立面',
      img: 'assets/stations/style_europe_classic.webp',
      history: '19 世紀中後期工業革命黃金年代，歐洲各大都會把火車站視為「現代大教堂」，以宏偉的布雜藝術或新古典石造立面配搭跨度驚人的鑄鐵玻璃車棚（Train Shed）。',
      craft: '盡頭式月台讓旅客走出車廂即置身宏偉拱頂之下，無需繁複安檢即可步出鵝卵石站前廣場；歷史鐘樓與雕花拱窗至今仍守護著時速 320 公里的 TGV 與 ICE 列車。',
      story: '從巴黎里昂站的鐘樓與藍火車餐廳，到米蘭中央車站與安特衛普大廳，歐洲古典總站見證了百年文學、電影與跨國旅人的離合悲歡。'
    },
    alpine_nordic: {
      title: '瑞士與北歐木構山岳站風格',
      subtitle: '膠合木桁架 · 永續採光與精準轉乘',
      img: 'assets/stations/style_alpine_nordic.webp',
      history: '瑞士聯邦鐵路（SBB）與北歐各國鐵道重視自然融合與低碳建築，21 世紀起大量採用當地永續林木膠合桁架與三層保溫落地玻璃。',
      craft: '結構輕盈溫潤且能抵禦暴雪重壓，月台高度與低地板列車齊平，並搭配「鐘面時刻表（Taktfahrplan）」設計，讓高鐵、登山齒軌列車與湖上渡輪在整點精準銜接。',
      story: '在因特拉肯、蘇黎世或奧斯陸的冬日清晨，透過無框玻璃望向白雪覆蓋的阿爾卑斯或峽灣松林，手握一杯熱朱古力候車是無數旅人的夢想畫面。'
    },
    silk_central_asia: {
      title: '中亞絲路伊斯蘭拱頂高鐵站風格',
      subtitle: '青金藍馬賽克穹頂 · 現代絲路新樞紐',
      img: 'assets/stations/style_silk_central_asia.webp',
      history: '2011 年烏茲別克開通中亞首條高速鐵路「阿夫羅西亞布號（Afrosiyob）」連接塔什干、撒馬爾罕與布哈拉，將千年絲路驛站帶入高鐵時代。',
      craft: '建築外立面承襲帖木兒時期的尖拱門廊（Iwan）與青金藍琉璃釉磚幾何紋飾，後方則銜接鋼骨玻璃高架雨棚與現代電氣化月台。',
      story: '昔日商隊需耗時數週穿越克孜勒庫姆沙漠，如今乘高鐵僅兩小時便能從塔什干直抵撒馬爾罕雷吉斯坦廣場，古今交錯感極為震撼。'
    },
    mideast_oasis: {
      title: '中東未來主義沙漠綠洲站風格',
      subtitle: '遮陽流線飛翼 · 恆溫玻璃中庭與棕櫚水景',
      img: 'assets/stations/style_mideast_oasis.webp',
      history: '以沙烏地阿拉伯哈拉曼高鐵（Haramain HSR）與海灣跨國鐵路網為代表，中東高鐵站專為極端高溫與沙塵環境打造，是當代建築工程的前沿典範。',
      craft: '巨型雕塑感白色遮陽穹頂引入柔和漫射天光同時阻隔烈日，全封閉恆溫冷氣大廳內設有棕櫚樹與靜謐水景中庭，月台全線採用密閉式幕門隔熱防沙。',
      story: '這些如太空港般的沙漠樞紐不僅服務商務客與朝聖者，更展現了海灣國家由石油經濟轉向高速軌道與永續觀光的宏大願景。'
    },
    se_asia_tropical: {
      title: '東南亞熱帶花園高鐵站風格',
      subtitle: '挑高自然通風雨棚 · 垂直綠植與生態走廊',
      img: 'assets/stations/style_se_asia_tropical.webp',
      history: '隨雅萬高鐵、中老鐵路與泛亞鐵路網推進，東南亞新一代高鐵站將熱帶雨林氣候轉化為建築優勢，強調自然通風與生物親和設計（Biophilic Design）。',
      craft: '高聳格柵木紋遮陽頂棚搭配自然對流天窗，站內立柱與天橋覆滿熱帶垂吊綠植，下方無縫接駁高架輕軌與水上巴士碼頭。',
      story: '步入車站宛如置身陽光充沛的熱帶植物園，微風穿堂而過，完全顛覆傳統封閉式地下車站的悶熱印象。'
    },
    south_asia_heritage: {
      title: '南亞紅砂岩遺產車站風格',
      subtitle: '莫臥兒與印度撒拉遜拱廊 · 現代準高鐵融合',
      img: 'assets/stations/style_south_asia_heritage.webp',
      history: '印度次大陸擁有全球最龐大且最具生命力的鐵路網絡之一，自 19 世紀起建成的紅砂岩與雕花圓頂車站（如孟買 CST、勒克瑙站）是世界級建築瑰寶。',
      craft: '溫暖的拉賈斯坦紅砂岩拱廊、亭閣式圓頂（Chhatri）與鏤空石雕花窗保留歷史風華，月台層則翻新為大跨度鋼構雨棚，迎來「致敬印度號（Vande Bharat）」等現代電聯車。',
      story: '清晨金色陽光灑在紅砂岩拱門上，月台上飄散著現煮香料奶茶（Masala Chai）的香氣，濃縮了南亞大陸最鮮活的人文脈動。'
    },
    north_america_union: {
      title: '北美都會布雜藝術聯合總站風格',
      subtitle: '石灰岩巨柱拱廳 · 陽光天窗與都會天際線',
      img: 'assets/stations/style_north_america_union.webp',
      history: '20 世紀初北美鐵路黃金時代，紐約大中央、華盛頓聯合車站與芝加哥聯合車站以古羅馬浴場式的宏偉石灰岩拱頂，象徵城市的繁榮與公民精神。',
      craft: '數十米高的拱形教堂大窗讓陽光斜射大理石大廳，現今改建工程常在歷史大廳後方銜接全玻璃現代月台連廊，讓不鏽鋼高速列車與摩天樓群同框。',
      story: '這些「聯合車站（Union Station）」曾將多家私營鐵路公司匯聚於同一屋簷下，如今依然是北美東北走廊商務客每日穿梭的城市心臟。'
    },
    latin_andes: {
      title: '拉美安第斯高原景觀站風格',
      subtitle: '手工石牆紅瓦 · 全景玻璃候車亭與雲霧雪峰',
      img: 'assets/stations/style_latin_andes.webp',
      history: '穿越秘魯聖谷、庫斯科與安第斯高海拔山脈的鐵路自 20 世紀初便是工程奇蹟，現代觀光與城際車站延續印加石工傳統並引入通透玻璃結構。',
      craft: '站體以當地手工鑿石與紅陶瓦屋頂呼應山谷村落，側翼延伸出落地玻璃景觀候車廳，讓旅客在高原稀薄清冽的空氣中飽覽雲霧山脊。',
      story: '登上開往馬丘比丘或智利山谷的景觀列車，月台上常有身著羊駝毛披肩的手工藝市集，讓每一趟出發都像一場文化慶典。'
    },
    africa_terracotta: {
      title: '非洲現代赤陶高鐵站風格',
      subtitle: '幾何遮陽格柵 · 赤陶混凝土與高架通廊',
      img: 'assets/stations/style_africa_terracotta.webp',
      history: '自摩洛哥開通非洲首條 320 km/h「布拉克號（Al Boraq）」高鐵及東非現代標準軌鐵路落成，非洲當代建築師正以本土材料重新定義未來車站美學。',
      craft: '暖色赤陶質感清水混凝土結合非洲傳統幾何紋樣遮陽格柵，在強烈日照下投射出迷人光影，同時保持高架月台陰涼通風。',
      story: '站前廣場種植耐旱金合歡樹與靜水倒影池，象徵高速軌道正以永續姿態串聯非洲大陸的新興都會與自然奇觀。'
    },
    oceania_harbour: {
      title: '大洋洲海港帆頂高鐵站風格',
      subtitle: '白色張拉膜風帆屋頂 · 陽光海灣零距離',
      img: 'assets/stations/style_oceania_harbour.webp',
      history: '澳洲與紐西蘭的濱海都會車站深受海洋文化啟發，以輕盈通透的鋼索張拉膜與玻璃幕牆擁抱南半球充沛的陽光與海風。',
      craft: '宛如白帆張開的流線屋頂遮蔽烈日與海雨，開放式親水月台緊鄰遊艇碼頭與渡輪棧橋，實現「下車即登船」的海陸無縫接駁。',
      story: '無論是雪梨港灣、奧克蘭千帆之都還是昆士蘭海岸，海鷗與帆船點綴在高速列車窗外，構成獨一無二的南太平洋鐵道風景。'
    }
  };

  const ICONIC_STATIONS = {
    w_hk: {
      title: '香港西九龍站（Hong Kong West Kowloon）',
      subtitle: '全球最大地下高鐵站之一 · 一地兩檢大灣區門戶',
      img: 'assets/districts/hk_west_kowloon.webp',
      history: '2018 年 9 月 23 日正式通車，由建築師 Andrew Bromberg（Aedas）設計，是廣深港高鐵香港段終點站，總建築面積達 40 萬平方米。',
      craft: '車站上方標誌性的流線型「天空走廊」由超過 4,000 塊不規則玻璃與 8,000 噸鋼結構組成，讓自然陽光穿透至地下深層大廳，旅客可免費登頂遠眺維多利亞港天際線。',
      story: '站內實施「一地兩檢」跨境通關，從香港出發僅 14 分鐘即可抵達深圳福田、47 分鐘直達廣州南，並直通中國數十個主要城市。'
    },
    w_tyo: {
      title: '東京站丸之內（Tokyo Station Marunouchi）',
      subtitle: '1914 年紅磚辰野式名作 · 日本鐵道原點',
      img: 'assets/districts/tokyo_marunouchi.webp',
      history: '1914 年 12 月 20 日開業，由日本近代建築之父辰野金吾設計，以紅磚配白色花崗岩飾帶的「辰野式」立面聞名。二戰空襲損毀八角穹頂後，於 2012 年完整復原三層原貌。',
      craft: '南北兩座八角形穹頂內側飾有干支浮雕與飛鷹徽章，站體下方則是多條東海道、東北與北陸新幹線的起點，每日運量名列世界前茅。',
      story: '丸之內站前廣場正對皇居外苑，站內保留歷史悠久的東京車站大飯店（Tokyo Station Hotel），地下街更匯聚日本全國各地百餘款人氣駅弁。'
    },
    w_kyo: {
      title: '京都車站（Kyoto Station）',
      subtitle: '1997 年原廣司未來矩陣傑作 · 千年古都的現代門戶',
      img: 'assets/enc/enc_kyoto_station.webp',
      history: '現今第四代站體為紀念平安京建都 1,200 週年，由建築大師原廣司設計並於 1997 年落成。當年曾因高度突破古都景觀限制引發熱議，如今已成為京都最具代表性的當代建築地標。',
      craft: '長達 470 米的巨型鋼骨玻璃「矩陣」中庭象徵平安京棋盤式街道，內部串聯 171 級大階梯、45 米高空中徑路與劇場、百貨及飯店。',
      story: '黃昏時分坐在大階梯上，可透過巨幅玻璃幕牆欣賞京都塔在晚霞中亮燈，冬日階梯更會上演壯觀的 LED 燈光秀。'
    },
    w_osa: {
      title: '大阪車站城／新大阪（Osaka Station City）',
      subtitle: '巨型流線玻璃大屋頂 · 關西鐵道心臟',
      img: 'assets/enc/enc_osaka_station.webp',
      history: '大阪站自 1874 年開業以來一直是西日本鐵路中樞；2011 年落成的「大阪車站城」架起長 180 米、寬 100 米的流線大屋頂，覆蓋全數月台與南北兩翼百貨大樓。',
      craft: '大屋頂採用高透光玻璃與抗震鋼構桁架，將自然天光引入繁忙的軌道上方；鄰近的新大阪站則是東海道與山陽新幹線的銜接總站，每小時開出逾十班「希望號」。',
      story: '站在大阪車站「時空廣場」天橋上，可從正上方近距離俯瞰各色特急與通勤列車穿梭而過，是鐵道迷公認的關西最佳觀車點。'
    },
    w_spk: {
      title: '札幌車站（Sapporo Station / JR Tower）',
      subtitle: '北海道鐵道中樞 · 雪國玻璃門戶與北國起點',
      img: 'assets/enc/enc_sapporo_station.webp',
      history: '1880 年隨北海道首條鐵路「官營幌內鐵道」啟用，現今高架站體與 38 層 JR Tower 於 2003 年落成，並正迎來北海道新幹線延伸的全新時代。',
      craft: '車站外牆以通透玻璃配搭溫潤石材抵禦嚴冬酷寒，地下通道直連大通公園至薄野數公里地底商圈，讓旅客在暴雪天依然能溫暖往來市中心。',
      story: '每逢冬季，掛滿雪花的「北斗號」與「丁香號」特急列車駛入札幌月台，站內飄散著熱騰騰的拉麵與北海海鮮駅弁香氣。'
    },
    w_tpe: {
      title: '台北車站（Taipei Main Station）',
      subtitle: '1989 年傳統重檐歇山頂地標 · 三鐵共構首都心臟',
      img: 'assets/enc/enc_taipei_main.webp',
      history: '台北車站歷經清代、日治與戰後四代演變，現今第四代站體於 1989 年由沈祖海建築師設計啟用，外觀融合傳統中式雙重檐紅瓦大屋頂與現代對稱立面。',
      craft: '地下層整合台灣高鐵、台鐵縱貫線、台北捷運與桃園機場捷運，一樓則是無柱寬闊的黑白棋盤格大理石大廳，每日進出旅客逾五十萬人次。',
      story: '台北車站大廳的黑白格地板早已成為市民席地而坐、相約聚會與文化交流的獨特風景，一旁的台鐵便當本舖更是排隊常客。'
    },
    w_par: {
      title: '巴黎里昂車站（Paris Gare de Lyon）',
      subtitle: '1900 年世界博覽會傑作 · 藍火車餐廳與 TGV 搖籃',
      img: 'assets/districts/paris_gare_de_lyon.webp',
      history: '現今站體為迎接 1900 年巴黎世界博覽會由建築師 Marius Toudoire 興建，高達 67 米的方形鐘樓是塞納河畔不可忽視的地標。',
      craft: '1981 年法國首條 TGV 高速鐵路即由本站開出前往里昂，將巴黎至地中海沿岸的距離大幅縮短。',
      story: '車站二樓的「藍火車餐廳（Le Train Bleu）」建於 1901 年，以極致華麗的巴洛克鍍金壁畫聞名，香奈兒女士與多位文豪都曾是座上賓。'
    },
    w_lon: {
      title: '倫敦聖潘克拉斯國際車站（London St Pancras International）',
      subtitle: '1868 年維多利亞哥德復興傑作 · 歐洲之星英吉利海峽門戶',
      img: 'assets/enc/enc_london_stpancras.webp',
      history: '1868 年啟用，由工程師 William Henry Barlow 打造當時世界最大單跨鍛鐵玻璃拱頂（跨度 73 米），前方則由 George Gilbert Scott 設計紅磚哥德復興式米德蘭大飯店。1960 年代在詩人 John Betjeman 奔走下免於拆除。',
      craft: '2007 年耗資 8 億英鎊完成歷史修復並接入英國 1 號高速鐵路（HS1），上層延伸出長達 400 米的歐洲之星國際月台，同時於拱頂下設全歐洲最長香檳吧。',
      story: '大廳中豎立著高達 9 米的青銅雕像《The Meeting Place》，紀念無數旅人在倫敦與巴黎、布魯塞爾之間重逢與道別的鐵道浪漫。'
    },
    w_vce: {
      title: '威尼斯聖露西亞車站（Venezia Santa Lucia）',
      subtitle: '走出站門即見大運河 · 水上之城的唯一鐵路總站',
      img: 'assets/enc/enc_venice_santalucia.webp',
      history: '1861 年隨跨海鐵路橋（現自由橋）通車啟用，因選址原聖露西亞修道院而得名。現今理性主義現代派伊斯特拉白石立面於 1952 年竣工，巧妙與大運河對岸巴洛克教堂相望。',
      craft: '車站直接建於潟湖島嶼邊緣，設有 22 條盡頭式股道，無縫承接義大利「紅箭號（Frecciarossa）」高鐵與奧地利夜車，站前石階就是水上巴士（Vaporetto）與貢多拉碼頭。',
      story: '它是全世界極少數一推開車站大門便沒有任何汽車、只有運河波光與鐘樓倒影的火車站，這份瞬間墜入水都的視覺震撼令每位旅人難忘。'
    },
    w_bjs: {
      title: '北京南站（Beijing South Railway Station）',
      subtitle: '2008 年亞洲高鐵新紀元地標 · 祈年殿意象橢圓穹頂',
      img: 'assets/enc/enc_beijing_south.webp',
      history: '原址為 1897 年清末馬家堡車站，2008 年 8 月 1 日為迎接京津城際鐵路（中國首條 350 km/h 客運專線）與北京奧運重建啟用，由英國建築師 Terry Farrell 與中國設計團隊聯手打造。',
      craft: '巨型流線橢圓屋頂靈感取自天壇祈年殿三重檐，鋪設超過 3,200 塊太陽能光電板；站內採五層立體分流設計，設 13 座月台 24 條股道，是京滬高鐵的北方起點。',
      story: '北京南站開創了當代中國「空港式」高鐵大廳的建築範式，站內寬闊明亮的高架候車層常被旅人形容為「停滿高鐵的陸地航站樓」。'
    },
    w_zur: {
      title: '蘇黎世中央車站（Zürich Hauptbahnhof / Zürich HB）',
      subtitle: '1871 年瑞士鐵道心臟 · 每日近三千班次準點奇蹟',
      img: 'assets/enc/enc_zurich_hb.webp',
      history: '1847 年瑞士首條鐵路「西班牙麵包火車」即從此處發車，現存新文藝復興砂岩主樓於 1871 年落成。經多次地下擴建，現已成為歐洲最繁忙的鐵路樞紐之一。',
      craft: '車站結合地面歷史盡頭月台與兩座深層地下貫通車站（含 2014 年啟用的 Löwenstrasse 地下站），配合瑞士聯邦鐵路「整點脈衝時刻表」，每小時於 :00 與 :30 實現全國四面八方精準換乘。',
      story: '挑高的砂岩主大廳懸掛著藝術家 Niki de Saint Phalle 色彩斑斕的《守護天使》雕塑，每年冬季更會在此舉辦歐洲規模最大的室內聖誕市集。'
    },
    w_ist: {
      title: '伊斯坦堡錫爾凱吉車站（Sirkeci Terminal）',
      subtitle: '1890 年東方快車終點站 · 歐亞文明交會口',
      img: 'assets/districts/istanbul_sirkeci.webp',
      history: '1890 年 11 月 3 日落成，由德國建築師 August Jasmund 設計，是傳奇豪華列車「東方快車（Orient Express）」從巴黎橫越歐洲後的終點。',
      craft: '紅白條紋石砌外牆、馬蹄形奧斯曼拱窗與彩繪玻璃玫瑰窗，是「東方主義」折衷建築的代表作；現今地底更穿過馬爾馬拉海海底隧道（Marmaray）直連亞洲岸。',
      story: '偵探小說女王阿加莎·克里斯蒂多次搭乘東方快車抵達此站，並在鄰近的佩拉宮飯店寫下名作《東方快車謀殺案》。'
    },
    w_nyc: {
      title: '紐約大中央總站（Grand Central Terminal）',
      subtitle: '1913 年布雜藝術殿堂 · 星空穹頂與 44 座月台',
      img: 'assets/districts/ny_grand_central.webp',
      history: '1913 年 2 月 2 日開幕，擁有 44 座月台與 67 條股道，至今仍是全球月台數量最多的火車站。1970 年代在積琪蓮·甘迺迪等市民奔走下免於拆除，成為歷史保育典範。',
      craft: '主大廳高 38 米的綠松石色穹頂繪有 2,500 顆金色星座（以「上帝視角」反轉繪製），中央四面黃銅蛋白石時鐘更是紐約最具代表性的約會地標。',
      story: '大廳一角藏有聲學奇蹟「回音廊（Whispering Gallery）」，兩人站在對角線拱門輕聲耳語，聲音能沿陶磚拱頂清晰傳遞到另一端。'
    },
    w_skd: {
      title: '撒馬爾罕高鐵站（Samarkand）',
      subtitle: '帖木兒帝國古都 · 中亞高鐵明珠',
      img: 'assets/districts/samarkand_registan.webp',
      history: '撒馬爾罕擁有超過 2,750 年歷史，是古絲綢之路最繁華的十字路口。2011 年烏茲別克引入西班牙 Talgo 250 列車，讓古都正式邁入高鐵時代。',
      craft: '車站融合烏茲別克傳統青金藍琉璃幾何美學與現代潔淨候車大廳，距離世界遺產雷吉斯坦廣場與沙赫靜達陵墓僅十餘分鐘車程。',
      story: '高鐵開通後，旅人清晨可在塔什干出發，午前漫步在貼滿青金石色馬賽克的經學院廣場，傍晚再搭高鐵續往布哈拉。'
    },
    w_pet: {
      title: '佩特拉玫瑰峽谷（Petra）',
      subtitle: '納巴泰王國岩鑿奇蹟 · 漢志鐵路歷史走廊',
      img: 'assets/districts/petra_canyon.webp',
      history: '公元前 4 世紀由納巴泰人於玫瑰紅色砂岩峽谷中鑿刻而成的商隊都城，掌控阿拉伯半島至地中海的乳香與香料貿易。',
      craft: '穿過長 1.2 公里的蛇道峽谷（Al-Siq），高達 40 米的卡茲尼神殿（Al-Khazneh）豁然現於眼前；現代中東鐵路規劃正重現昔日漢志鐵路貫穿約旦高原的壯麗路線。',
      story: '隨著日照角度變化，峽谷岩壁會呈現由粉紅、赭紅到深紫的迷人層次，被譽為「玫瑰紅城市，時間一半那樣古老」。'
    },
    w_cuz: {
      title: '庫斯科與馬丘比丘鐵路（Cusco / Machu Picchu）',
      subtitle: '印加帝國聖谷鐵道 · 雲端之字形爬坡奇蹟',
      img: 'assets/districts/machu_picchu_valley.webp',
      history: '從印加古都庫斯科出發，沿烏魯班巴河谷蜿蜒通往熱水鎮（Aguas Calientes）的窄軌鐵路，是前往世界新七大奇蹟馬丘比丘最經典的交通方式。',
      craft: '列車離開庫斯科盆地時必須採用「之字形折返線（Switchback）」克服陡峭高差，觀光車廂配備全景天窗讓旅客仰望壯麗安第斯峭壁。',
      story: '清晨從庫斯科登車，窗外由高原梯田逐漸過渡到亞馬遜邊緣雲霧林，是南美洲最具史詩感的鐵道旅程。'
    }
  };

  const REAL_EKIBEN = {
    yokohama_shumai: {
      title: '橫濱崎陽軒「燒賣便當」（シウマイ弁当）',
      subtitle: '1954 年誕生 · 日本銷量第一的傳奇駅弁',
      badge: '🍱 真實鐵道名物 · 橫濱',
      img: 'assets/enc/food_yokohama_shumai.webp',
      history: '橫濱崎陽軒創於 1908 年，1928 年研發出冷食依然鮮美彈牙的豬肉干貝燒賣，並於 1954 年推出「燒賣便當」，至今已累計售出數億盒。',
      craft: '便當刻意採用未塗漆的天然薄木片（經木）便當盒，能自然吸收多餘水氣，讓米飯粒粒分明；配菜除了 5 顆招牌燒賣，還有筍乾、照燒鮪魚、玉子燒與一顆杏脯乾。',
      story: '日本人常爭論「最後一口應該留給燒賣還是杏脯乾」，這盒便當幾乎成為乘東海道新幹線離開橫濱或東京的國民記憶。'
    },
    akashi_tako: {
      title: '明石「ひっぱりだこ飯」（章魚陶壺飯）',
      subtitle: '1998 年明石海峽大橋通車紀念名作',
      badge: '🍱 真實鐵道名物 · 兵庫明石／神戶',
      img: 'assets/enc/food_akashi_tako.webp',
      history: '由神戶老字號便當商「淡路屋」於 1998 年為慶祝明石海峽大橋落成而設計，靈感來自明石漁民捕撈真章魚的傳統陶製章魚壺。',
      craft: '打開紙蓋，醬油高湯炊飯上鋪滿燉得軟嫩入味的明石真章魚、星鰻與菜花，飯底還藏著一顆鮮甜章魚丸，吃完後真實陶壺可帶回家當茶杯或筆筒。',
      story: '明石海峽水流湍急，孕育出肉質緊實的明石章魚，這款結合工藝陶壺與海味的名物常在西明石與新神戶站午後即售罄。'
    },
    taiwan_pork: {
      title: '台鐵經典八角木片滷排骨便當',
      subtitle: '1949 年起飄香七十載 · 台灣人的共同鐵道記憶',
      badge: '🍱 真實鐵道名物 · 台灣',
      img: 'assets/enc/food_taiwan_pork.webp',
      history: '早年台灣鐵路局餐旅服務總所於台北、台中、高雄與花蓮鐵路餐廳現做現賣，早期使用不鏽鋼圓盒，列車長還會逐節車廂回收清洗。',
      craft: '精選帶骨里肌肉先拍鬆薄炸再入老滷汁浸漬，配上一顆滷蛋、豆干、酸菜與高麗菜，鋪在熱騰騰的蓬萊米飯上，鹹香樸實卻令人回味無窮。',
      story: '即便高鐵大幅縮短南北車程，許多台灣旅客仍會特意走去台鐵便當本舖買一盒八角木片排骨便當帶上車享用。'
    },
    sendai_gyutan: {
      title: '仙台炭烤牛舌加熱便當（網焼き牛たん弁当）',
      subtitle: '拉繩即熱黑科技 · 東北新幹線必吃名物',
      badge: '🍱 真實鐵道名物 · 仙台',
      img: 'assets/enc/food_sendai_gyutan.webp',
      history: '二戰後仙台料理人佐野啟四郎將美軍基地剩餘食材化腐朽為神奇，創作出厚切炭烤牛舌配麥飯的仙台名菜，後由「こばやし」開發出加熱駅弁。',
      craft: '便當底部內藏生石灰發熱包，只要輕輕拉出黃色細繩，5 分鐘內便會冒出陣陣白煙，在高速列車上也能品嚐到滾燙多汁、炭香四溢的厚切牛舌。',
      story: '在雪花紛飛的東北新幹線車廂裡，拉開加熱繩那一刻散發出的炭烤香氣，總能讓鄰座乘客投來羨慕目光。'
    },
    sapporo_kaisen: {
      title: '札幌北海豪華海鮮丼駅弁（石狩鮭めし／海鮮弁当）',
      subtitle: '北海道四大海味滿載 · 雪國特急必吃奢侈名物',
      badge: '🍱 真實鐵道名物 · 北海道札幌',
      img: 'assets/enc/food_sapporo_kaisen.webp',
      history: '自 1923 年札幌站老字號「弁菜亭」推出石狩鮭魚飯以來，北海道海鮮駅弁不斷升級，集結鄂霍次克海與噴火灣當令漁獲。',
      craft: '木盒醋飯上豪氣鋪滿醃漬鮭魚卵（Ikura）、清甜松葉蟹腳、濃郁海膽與炙燒干貝，冷食更能鎖住海鮮鮮甜彈性。',
      story: '搭乘特急列車穿越白雪皚皚的石狩平原時，配上一杯熱煎茶享用北海海鮮丼，是許多旅人最難忘的北國鐵道記憶。'
    },
    hk_roast: {
      title: '港式明爐叉燒與點心餐盒',
      subtitle: '嶺南燒味工藝 · 西九龍出發的港味儀式',
      badge: '🍱 嶺南鐵道風味 · 香港',
      img: 'assets/foods/food_style_hk.webp',
      history: '香港茶樓「一盅兩件」與明爐燒味文化源於嶺南飲食傳統，融合百餘年商埠演變，發展出講究火候、蜜汁焦香與手工摺紋的精緻工藝。',
      craft: '半肥瘦梅頭肉以玫瑰露酒、麥芽糖與南乳醃製，明爐炙烤出微焦燶邊；配搭晶瑩蝦餃與蟹籽燒賣，佐以絲襪奶茶或陳年普洱解膩。',
      story: '從香港西九龍乘高鐵北上，點一客剛出爐的叉燒飯配點心與港式奶茶，是許多大灣區商務客與旅人最療癒的起程片刻。'
    },
    samarkand_plov: {
      title: '撒馬爾罕烏茲別克手抓飯（Osh / Plov）',
      subtitle: '聯合國非物質文化遺產 · 絲路款待最高禮儀',
      badge: '🍱 真實絲路名物 · 撒馬爾罕',
      img: 'assets/enc/food_samarkand_plov.webp',
      history: '2016 年獲聯合國教科文組織列入人類非物質文化遺產。在烏茲別克，手抓飯不僅是日常主食，更是婚喪節慶與款待遠客不可或缺的靈魂料理。',
      craft: '撒馬爾罕流派講究「分層烹煮不翻炒」：大鐵鍋底以羊肉與胡麻油爆香，鋪上切絲黃胡蘿蔔、鷹嘴豆、葡萄乾與孜然，最上層蓋滿長粒米慢燜，上桌時才層層裝盤。',
      story: '當地流傳一句諺語：「有錢人天天吃抓飯，窮人也只吃抓飯。」搭乘中亞高鐵穿越絲路綠洲時，一盤金黃油亮的抓飯配熱綠茶最能慰藉旅途。'
    }
  };

  // 12 Regional Food Style Fallback Photos (Zero Empty Dining Car Fallbacks!)
  const REGIONAL_FOOD_IMAGES = {
    japan:        'assets/foods/food_style_japan.webp',
    china:        'assets/foods/food_style_china.webp',
    hk:           'assets/foods/food_style_hk.webp',
    taiwan:       'assets/foods/food_style_taiwan.webp',
    europe:       'assets/foods/food_style_europe.webp',
    italy:        'assets/foods/food_style_italy.webp',
    silk:         'assets/foods/food_style_silk.webp',
    mideast:      'assets/foods/food_style_mideast.webp',
    se_asia:      'assets/foods/food_style_se_asia.webp',
    south_asia:   'assets/foods/food_style_south_asia.webp',
    americas:     'assets/foods/food_style_americas.webp',
    africa_latin: 'assets/foods/food_style_africa_latin.webp'
  };

  window.V17_ENCYCLOPEDIA = {
    REGIONAL_STATIONS,
    ICONIC_STATIONS,
    REAL_EKIBEN,
    REGIONAL_FOOD_IMAGES
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Smart architecture inference (fixes old savegames where city.stationStyle was undefined!)
  function inferStationStyle(city) {
    if (!city) return 'europe_classic';
    if (city.stationStyle && REGIONAL_STATIONS[city.stationStyle]) return city.stationStyle;
    const n = (city.name || '') + ' ' + (city.role || '');
    const id = city.id || '';
    const cont = city.continent || '';
    if (/東京|大阪|京都|橫濱|名古屋|札幌|福岡|仙台|神戶|廣島|金澤|新潟|長野|靜岡|岡山|高松|鹿兒島|長崎|函館|青森|那霸|輕井澤|日光|熊本|新幹線/.test(n)) return 'japan_shinkansen';
    if (/北京|上海|廣州|深圳|香港|澳門|昆明|成都|重慶|武漢|西安|杭州|南京|蘇州|天津|哈爾濱|瀋陽|長沙|鄭州|福州|廈門|青島|大連|拉薩|烏魯木齊|貴陽|南寧|台北|台中|台南|高雄|花蓮|台東|新竹|嘉義|基隆|大灣區|華夏/.test(n)) return 'china_hsr';
    if (/瑞士|蘇黎世|日內瓦|巴塞爾|奧斯陸|斯德哥爾摩|哥本哈根|赫爾辛基|雷克雅維克|塔林|阿爾卑斯|盧布爾雅那/.test(n)) return 'alpine_nordic';
    if (/杜拜|利雅德|麥加|麥地那|吉達|多哈|阿布達比|安曼|佩特拉|耶路撒冷|科威特|馬斯喀特|中東/.test(n)) return 'mideast_oasis';
    if (/撒馬爾罕|塔什干|布哈拉|阿拉木圖|阿斯塔納|比什凱克|杜尚貝|阿什哈巴德|巴庫|第比利斯|埃里溫|德黑蘭|烏蘭巴托/.test(n)) return 'silk_central_asia';
    if (/新加坡|曼谷|吉隆坡|雅加達|河內|胡志明|馬尼拉|永珍|金邊|仰光|峇里|清邁/.test(n)) return 'se_asia_tropical';
    if (/德里|孟買|加爾各答|班加羅爾|清奈|海得拉巴|卡拉奇|拉合爾|伊斯蘭馬巴德|達卡|科倫坡|加德滿都/.test(n)) return 'south_asia_heritage';
    if (/雪梨|墨爾本|布里斯本|伯斯|阿德萊德|坎培拉|奧克蘭|威靈頓|基督城|蘇瓦|檀香山/.test(n)) return 'oceania_harbour';
    if (cont === 'east_asia') return 'china_hsr';
    if (cont === 'africa') return 'africa_terracotta';
    if (cont === 'silk_mideast') return 'silk_central_asia';
    if (cont === 'south_se_asia') return 'se_asia_tropical';
    if (cont === 'americas_oceania') {
      if ((city.lat || 0) < 24 && (city.lng || 0) < -30) return 'latin_andes';
      if ((city.lng || 0) > 100) return 'oceania_harbour';
      return 'north_america_union';
    }
    return 'europe_classic';
  }

  function inferFoodImage(city) {
    if (!city) return REGIONAL_FOOD_IMAGES.europe;
    const n = (city.name || '') + ' ' + (city.ekiben || '') + ' ' + (city.role || '');
    const st = inferStationStyle(city);
    if (/香港|澳門|廣州|深圳|叉燒|點心|燒味/.test(n)) return REGIONAL_FOOD_IMAGES.hk;
    if (/台北|台中|台南|高雄|花蓮|台東|新竹|嘉義|基隆|台灣|排骨便當|擔仔麵/.test(n)) return REGIONAL_FOOD_IMAGES.taiwan;
    if (/羅馬|米蘭|威尼斯|佛羅倫斯|那不勒斯|意粉|薄餅|提拉米蘇|燉飯/.test(n)) return REGIONAL_FOOD_IMAGES.italy;
    if (st === 'japan_shinkansen') return REGIONAL_FOOD_IMAGES.japan;
    if (st === 'china_hsr') return REGIONAL_FOOD_IMAGES.china;
    if (st === 'silk_central_asia') return REGIONAL_FOOD_IMAGES.silk;
    if (st === 'mideast_oasis') return REGIONAL_FOOD_IMAGES.mideast;
    if (st === 'se_asia_tropical') return REGIONAL_FOOD_IMAGES.se_asia;
    if (st === 'south_asia_heritage') return REGIONAL_FOOD_IMAGES.south_asia;
    if (st === 'north_america_union' || st === 'oceania_harbour') return REGIONAL_FOOD_IMAGES.americas;
    if (st === 'latin_andes' || st === 'africa_terracotta') return REGIONAL_FOOD_IMAGES.africa_latin;
    return REGIONAL_FOOD_IMAGES.europe;
  }

  function ensureEncycModal() {
    let m = document.getElementById('v17-encyc-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v17-encyc-modal';
    m.innerHTML = `
      <div class="v17-encyc-sheet" role="dialog" aria-label="鐵道風物志大圖百科">
        <div class="v17-encyc-hero">
          <img id="v17-encyc-img" src="" alt="">
          <button type="button" class="v17-encyc-close" id="v17-encyc-close">✕ 關閉</button>
          <div class="v17-encyc-hero-caption">
            <div class="v17-encyc-badge" id="v17-encyc-badge">📖 真實人文與建築考據</div>
            <h2 id="v17-encyc-title"></h2>
            <p id="v17-encyc-sub"></p>
          </div>
        </div>
        <div class="v17-encyc-body" id="v17-encyc-body"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v17-encyc-close').addEventListener('click', () => m.classList.remove('open'));
    return m;
  }

  window.openV17Encyclopedia = function (entry, gameMetaHtml) {
    if (!entry) return;
    const m = ensureEncycModal();
    m.querySelector('#v17-encyc-img').src = entry.img || 'assets/stations/style_china_hsr.webp';
    m.querySelector('#v17-encyc-img').alt = entry.title || '';
    m.querySelector('#v17-encyc-badge').textContent = entry.badge || '📖 真實人文與鐵道風物志';
    m.querySelector('#v17-encyc-title').textContent = entry.title || '';
    m.querySelector('#v17-encyc-sub').textContent = entry.subtitle || '';
    m.querySelector('#v17-encyc-body').innerHTML = `
      <div class="v17-encyc-grid">
        <div class="v17-encyc-sec">
          <h4>🏛️ 歷史與源流</h4>
          <p>${escHtml(entry.history || '')}</p>
        </div>
        <div class="v17-encyc-sec">
          <h4>⚙️ 建築結構／工藝特色</h4>
          <p>${escHtml(entry.craft || '')}</p>
        </div>
        <div class="v17-encyc-sec v17-encyc-full">
          <h4>✨ 在地故事與鐵道文化</h4>
          <p>${escHtml(entry.story || '')}</p>
        </div>
      </div>
      ${gameMetaHtml ? `<div class="v17-encyc-gamebox">${gameMetaHtml}</div>` : ''}`;
    m.classList.add('open');
  };

  window.getStationVisualForCity = function (city) {
    if (!city) return REGIONAL_STATIONS.china_hsr;
    if (ICONIC_STATIONS[city.id]) {
      return { ...ICONIC_STATIONS[city.id], isIconic: true };
    }
    const stKey = inferStationStyle(city);
    const reg = REGIONAL_STATIONS[stKey] || REGIONAL_STATIONS.china_hsr;
    return {
      ...reg,
      title: `${city.name}站 · ${reg.title}`,
      subtitle: `${city.role || '區域鐵路樞紐'} · ${reg.subtitle}`,
      isIconic: false
    };
  };

  window.getEkibenEntryForCity = function (city) {
    if (!city) return REAL_EKIBEN.hk_roast;
    const n = (city.ekiben || '') + ' ' + (city.name || '');
    if (n.includes('燒賣便當') || city.id === 'w_yok') return REAL_EKIBEN.yokohama_shumai;
    if (n.includes('章魚') || city.id === 'w_ukb') return REAL_EKIBEN.akashi_tako;
    if (n.includes('滷排骨') || city.id === 'w_tpe') return REAL_EKIBEN.taiwan_pork;
    if (n.includes('牛舌') || city.id === 'w_sdj') return REAL_EKIBEN.sendai_gyutan;
    if (n.includes('海鮮丼') || city.id === 'w_spk') return REAL_EKIBEN.sapporo_kaisen;
    if (n.includes('手抓飯') || city.id === 'w_skd' || city.id === 'w_bhk') return REAL_EKIBEN.samarkand_plov;
    if (city.id === 'w_hk' || city.id === 'w_gz') return REAL_EKIBEN.hk_roast;
    return {
      title: `${city.name}名物：${city.ekiben || '地方特色火車便當'}`,
      subtitle: `${city.role || '沿線樞紐'} · 車站月台與餐車限定販售`,
      badge: '🍱 沿線駅弁與飲食風物',
      img: inferFoodImage(city),
      history: `隨「${city.name}」納入高速鐵路與跨洲鐵道網絡，當地最具代表性的傳統風味被改造成便於車廂享用的精緻火車便當（駅弁），成為旅人認識這座城市的第一口記憶。`,
      craft: `選用${city.name}周邊當季食材並保留地道調味，配搭保溫或木片透氣餐盒，確保在時速 300 至 600 公里的車廂內依然保持極佳風味。`,
      story: `在月台發車鈴響起前買上一盒「${city.ekiben || '站弁'}」，一邊透過全景車窗眺望沿途風景一邊細細品嚐，正是鐵道旅行無可取代的樂趣。`
    };
  };
})();
