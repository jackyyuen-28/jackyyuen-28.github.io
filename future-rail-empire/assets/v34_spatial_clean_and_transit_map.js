/* ==========================================================================
   V35 Spatial HUD Declutter + Geographic Schematic World Transit Map
   (Stylized World Continents Base + Direct Single-Line Routing +
    Official 5-Style Route Directory + Zero-Distortion Station Nameplates)
   assets/v34_spatial_clean_and_transit_map.js
   ========================================================================== */
(function () {
  if (window.__V34_STUDIO_LOADED) return;
  window.__V34_STUDIO_LOADED = true;

  /* ------------------------------------------------------------------------
     1. STYLIZED SCHEMATIC WORLD CONTINENTS (Real lng/lat Polygons, ~3KB)
     ------------------------------------------------------------------------ */
  const WORLD_CONTINENTS = [
    // North America
    [[-168,66],[-140,70],[-120,69],[-95,68],[-82,62],[-62,55],[-55,47],[-67,44],[-71,41],[-75,38],[-81,31],[-81,25],[-84,29],[-90,29],[-97,26],[-97,19],[-87,21],[-83,10],[-78,8],[-84,9],[-92,15],[-105,20],[-112,28],[-117,32],[-124,40],[-125,49],[-138,59],[-162,59],[-168,66]],
    // Greenland
    [[-52,60],[-42,60],[-20,70],[-18,81],[-45,83],[-62,76],[-54,68],[-52,60]],
    // South America
    [[-78,9],[-70,12],[-60,8],[-50,1],[-35,-6],[-38,-14],[-42,-23],[-54,-34],[-65,-42],[-68,-54],[-74,-52],[-72,-36],[-71,-18],[-81,-5],[-78,9]],
    // Europe (Mainland)
    [[-9,37],[-9,43],[-2,43],[-4,48],[2,51],[8,54],[10,58],[5,61],[12,66],[25,71],[32,69],[42,66],[58,68],[60,55],[48,47],[40,45],[36,46],[29,41],[24,38],[20,40],[15,38],[12,42],[9,44],[4,43],[0,39],[-5,36],[-9,37]],
    // UK & Ireland
    [[-6,50],[-5,55],[-3,58],[1,52],[1,51],[-6,50]],
    // Africa
    [[-17,15],[-6,35],[10,37],[12,33],[25,32],[33,31],[39,22],[43,12],[51,11],[41,-2],[40,-15],[35,-25],[28,-33],[18,-34],[14,-22],[12,-6],[9,4],[2,6],[-8,5],[-16,11],[-17,15]],
    // Asia (Mainland)
    [[29,41],[42,41],[52,40],[60,55],[60,68],[85,73],[115,73],[142,70],[170,66],[162,58],[142,54],[136,44],[129,40],[129,35],[126,37],[122,40],[118,39],[122,37],[120,34],[122,31],[120,26],[114,22],[109,21],[109,13],[104,10],[103,2],[100,6],[98,16],[92,22],[88,22],[80,13],[77,8],[72,20],[67,25],[57,26],[50,30],[48,29],[56,22],[52,16],[44,13],[36,28],[35,36],[29,41]],
    // Japan
    [[130,32],[131,34],[135,34],[140,35],[141,39],[145,44],[142,45],[139,38],[136,36],[131,34],[130,32]],
    // Taiwan
    [[120.2,22.2],[121.8,25.2],[121.6,23.5],[120.8,22.0],[120.2,22.2]],
    // Australia
    [[114,-22],[123,-17],[131,-12],[136,-12],[142,-11],[146,-18],[153,-27],[150,-37],[140,-38],[130,-32],[115,-34],[114,-22]]
  ];

  /* ------------------------------------------------------------------------
     2. 5 WORLD METRO DESIGN SYSTEMS & BILINGUAL STATION DICTIONARY
     ------------------------------------------------------------------------ */
  const STYLES = {
    mtr: {
      id: 'mtr',
      label: '🇭🇰 香港 MTR',
      fullName: '香港港鐵 MTR 世界路網圖',
      badgeShape: 'bar',
      lightLegend: true,
      seaBg: '#cbe7f8',
      landFill: '#ffffff',
      landStroke: '#8ec2e6',
      halo: '#ffffff',
      textColor: '#0f172a',
      subTextColor: '#475569',
      lineWidth: 7.4,
      note: '參考港鐵路線圖：維港淺藍海域、純白陸地、圓角粗軌與黑邊白色膠囊轉乘站、終點彩色路線牌與宋體中文＋英文站名。',
      palette: ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#8D5B2B', '#E5007E']
    },
    tokyo: {
      id: 'tokyo',
      label: '🇯🇵 東京 JR／地鐵',
      fullName: '東京 JR 東日本／東京メトロ路網圖',
      badgeShape: 'square',
      lightLegend: true,
      seaBg: '#dcecf9',
      landFill: '#f9fafb',
      landStroke: '#b8cadb',
      halo: '#f9fafb',
      textColor: '#111827',
      subTextColor: '#4b5563',
      lineWidth: 8.2,
      note: '參考 JR 東日本與新幹線路網：經典白芯鐵道雙軌線條、白底黑框大樞紐站名框、車站編號方框，以及正確日文、假名與羅馬字。',
      palette: ['#80C241', '#FF9500', '#F62E36', '#009BBF', '#00A650', '#9B7CB6', '#0079C2', '#E5007F']
    },
    paris: {
      id: 'paris',
      label: '🇫🇷 巴黎地鐵／RER',
      fullName: '巴黎 RATP 地鐵與 RER 世界路網圖',
      badgeShape: 'circle',
      lightLegend: true,
      seaBg: '#cfe2f0',
      landFill: '#f8f4e8',
      landStroke: '#b7c7d6',
      halo: '#f8f4e8',
      textColor: '#002664',
      subTextColor: '#425b84',
      lineWidth: 6.4,
      note: '參考巴黎 RATP 奶油象牙底圖、塞納藍水域、深海藍 Parisine 字體、終點與沿線圓形路線徽章，以及正確法文＋英文站名。',
      palette: ['#003CA6', '#FFCD00', '#00814F', '#CF009E', '#E3051C', '#62259D', '#FA9E0D', '#6ECA97']
    },
    london: {
      id: 'london',
      label: '🇬🇧 倫敦地鐵',
      fullName: '倫敦地鐵 TfL 世界路網圖',
      badgeShape: 'bar',
      lightLegend: true,
      seaBg: '#cce4f4',
      landFill: '#fbf9f2',
      landStroke: '#b7cde0',
      halo: '#fbf9f2',
      textColor: '#0019A8',
      subTextColor: '#3b4f8c',
      lineWidth: 6.8,
      note: '致敬 Harry Beck 倫敦地鐵圖：45°／90° 八方向折線走線、經典垂直站點短刻度與白芯黑圈轉乘站、TfL Roundel 徽章與純英文標註。',
      palette: ['#DC241F', '#0019A8', '#00782A', '#FFD300', '#9B0056', '#0098D4', '#E32017', '#894E24']
    },
    nyc: {
      id: 'nyc',
      label: '🇺🇸 紐約地鐵',
      fullName: '紐約地鐵 MTA Vignelli 世界路網圖',
      badgeShape: 'circle',
      lightLegend: false,
      seaBg: '#0b101b',
      landFill: '#171f2e',
      landStroke: '#2d3b54',
      halo: '#171f2e',
      textColor: '#f8fafc',
      subTextColor: '#94a3b8',
      lineWidth: 7.2,
      note: '參考 Massimo Vignelli 經典 MTA 現代主義設計：深色高對比底圖、粗圓點快慢車分級（白芯快車／實心慢車）、高飽和圓形字母徽章與純英文 Helvetica 標註。',
      palette: ['#0039A6', '#EE352E', '#00933C', '#FF6319', '#FCCC0A', '#B933AD', '#6CBE45', '#996633']
    }
  };

  /* ------------------------------------------------------------------------
     2B. COMPLETE VERIFIED 296-CITY MULTILINGUAL STATION DICTIONARY
         Format: zhKey -> [en, fr, ja, kana, romaji]
     ------------------------------------------------------------------------ */
  const CITY_I18N = {"香港":["Hong Kong","Hong Kong","香港","ホンコン","Honkon"],"香港西九龍":["Hong Kong West Kowloon","Hong Kong West Kowloon","香港西九龍","ホンコンにしきゅうりゅう","Honkon Nishi-Kyūryū"],"深圳":["Shenzhen","Shenzhen","深圳","シンセン","Shinsen"],"深圳北":["Shenzhen North","Shenzhen-Nord","深圳北","シンセンきた","Shinsen-Kita"],"廣州":["Guangzhou","Canton","広州","コウシュウ","Kōshū"],"廣州南":["Guangzhou South","Canton-Sud","広州南","コウシュウみなみ","Kōshū-Minami"],"東莞虎門":["Dongguan Humen","Dongguan Humen","東莞虎門","トウカンこもん","Tōkan-Komon"],"佛山西":["Foshan West","Foshan-Ouest","仏山西","ブッサンにし","Bussan-Nishi"],"惠州南":["Huizhou South","Huizhou-Sud","恵州南","ケイシュウみなみ","Keishū-Minami"],"澳門":["Macau","Macao","マカオ","マカオ","Makao"],"珠海":["Zhuhai","Zhuhai","珠海","シュカイ","Shukai"],"潮汕":["Chaoshan","Chaoshan","潮汕","チョウサン","Chōsan"],"汕頭":["Shantou","Shantou","汕頭","スワトウ","Suwatō"],"韶關":["Shaoguan","Shaoguan","韶関","ショウカン","Shōkan"],"北京":["Beijing","Pékin","北京","ペキン","Pekin"],"上海":["Shanghai","Shanghai","上海","シャンハイ","Shanhai"],"天津":["Tianjin","Tianjin","天津","テンシン","Tenshin"],"重慶北":["Chongqing North","Chongqing-Nord","重慶北","ジュウケイきた","Jūkei-Kita"],"重慶西":["Chongqing West","Chongqing-Ouest","重慶西","ジュウケイにし","Jūkei-Nishi"],"成都東":["Chengdu East","Chengdu-Est","成都東","セイトひがし","Seito-Higashi"],"武漢":["Wuhan","Wuhan","武漢","ブカン","Bukan"],"西安北":["Xi'an North","Xi'an-Nord","西安北","セイアンきた","Seian-Kita"],"南京南":["Nanjing South","Nankin-Sud","南京南","ナンキンみなみ","Nankin-Minami"],"蘇州北":["Suzhou North","Suzhou-Nord","蘇州北","ソシュウきた","Soshū-Kita"],"杭州東":["Hangzhou East","Hangzhou-Est","杭州東","コウシュウひがし","Kōshū-Higashi"],"寧波":["Ningbo","Ningbo","寧波","ニンポー","Ninpō"],"合肥南":["Hefei South","Hefei-Sud","合肥南","ゴウヒみなみ","Gōhi-Minami"],"長沙南":["Changsha South","Changsha-Sud","長沙南","チョウサみなみ","Chōsa-Minami"],"鄭州東":["Zhengzhou East","Zhengzhou-Est","鄭州東","テイシュウひがし","Teishū-Higashi"],"濟南西":["Jinan West","Jinan-Ouest","済南西","サイナンにし","Sainan-Nishi"],"青島":["Qingdao","Qingdao","青島","チンタオ","Chintao"],"青島北":["Qingdao North","Qingdao-Nord","青島北","チンタオきた","Chintao-Kita"],"大連北":["Dalian North","Dalian-Nord","大連北","ダイレンきた","Dairen-Kita"],"瀋陽北":["Shenyang North","Shenyang-Nord","瀋陽北","シンヨウきた","Shin'yō-Kita"],"長春":["Changchun","Changchun","長春","チョウシュン","Chōshun"],"哈爾濱":["Harbin","Harbin","ハルビン","ハルビン","Harubin"],"福州":["Fuzhou","Fuzhou","福州","フクシュウ","Fukushū"],"廈門北":["Xiamen North","Xiamen-Nord","廈門北","アモイきた","Amoi-Kita"],"南昌西":["Nanchang West","Nanchang-Ouest","南昌西","ナンショウにし","Nanshō-Nishi"],"南寧東":["Nanning East","Nanning-Est","南寧東","ナンネイひがし","Nannei-Higashi"],"桂林":["Guilin","Guilin","桂林","ケイリン","Keirin"],"桂林北":["Guilin North","Guilin-Nord","桂林北","ケイリンきた","Keirin-Kita"],"貴陽北":["Guiyang North","Guiyang-Nord","貴陽北","キヨウきた","Kiyō-Kita"],"昆明南":["Kunming South","Kunming-Sud","昆明南","コンメイみなみ","Konmei-Minami"],"麗江":["Lijiang","Lijiang","麗江","レイコウ","Reikō"],"蘭州西":["Lanzhou West","Lanzhou-Ouest","蘭州西","ランシュウにし","Ranshū-Nishi"],"烏魯木齊":["Ürümqi","Ouroumtsi","ウルムチ","ウルムチ","Urumuchi"],"喀什":["Kashgar","Kachgar","カシュガル","カシュガル","Kashugaru"],"拉薩":["Lhasa","Lhassa","ラサ","ラサ","Rasa"],"台北":["Taipei","Taipei","台北","タイペイ","Taipei"],"基隆":["Keelung","Keelung","基隆","キールン","Kīrun"],"新竹":["Hsinchu","Hsinchu","新竹","シンチク","Shinchiku"],"台中":["Taichung","Taichung","台中","タイチュウ","Taichū"],"嘉義":["Chiayi","Chiayi","嘉義","カギ","Kagi"],"台南":["Tainan","Tainan","台南","タイナン","Tainan"],"高雄左營":["Kaohsiung Zuoying","Kaohsiung Zuoying","高雄左営","タカオさえい","Takao-Saei"],"花蓮太魯閣":["Hualien Taroko","Hualien Taroko","花蓮タロコ","カレンタロコ","Karen-Taroko"],"台東":["Taitung","Taitung","台東","タイトウ","Taitō"],"烏蘭巴托":["Ulaanbaatar","Oulan-Bator","ウランバートル","ウランバートル","Uranbātoru"],"首爾":["Seoul","Séoul","ソウル","ソウル","Sōru"],"釜山":["Busan","Pusan","釜山","プサン","Pusan"],"慶州":["Gyeongju","Gyeongju","慶州","キョンジュ","Kyonju"],"東京":["Tokyo","Tokyo","東京","とうきょう","Tōkyō"],"橫濱":["Yokohama","Yokohama","横浜","よこはま","Yokohama"],"新橫濱":["Shin-Yokohama","Shin-Yokohama","新横浜","しんよこはま","Shin-Yokohama"],"靜岡":["Shizuoka","Shizuoka","静岡","しずおか","Shizuoka"],"濱松":["Hamamatsu","Hamamatsu","浜松","はままつ","Hamamatsu"],"名古屋":["Nagoya","Nagoya","名古屋","なごや","Nagoya"],"京都":["Kyoto","Kyoto","京都","きょうと","Kyōto"],"大阪":["Osaka","Osaka","大阪","おおさか","Ōsaka"],"新大阪":["Shin-Osaka","Shin-Osaka","新大阪","しんおおさか","Shin-Ōsaka"],"神戶":["Kobe","Kobe","神戸","こうべ","Kōbe"],"神戶明石":["Kobe Akashi","Kobe Akashi","神戸明石","こうべあかし","Kōbe-Akashi"],"岡山":["Okayama","Okayama","岡山","おかやま","Okayama"],"高松":["Takamatsu","Takamatsu","高松","たかまつ","Takamatsu"],"廣島":["Hiroshima","Hiroshima","広島","ひろしま","Hiroshima"],"博多":["Hakata","Hakata","博多","はかた","Hakata"],"福岡博多":["Fukuoka Hakata","Fukuoka Hakata","福岡博多","ふくおかはかた","Fukuoka-Hakata"],"熊本":["Kumamoto","Kumamoto","熊本","くまもと","Kumamoto"],"長崎":["Nagasaki","Nagasaki","長崎","ながさき","Nagasaki"],"鹿兒島中央":["Kagoshima-Chuo","Kagoshima-Chūō","鹿児島中央","かごしまちゅうおう","Kagoshima-Chūō"],"那霸":["Naha","Naha","那覇","なは","Naha"],"仙台":["Sendai","Sendai","仙台","せんだい","Sendai"],"青森":["Aomori","Aomori","青森","あおもり","Aomori"],"函館":["Hakodate","Hakodate","函館","はこだて","Hakodate"],"札幌":["Sapporo","Sapporo","札幌","さっぽろ","Sapporo"],"新潟":["Niigata","Niigata","新潟","にいがた","Niigata"],"長野":["Nagano","Nagano","長野","ながの","Nagano"],"輕井澤":["Karuizawa","Karuizawa","軽井沢","かるいざわ","Karuizawa"],"金澤":["Kanazawa","Kanazawa","金沢","かなざわ","Kanazawa"],"甲府":["Kofu","Kōfu","甲府","こうふ","Kōfu"],"日光":["Nikko","Nikkō","日光","にっこう","Nikkō"],"新加坡":["Singapore","Singapour","シンガポール","シンガポール","Shingapōru"],"吉隆坡":["Kuala Lumpur","Kuala Lumpur","クアラルンプール","クアラルンプール","Kuararunpūru"],"檳城北海":["Penang Butterworth","Penang Butterworth","ペナン・バタワース","ペナン","Penan"],"曼谷":["Bangkok","Bangkok","バンコク","バンコク","Bankoku"],"清邁":["Chiang Mai","Chiang Mai","チェンマイ","チェンマイ","Chenmai"],"河內":["Hanoi","Hanoï","ハノイ","ハノイ","Hanoi"],"峴港":["Da Nang","Đà Nẵng","ダナン","ダナン","Danan"],"胡志明市":["Ho Chi Minh City","Hô Chi Minh-Ville","ホーチミン","ホーチミン","Hōchimin"],"吳哥暹粒":["Siem Reap Angkor","Siem Reap Angkor","シェムリアップ","シェムリアップ","Shemuriappu"],"金邊":["Phnom Penh","Phnom Penh","プノンペン","プノンペン","Punonpen"],"萬象":["Vientiane","Vientiane","ビエンチャン","ビエンチャン","Bienchan"],"仰光":["Yangon","Rangoun","ヤンゴン","ヤンゴン","Yangon"],"雅加達":["Jakarta","Djakarta","ジャカルタ","ジャカルタ","Jakaruta"],"峇里島":["Bali","Bali","バリ島","バリとう","Bari-tō"],"馬尼拉":["Manila","Manille","マニラ","マニラ","Manira"],"宿霧":["Cebu","Cebu","セブ","セブ","Sebu"],"新德里":["New Delhi","New Delhi","ニューデリー","ニューデリー","Nyūderī"],"孟買":["Mumbai","Bombay","ムンバイ","ムンバイ","Munbai"],"加爾各答":["Kolkata","Calcutta","コルカタ","コルカタ","Korukata"],"班加羅爾":["Bengaluru","Bangalore","ベンガルール","ベンガルール","Bengarūru"],"清奈":["Chennai","Chennai","チェンナイ","チェンナイ","Chennai"],"齋浦爾":["Jaipur","Jaipur","ジャイプール","ジャイプール","Jaipūru"],"阿格拉泰姬陵":["Agra Taj Mahal","Agra Taj Mahal","アグラ","アグラ","Agura"],"瓦拉納西":["Varanasi","Bénarès","バラナシ","バラナシ","Baranashi"],"果阿":["Goa","Goa","ゴア","ゴア","Goa"],"科欽":["Kochi","Cochin","コーチ","コーチ","Kōchi"],"拉合爾":["Lahore","Lahore","ラホール","ラホール","Rahōru"],"達卡":["Dhaka","Dacca","ダッカ","ダッカ","Dakka"],"加德滿都":["Kathmandu","Katmandou","カトマンズ","カトマンズ","Katomanzu"],"科倫坡":["Colombo","Colombo","コロンボ","コロンボ","Koronbo"],"倫敦":["London","Londres","ロンドン","ロンドン","Rondon"],"曼徹斯特":["Manchester","Manchester","マンチェスター","マンチェスター","Manchesutā"],"愛丁堡":["Edinburgh","Édimbourg","エディンバラ","エディンバラ","Edinbara"],"都柏林":["Dublin","Dublin","ダブリン","ダブリン","Daburin"],"巴黎":["Paris","Paris","パリ","パリ","Pari"],"里昂":["Lyon","Lyon","リヨン","リヨン","Riyon"],"馬賽":["Marseille","Marseille","マルセイユ","マルセイユ","Maruseiyu"],"尼斯蔚藍海岸":["Nice Côte d'Azur","Nice Côte d'Azur","ニース","ニース","Nīsu"],"布魯塞爾":["Brussels","Bruxelles","ブリュッセル","ブリュッセル","Buryusseru"],"盧森堡":["Luxembourg","Luxembourg","ルクセンブルク","ルクセンブルク","Rukusenburuku"],"阿姆斯特丹":["Amsterdam","Amsterdam","アムステルダム","アムステルダム","Amusuterudamu"],"柏林":["Berlin","Berlin","ベルリン","ベルリン","Berurin"],"法蘭克福":["Frankfurt","Francfort","フランクフルト","フランクフルト","Furankufuruto"],"慕尼黑":["Munich","Munich","ミュンヘン","ミュンヘン","Myunhen"],"漢堡":["Hamburg","Hambourg","ハンブルク","ハンブルク","Hanburuku"],"科隆":["Cologne","Cologne","ケルン","ケルン","Kerun"],"蘇黎世":["Zurich","Zurich","チューリッヒ","チューリッヒ","Chūrihhi"],"日內瓦":["Geneva","Genève","ジュネーブ","ジュネーブ","Junēbu"],"因特拉肯":["Interlaken","Interlaken","インターラーケン","インターラーケン","Intārāken"],"維也納":["Vienna","Vienne","ウィーン","ウィーン","Wīn"],"薩爾茨堡":["Salzburg","Salzbourg","ザルツブルク","ザルツブルク","Zarutsuburuku"],"米蘭":["Milan","Milan","ミラノ","ミラノ","Mirano"],"羅馬":["Rome","Rome","ローマ","ローマ","Rōma"],"威尼斯":["Venice","Venise","ヴェネツィア","ヴェネツィア","Venetsia"],"佛羅倫斯":["Florence","Florence","フィレンツェ","フィレンツェ","Firentse"],"博洛尼亞":["Bologna","Bologne","ボローニャ","ボローニャ","Borōnya"],"拿坡里":["Naples","Naples","ナポリ","ナポリ","Napori"],"馬德里":["Madrid","Madrid","マドリード","マドリード","Madorīdo"],"巴塞隆拿":["Barcelona","Barcelone","バルセロナ","バルセロナ","Baruserona"],"塞維利亞":["Seville","Séville","セビリア","セビリア","Sebiria"],"里斯本":["Lisbon","Lisbonne","リスボン","リスボン","Risubon"],"波爾圖":["Porto","Porto","ポルト","ポルト","Poruto"],"布拉格":["Prague","Prague","プラハ","プラハ","Puraha"],"布達佩斯":["Budapest","Budapest","ブダペスト","ブダペスト","Budapesuto"],"布拉迪斯拉發":["Bratislava","Bratislava","ブラチスラヴァ","ブラチスラヴァ","Burachisurava"],"華沙":["Warsaw","Varsovie","ワルシャワ","ワルシャワ","Warushawa"],"克拉科夫":["Krakow","Cracovie","クラクフ","クラクフ","Kurakufu"],"格但斯克":["Gdansk","Gdańsk","グダニスク","グダニスク","Gudanīsuku"],"哥本哈根":["Copenhagen","Copenhague","コペンハーゲン","コペンハーゲン","Kopenhāgen"],"斯德哥爾摩":["Stockholm","Stockholm","ストックホルム","ストックホルム","Sutokkuhorumu"],"奧斯陸":["Oslo","Oslo","オスロ","オスロ","Osuro"],"赫爾辛基":["Helsinki","Helsinki","ヘルシンキ","ヘルシンキ","Herushinki"],"雷克雅未克":["Reykjavik","Reykjavik","レイキャビク","レイキャビク","Reikyabiku"],"塔林":["Tallinn","Tallinn","タリン","タリン","Tarin"],"里加":["Riga","Riga","リガ","リガ","Riga"],"維爾紐斯":["Vilnius","Vilnius","ヴィリニュス","ヴィリニュス","Virinyusu"],"盧布爾雅那":["Ljubljana","Ljubljana","リュブリャナ","リュブリャナ","Ryuburyana"],"薩格勒布":["Zagreb","Zagreb","ザグレブ","ザグレブ","Zagurebu"],"杜布羅夫尼克":["Dubrovnik","Dubrovnik","ドゥブロヴニク","ドゥブロヴニク","Duburobuniku"],"貝爾格萊德":["Belgrade","Belgrade","ベオグラード","ベオグラード","Beogurādo"],"布加勒斯特":["Bucharest","Bucarest","ブカレスト","ブカレスト","Bukaresuto"],"索菲亞":["Sofia","Sofia","ソフィア","ソフィア","Sofia"],"雅典":["Athens","Athènes","アテネ","アテネ","Atene"],"聖托里尼":["Santorini","Santorin","サントリーニ","サントリーニ","Santorīni"],"莫斯科":["Moscow","Moscou","モスクワ","モスクワ","Mosukuwa"],"聖彼得堡":["Saint Petersburg","Saint-Pétersbourg","サンクトペテルブルク","サンクトペテルブルク","Sankuto-Peteruburuku"],"伊斯坦堡":["Istanbul","Istanbul","イスタンブール","イスタンブール","Isutanbūru"],"安卡拉":["Ankara","Ankara","アンカラ","アンカラ","Ankara"],"伊茲密爾":["Izmir","Izmir","イズミル","イズミル","Izumiru"],"第比利斯":["Tbilisi","Tbilissi","トビリシ","トビリシ","Tobirishi"],"巴庫":["Baku","Bakou","バクー","バクー","Bakū"],"德黑蘭":["Tehran","Téhéran","テヘラン","テヘラン","Teheran"],"伊斯法罕":["Isfahan","Ispahan","イスファハン","イスファハン","Isufahan"],"巴格達":["Baghdad","Bagdad","バグダッド","バグダッド","Bagudaddo"],"安曼":["Amman","Amman","アンマン","アンマン","Anman"],"佩特拉":["Petra","Pétra","ペトラ","ペトラ","Petora"],"耶路撒冷":["Jerusalem","Jérusalem","エルサレム","エルサレム","Erusaremu"],"利雅德":["Riyadh","Riyad","リヤド","リヤド","Riyado"],"吉達":["Jeddah","Djeddah","ジェッダ","ジェッダ","Jedda"],"杜拜":["Dubai","Dubaï","ドバイ","ドバイ","Dobai"],"阿布扎比":["Abu Dhabi","Abou Dabi","アブダビ","アブダビ","Abudabi"],"多哈":["Doha","Doha","ドーハ","ドーハ","Dōha"],"馬斯喀特":["Muscat","Mascate","マスカット","マスカット","Masukatto"],"塔什干":["Tashkent","Tachkent","タシュケント","タシュケント","Tashukento"],"撒馬爾罕":["Samarkand","Samarcande","サマルカンド","サマルカンド","Samarukando"],"布哈拉":["Bukhara","Boukhara","ブハラ","ブハラ","Buhara"],"希瓦":["Khiva","Khiva","ヒヴァ","ヒヴァ","Hiva"],"阿拉木圖":["Almaty","Almaty","アルマトイ","アルマトイ","Arumatoi"],"開羅":["Cairo","Le Caire","カイロ","カイロ","Kairo"],"亞歷山大":["Alexandria","Alexandrie","アレクサンドリア","アレクサンドリア","Arekusandoria"],"盧克索":["Luxor","Louxor","ルクソール","ルクソール","Rukusōru"],"卡薩布蘭卡":["Casablanca","Casablanca","カサブランカ","カサブランカ","Kasaburanka"],"拉巴特":["Rabat","Rabat","ラバト","ラバト","Rabato"],"馬拉喀什":["Marrakesh","Marrakech","マラケシュ","マラケシュ","Marakeshu"],"阿爾及爾":["Algiers","Alger","アルジェ","アルジェ","Aruje"],"突尼斯":["Tunis","Tunis","チュニス","チュニス","Chunisu"],"達喀爾":["Dakar","Dakar","ダカール","ダカール","Dakāru"],"廷巴克圖":["Timbuktu","Tombouctou","トンブクトゥ","トンブクトゥ","Tonbukutu"],"阿比讓":["Abidjan","Abidjan","アビジャン","アビジャン","Abijan"],"阿克拉":["Accra","Accra","アクラ","アクラ","Akura"],"拉各斯":["Lagos","Lagos","ラゴス","ラゴス","Ragosu"],"阿布賈":["Abuja","Abuja","アブジャ","アブジャ","Abuja"],"雅溫得":["Yaounde","Yaoundé","ヤウンデ","ヤウンデ","Yaunde"],"金沙薩":["Kinshasa","Kinshasa","キンシャサ","キンシャサ","Kinshasa"],"羅安達":["Luanda","Luanda","ルアンダ","ルアンダ","Ruanda"],"喀土穆":["Khartoum","Khartoum","ハルツーム","ハルツーム","Harutsūmu"],"阿迪斯阿貝巴":["Addis Ababa","Addis-Abeba","アディスアベバ","アディスアベバ","Adisuabeba"],"奈洛比":["Nairobi","Nairobi","ナイロビ","ナイロビ","Nairobi"],"蒙巴薩":["Mombasa","Mombasa","モンバサ","モンバサ","Monbasa"],"坎帕拉":["Kampala","Kampala","カンパラ","カンパラ","Kanpara"],"基加利":["Kigali","Kigali","キガリ","キガリ","Kigari"],"達累斯薩拉姆":["Dar es Salaam","Dar es Salam","ダルエスサラーム","ダルエスサラーム","Daruesusarāmu"],"桑給巴爾":["Zanzibar","Zanzibar","ザンジバル","ザンジバル","Zanjibaru"],"盧薩卡":["Lusaka","Lusaka","ルサカ","ルサカ","Rusaka"],"哈拉雷":["Harare","Harare","ハラレ","ハラレ","Harare"],"維多利亞瀑布":["Victoria Falls","Chutes Victoria","ビクトリアフォールズ","ビクトリアフォールズ","Bikutoria-Fōruzu"],"嘉柏隆里":["Gaborone","Gaborone","ハボローネ","ハボローネ","Haborōne"],"溫得和克":["Windhoek","Windhoek","ウィントフック","ウィントフック","Wintofukku"],"馬普托":["Maputo","Maputo","マプト","マプト","Maputo"],"約翰尼斯堡":["Johannesburg","Johannesbourg","ヨハネスブルグ","ヨハネスブルグ","Yohanesuburugu"],"德班":["Durban","Durban","ダーバン","ダーバン","Dāban"],"開普敦":["Cape Town","Le Cap","ケープタウン","ケープタウン","Kēputaun"],"塔那那利佛":["Antananarivo","Antananarivo","アンタナナリボ","アンタナナリボ","Antananaribo"],"紐約":["New York","New York","ニューヨーク","ニューヨーク","Nyūyōku"],"紐約中央":["New York Grand Central","New York Grand Central","ニューヨーク中央","ニューヨークちゅうおう","Nyūyōku-Chūō"],"紐約大中央":["New York Grand Central","New York Grand Central","ニューヨーク・グランドセントラル","ニューヨーク","Nyūyōku"],"波士頓":["Boston","Boston","ボストン","ボストン","Bosuton"],"波士頓南站":["Boston South","Boston South","ボストン南","ボストンみなみ","Bosuton-Minami"],"費城30街站":["Philadelphia 30th St","Philadelphie 30th St","フィラデルフィア","フィラデルフィア","Firaderufia"],"華盛頓":["Washington","Washington","ワシントン","ワシントン","Washinton"],"亞特蘭大":["Atlanta","Atlanta","アトランタ","アトランタ","Atoranta"],"邁阿密":["Miami","Miami","マイアミ","マイアミ","Maiami"],"新奧爾良":["New Orleans","La Nouvelle-Orléans","ニューオーリンズ","ニューオーリンズ","Nyūōrinzu"],"芝加哥":["Chicago","Chicago","シカゴ","シカゴ","Shikago"],"達拉斯":["Dallas","Dallas","ダラス","ダラス","Darasu"],"休士頓":["Houston","Houston","ヒューストン","ヒューストン","Hyūsuton"],"丹佛聯合站":["Denver Union","Denver Union","デンバー","デンバー","Denbā"],"拉斯維加斯":["Las Vegas","Las Vegas","ラスベガス","ラスベガス","Rasubegasu"],"洛杉磯":["Los Angeles","Los Angeles","ロサンゼルス","ロサンゼルス","Rosanzerusu"],"三藩市":["San Francisco","San Francisco","サンフランシスコ","サンフランシスコ","Sanfuranshisuko"],"西雅圖":["Seattle","Seattle","シアトル","シアトル","Shiatoru"],"檀香山":["Honolulu","Honolulu","ホノルル","ホノルル","Honoruru"],"多倫多":["Toronto","Toronto","トロント","トロント","Toronto"],"渥太華":["Ottawa","Ottawa","オタワ","オタワ","Otawa"],"滿地可":["Montreal","Montréal","モントリオール","モントリオール","Montoriōru"],"蒙特利爾":["Montreal","Montréal","モントリオール","モントリオール","Montoriōru"],"魁北克古城":["Quebec City","Québec","ケベック・シティ","ケベック","Kebekku"],"溫哥華":["Vancouver","Vancouver","バンクーバー","バンクーバー","Bankūbā"],"卡加利":["Calgary","Calgary","カルガリー","カルガリー","Karugarī"],"班夫雪山":["Banff","Banff","バンフ","バンフ","Banfu"],"墨西哥城":["Mexico City","Mexico","メキシコシティ","メキシコシティ","Mekishiko-Shiti"],"坎昆瑪雅":["Cancun","Cancún","カンクン","カンクン","Kankun"],"夏灣拿":["Havana","La Havane","ハバナ","ハバナ","Habana"],"危地馬拉城":["Guatemala City","Guatemala","グアテマラシティ","グアテマラシティ","Guatemara-Shiti"],"聖荷西":["San Jose","San José","サンホセ","サンホセ","Sanhose"],"巴拿馬城":["Panama City","Panama","パナマシティ","パナマシティ","Panama-Shiti"],"波哥大":["Bogota","Bogota","ボゴタ","ボゴタ","Bogota"],"麥德林":["Medellin","Medellín","メデジン","メデジン","Medejin"],"加拉加斯":["Caracas","Caracas","カラカス","カラカス","Karakasu"],"基多":["Quito","Quito","キト","キト","Kito"],"利馬":["Lima","Lima","リマ","リマ","Rima"],"馬丘比丘":["Machu Picchu","Machu Picchu","マチュピチュ","マチュピチュ","Machupichu"],"庫斯科馬丘比丘":["Cusco Machu Picchu","Cuzco Machu Picchu","クスコ・マチュピチュ","クスコ","Kusuko"],"拉巴斯":["La Paz","La Paz","ラパス","ラパス","Rapasu"],"聖地牙哥":["Santiago","Santiago","サンティアゴ","サンティアゴ","Santiagu"],"布宜諾斯艾利斯":["Buenos Aires","Buenos Aires","ブエノスアイレス","ブエノスアイレス","Buenosu-Airesu"],"蒙得維的亞":["Montevideo","Montevideo","モンテビデオ","モンテビデオ","Montebideo"],"亞松森":["Asuncion","Asunción","アスンシオン","アスンシオン","Asunshion"],"聖保羅":["Sao Paulo","São Paulo","サンパウロ","サンパウロ","Sanpauro"],"里約熱內盧":["Rio de Janeiro","Rio de Janeiro","リオデジャネイロ","リオデジャネイロ","Riodejaneiro"],"巴西利亞":["Brasilia","Brasilia","ブラジリア","ブラジリア","Burajiria"],"雪梨":["Sydney","Sydney","シドニー","シドニー","Shidonī"],"雪梨白帆港":["Sydney Harbour","Sydney Harbour","シドニー","シドニー","Shidonī"],"墨爾本":["Melbourne","Melbourne","メルボルン","メルボルン","Meruborun"],"布里斯本":["Brisbane","Brisbane","ブリスベン","ブリスベン","Burisuben"],"坎培拉":["Canberra","Canberra","キャンベラ","キャンベラ","Kyanbera"],"柏斯":["Perth","Perth","パース","パース","Pāsu"],"阿德萊德":["Adelaide","Adélaïde","アデレード","アデレード","Aderēdo"],"奧克蘭":["Auckland","Auckland","オークランド","オークランド","Ōkurando"],"威靈頓":["Wellington","Wellington","ウェリントン","ウェリントン","Werinton"],"基督城":["Christchurch","Christchurch","クライストチャーチ","クライストチャーチ","Kuraisutochāchi"],"皇后鎮":["Queenstown","Queenstown","クイーンズタウン","クイーンズタウン","Kuīnzutaun"],"蘇瓦":["Suva","Suva","スバ","スバ","Suba"],"奇琴伊察":["Chichen Itza","Chichén Itzá","チチェン・イッツァ","チチェン・イッツァ","Chichen-Ittsa"]};

  const CITY_EN_LOOKUP = new Map();
  Object.keys(CITY_I18N).forEach(zhKey => {
    const rec = CITY_I18N[zhKey];
    const obj = { zh: zhKey, en: rec[0], fr: rec[1], ja: rec[2], kana: rec[3], romaji: rec[4] };
    CITY_EN_LOOKUP.set(rec[0].toLowerCase(), obj);
    CITY_EN_LOOKUP.set(rec[1].toLowerCase(), obj);
    CITY_EN_LOOKUP.set(rec[2].toLowerCase(), obj);
  });

  function isEnglishUI() {
    try {
      // 1. Explicit URL query/path always wins
      if (/[?&]lang=zh\b/i.test(location.search)) return false;
      if (/[?&]lang=en\b/i.test(location.search) || /\/en(\.html|\/)?$/i.test(location.pathname)) return true;
      // 2. Authoritative <html lang="..."> attribute (NEVER fall through to stale cross-site localStorage!)
      const docLang = (document.documentElement.lang || '').trim().toLowerCase();
      if (docLang.startsWith('en')) return true;
      if (docLang.startsWith('zh')) return false;
      // 3. Fallback only if <html lang> is missing
      if (document.title && /[A-Za-z]{4,}/.test(document.title) && !/[\u4e00-\u9fff]/.test(document.title)) return true;
      const stored = (localStorage.getItem('rail_lang') || '').toLowerCase();
      if (stored.startsWith('en')) return true;
    } catch (e) {}
    return false;
  }

  const UI_TEXT = {
    zh: {
      hdrMetro: '🗺️ 地鐵路線圖與站牌',
      hdrMetroTitle: '開啟世界底圖地鐵路線圖與五大風格車站名牌工坊',
      moreBtn: '🧰 更多系統 ▾',
      moreTitle: '展開次要功能視窗',
      miniAll: '全圖',
      miniMap: '🗺️ 路線圖',
      studioTitle: '🗺️ 世界底圖地鐵路線圖與站牌工坊',
      studioSub: '真實大陸底圖・點路線聚焦・點擊任一車站滑出零變形名牌',
      switchDemo: '切換：世界示範幹線',
      switchLive: '切換：我的營運路網',
      statusLive: (l, s, sz) => `V36.1 · 我的營運路網 · ${l} 條通車路線 · ${s} 座車站 · ${sz}`,
      statusDemo: (l, s, sz) => `V36.1 · 世界示範幹線 · ${l} 條路線 · ${s} 座車站 · ${sz}`,
      legendTitle: (n) => `🚆 路線圖例（${n} 條路線）`,
      legendClear: '顯示全部',
      legendEmpty: '目前沒有列車通行的營運路線。',
      stopsTrains: (st, tr) => `${st} 站${tr ? ` · ${tr} 列行駛` : ''}`,
      emptyTitle: '暫無開通營運的鐵路路線',
      emptyBtn: '預覽世界示範幹線',
      emptyDesc: (tracks, idle) => {
        const parts = [];
        if (tracks > 0) parts.push(`偵測到已鋪設 ${tracks} 段路軌`);
        if (idle > 0) parts.push(`${idle} 條路線暫無列車通行`);
        const prefix = parts.length ? parts.join('、') + '。' : '';
        return prefix + '為貼近真實營運狀態，只有已開通並有列車實際行駛的路線（連同其真實名稱）才會顯示於路線圖上。';
      },
      fitBtn: '全圖',
      oneToOneBtn: '1:1',
      sizeLbl: '🗺️ 地圖大小',
      sizes: { '1x': '1× 標準', '2x': '2× 寬幅', '3x': '3× 巨幅', '4x': '4× 超大' },
      drawerTitle: (n, st) => `🎨 ${n} 站名牌設計圖（${st}）`,
      metaStation: '車站名稱',
      metaLines: (n) => `途經路線 (${n})`,
      metaHub: '樞紐車站',
      colorLabel: '🎨 站點代表色',
      downloadBtn: '📸 下載高解析度 PNG',
      nextBtn: '下一站 ▸',
      styleLabels: {
        mtr: '🇭🇰 香港 MTR',
        tokyo: '🇯🇵 東京 JR／地鐵',
        paris: '🇫🇷 巴黎地鐵／RER',
        london: '🇬🇧 倫敦地鐵',
        nyc: '🇺🇸 紐約地鐵'
      },
      styleFullNames: {
        mtr: '香港港鐵 MTR 世界路網圖',
        tokyo: '東京 JR 東日本／東京メトロ路網圖',
        paris: '巴黎 RATP 地鐵與 RER 世界路網圖',
        london: '倫敦地鐵 TfL 世界路網圖',
        nyc: '紐約地鐵 MTA Vignelli 世界路網圖'
      },
      styleNotes: {
        mtr: '參考港鐵路線圖：清爽維港淺藍海域配純白陸地、白底黑邊膠囊轉乘站、宋體中文與無襯線英文，點擊車站可生成馬賽克瓷磚名牌。',
        tokyo: '參考 JR 東日本與東京メトロ：精準雙邊包線、四位數車站編號方框、純白琺瑯站名標配日文站名、假名與羅馬字拼音。',
        paris: '參考巴黎 RATP 奶油白陸地與柔藍水域、圓形地鐵數字徽章與 RER 幹線、斜角白瓷磚牆配深藍琺瑯雙白邊法英站牌。',
        london: '致敬 Harry Beck 倫敦地鐵：象牙白紙面與淡藍海域、普通站短刻度與轉乘白芯黑圈、經典紅圈藍橫條 TfL Roundel 英文站牌。',
        nyc: '參考 Massimo Vignelli 經典 MTA 系統：深色高對比底圖、高飽和圓形徽章，全英文 Helvetica 站名與黑底白橫線站牌。'
      },
      tuckLabels: {
        'v16-hdr-portal-btn': ['🎫 官方訂票與追蹤', '入口'],
        'v22-hdr-cabin-btn': ['🪟 車廂實景影院', '體驗'],
        'v23-hdr-rd-btn': ['🧪 科技研發中心', '研發'],
        'v23-hdr-air-btn': ['✈️ 航空客流對決', '市場'],
        'v24-hdr-mag-btn': ['📰 月刊與總圖鑑', '圖鑑'],
        'v24-hdr-soc-btn': ['📱 旅人社群動態', '社群'],
        'v30-quick-passport': ['🛂 鐵道護照與車票', '收藏'],
        'v25-quick-stamps': ['🎫 車站印章簿', '集章'],
        'v25-quick-quests': ['🎬 博主挑戰任務', '任務'],
        'v25-perf-toggle': ['🚀 極致順滑 V32 切換', '效能']
      }
    },
    en: {
      hdrMetro: '🗺️ Transit Map & Signs',
      hdrMetroTitle: 'Open World Transit Map & 5-Style Station Nameplate Studio',
      moreBtn: '🧰 More Systems ▾',
      moreTitle: 'Expand secondary tools',
      miniAll: 'Fit',
      miniMap: '🗺️ Map',
      studioTitle: '🗺️ World Transit Map & Station Sign Studio',
      studioSub: 'Geographic world base · Click a line to focus · Click any station for its nameplate',
      switchDemo: 'Switch: World Demo',
      switchLive: 'Switch: My Active Network',
      statusLive: (l, s, sz) => `V36.1 · My Active Network · ${l} active lines · ${s} stations · ${sz}`,
      statusDemo: (l, s, sz) => `V36.1 · World Demo Network · ${l} lines · ${s} stations · ${sz}`,
      legendTitle: (n) => `🚆 Route Directory (${n})`,
      legendClear: 'Show All',
      legendEmpty: 'No operating lines with running trains yet.',
      stopsTrains: (st, tr) => `${st} stops${tr ? ` · ${tr} ${tr === 1 ? 'train' : 'trains'}` : ''}`,
      emptyTitle: 'No Active Operating Rail Lines',
      emptyBtn: 'Preview World Demo',
      emptyDesc: (tracks, idle) => {
        const parts = [];
        if (tracks > 0) parts.push(`${tracks} built track segment(s) detected`);
        if (idle > 0) parts.push(`${idle} line(s) currently have no trains running`);
        const prefix = parts.length ? parts.join(', ') + '. ' : '';
        return prefix + 'Only opened lines with at least one active train running are displayed on the transit map under their exact line names.';
      },
      fitBtn: 'Fit',
      oneToOneBtn: '1:1',
      sizeLbl: '🗺️ Map Size',
      sizes: { '1x': '1× Standard', '2x': '2× Wide', '3x': '3× Giant', '4x': '4× Poster' },
      drawerTitle: (n, st) => `🎨 ${n} Station Sign (${st})`,
      metaStation: 'Station Name',
      metaLines: (n) => `Serving Lines (${n})`,
      metaHub: 'Transit Hub',
      colorLabel: '🎨 Station Accent Color',
      downloadBtn: '📸 Download Hi-Res PNG',
      nextBtn: 'Next ▸',
      styleLabels: {
        mtr: '🇭🇰 HK MTR',
        tokyo: '🇯🇵 Tokyo JR',
        paris: '🇫🇷 Paris Métro',
        london: '🇬🇧 London Tube',
        nyc: '🇺🇸 NYC Subway'
      },
      styleFullNames: {
        mtr: 'Hong Kong MTR World Network Map',
        tokyo: 'Tokyo JR East / Tokyo Metro World Map',
        paris: 'Paris RATP Métro & RER World Map',
        london: 'London Underground TfL World Map',
        nyc: 'New York City Subway MTA Vignelli Map'
      },
      styleNotes: {
        mtr: 'Hong Kong MTR system: Victoria Harbour blue sea, white land, pill interchanges, Songti Chinese + clean English, and mosaic tile station signs.',
        tokyo: 'JR East / Tokyo Metro system: double-cased routes, numbered station badges, authentic Japanese Kanji/Katakana, Furigana kana, and Hepburn Romaji.',
        paris: 'Paris RATP Métro / RER system: cream land, circular line bullets, beveled white metro tile wall, and deep-blue enamel French & English plaques.',
        london: 'Harry Beck London Underground system: ivory backdrop, short station ticks, white-core interchange rings, and classic red-and-blue TfL Roundel signs.',
        nyc: 'Massimo Vignelli MTA NYC Subway system: high-contrast dark backdrop, bold circular line bullets, and pure English Helvetica signage.'
      },
      tuckLabels: {
        'v16-hdr-portal-btn': ['🎫 Official Booking & Tracker', 'Portal'],
        'v22-hdr-cabin-btn': ['🪟 Cabin Cinema View', 'View'],
        'v23-hdr-rd-btn': ['🧪 R&D Tech Center', 'R&D'],
        'v23-hdr-air-btn': ['✈️ Air vs. Rail Market', 'Market'],
        'v24-hdr-mag-btn': ['📰 Magazine & Codex', 'Codex'],
        'v24-hdr-soc-btn': ['📱 Traveler Social Feed', 'Social'],
        'v30-quick-passport': ['🛂 Rail Passport & Tickets', 'Pass'],
        'v25-quick-stamps': ['🎫 Station Stamp Book', 'Stamps'],
        'v25-quick-quests': ['🎬 Creator Challenges', 'Quests'],
        'v25-perf-toggle': ['🚀 Smooth Engine V32', 'Perf']
      }
    }
  };

  function T() {
    return isEnglishUI() ? UI_TEXT.en : UI_TEXT.zh;
  }

  function getStationNames(name) {
    const raw = String(name || '香港西九龍').trim();
    const clean = raw.replace(/站$/, '');
    if (CITY_I18N[raw]) {
      const r = CITY_I18N[raw];
      return { zh: raw, en: r[0], fr: r[1], ja: r[2], kana: r[3], romaji: r[4] };
    }
    if (CITY_I18N[clean]) {
      const r = CITY_I18N[clean];
      return { zh: clean, en: r[0], fr: r[1], ja: r[2], kana: r[3], romaji: r[4] };
    }
    const rev = CITY_EN_LOOKUP.get(raw.toLowerCase()) || CITY_EN_LOOKUP.get(clean.toLowerCase());
    if (rev) return rev;
    // Partial prefix match for variant station names (e.g. "北京西" -> "北京", "上海虹橋" -> "上海")
    const keys = Object.keys(CITY_I18N).sort((a, b) => b.length - a.length);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (clean.includes(k)) {
        const r = CITY_I18N[k];
        return { zh: clean, en: r[0], fr: r[1], ja: r[2], kana: r[3], romaji: r[4] };
      }
    }
    return { zh: clean, en: clean, fr: clean, ja: clean, kana: clean, romaji: clean };
  }

  // Style-authentic map label formatter:
  // - MTR: Chinese + English
  // - Tokyo: Japanese + Romaji
  // - Paris: French + English (if different)
  // - London: Pure English
  // - NYC: Strictly English ONLY
  function getMapLabelPair(names, styleId) {
    if (styleId === 'mtr') {
      return { primary: names.zh, secondary: names.en };
    }
    if (styleId === 'tokyo') {
      return { primary: names.ja, secondary: names.romaji };
    }
    if (styleId === 'paris') {
      const sec = names.fr.toLowerCase() !== names.en.toLowerCase() ? names.en : '';
      return { primary: names.fr, secondary: sec };
    }
    if (styleId === 'london') {
      return { primary: names.en, secondary: '' };
    }
    // NYC Subway: strictly English only
    return { primary: names.en, secondary: '' };
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  /* ------------------------------------------------------------------------
     3. TRUE-GEOGRAPHY WORLD SHOWCASE NETWORK (Real lng/lat Coordinates!)
     ------------------------------------------------------------------------ */
  const DEMO_NETWORK = {
    lines: [
      { id: 'L1', code: 'G1', nyc: '1', paris: '1', name: '京廣港高鐵幹線', color: '#C8102E', stops: ['hk', 'sz', 'gz', 'sh', 'bj'] },
      { id: 'L2', code: 'JY', nyc: 'A', paris: '14', name: '東亞新幹線走廊', color: '#0075C2', stops: ['sh', 'sel', 'osa', 'tyo'] },
      { id: 'L3', code: 'ER', nyc: 'N', paris: 'A', name: '歐亞大陸橋幹線', color: '#009E49', stops: ['lon', 'par', 'zur', 'ist', 'bj'] },
      { id: 'L4', code: 'AM', nyc: '4', paris: '4', name: '北大西洋東北走廊', color: '#F7941D', stops: ['was', 'nyc', 'bos', 'lon'] },
      { id: 'L5', code: 'SR', nyc: '7', paris: '7', name: '絲路南亞幹線', color: '#7E3F98', stops: ['ist', 'dxb', 'sin', 'hk'] }
    ],
    stations: [
      { id: 'was', name: '華盛頓', lng: -77.0, lat: 38.9 },
      { id: 'nyc', name: '紐約',   lng: -74.0, lat: 40.7 },
      { id: 'bos', name: '波士頓', lng: -71.0, lat: 42.4 },
      { id: 'lon', name: '倫敦',   lng: -0.1,  lat: 51.5 },
      { id: 'par', name: '巴黎',   lng: 2.3,   lat: 48.9 },
      { id: 'zur', name: '蘇黎世', lng: 8.5,   lat: 47.4 },
      { id: 'ist', name: '伊斯坦堡', lng: 29.0, lat: 41.0 },
      { id: 'dxb', name: '杜拜',   lng: 55.3,  lat: 25.2 },
      { id: 'sin', name: '新加坡', lng: 103.8, lat: 1.3 },
      { id: 'hk',  name: '香港',   lng: 114.2, lat: 22.3 },
      { id: 'sz',  name: '深圳',   lng: 114.1, lat: 22.6 },
      { id: 'gz',  name: '廣州',   lng: 113.3, lat: 23.1 },
      { id: 'sh',  name: '上海',   lng: 121.5, lat: 31.2 },
      { id: 'bj',  name: '北京',   lng: 116.4, lat: 39.9 },
      { id: 'sel', name: '首爾',   lng: 127.0, lat: 37.5 },
      { id: 'osa', name: '大阪',   lng: 135.5, lat: 34.7 },
      { id: 'tyo', name: '東京',   lng: 139.7, lat: 35.7 }
    ]
  };

  function getGameState() {
    try {
      return window.__RAIL_API && window.__RAIL_API.getState ? window.__RAIL_API.getState() : null;
    } catch (e) {
      return null;
    }
  }

  function buildNetworkData(mode) {
    if (mode === 'demo') {
      const demoStocks = ['cr400af', 'n700s', 'ice4', 'tgv_m', 'cr450'];
      return {
        source: 'demo',
        stations: DEMO_NETWORK.stations,
        lines: DEMO_NETWORK.lines.map((l, di) => ({
          ...l,
          trainCount: l.trainCount || 3,
          stockId: l.stockId || demoStocks[di % demoStocks.length],
          serviceType: l.serviceType || 'express',
          color: (window.V39_BROCHURE && window.V39_BROCHURE.getLineColor) ? window.V39_BROCHURE.getLineColor(l.id, l.color) : l.color
        })),
        isEmpty: false
      };
    }

    const st = getGameState();
    if (!st || !Array.isArray(st.cities) || !st.cities.length) {
      return { source: 'live', lines: [], stations: [], isEmpty: true, builtTrackCount: 0, idleLineCount: 0 };
    }

    const cityMap = new Map();
    st.cities.forEach(c => cityMap.set(c.id, c));

    // Strictly count ONLY lines that currently have >= 1 active running train (t.lineId === ln.id)
    const activeTrainCounts = new Map();
    if (Array.isArray(st.trains)) {
      st.trains.forEach(tr => {
        if (!tr || !tr.lineId) return;
        activeTrainCounts.set(tr.lineId, (activeTrainCounts.get(tr.lineId) || 0) + 1);
      });
    }

    const usedIds = new Set();
    const linesOut = [];
    let idleLineCount = 0;
    const defaultColors = ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#E5007E', '#8D5B2B'];
    const nycBullets = ['1', 'A', '4', 'N', 'E', '7', 'F', 'Q', 'B', 'D'];

    if (Array.isArray(st.lines) && st.lines.length) {
      st.lines.forEach((ln, idx) => {
        const stops = (ln.stops || []).filter(id => cityMap.has(id));
        if (stops.length < 2) return;
        const trainCount = activeTrainCounts.get(ln.id) || 0;
        if (trainCount < 1) {
          idleLineCount++;
          return;
        }
        stops.forEach(id => usedIds.add(id));
        const realName = (ln.name && String(ln.name).trim()) ? String(ln.name).trim() : `路線 ${idx + 1}`;
        const baseCol = ln.color || defaultColors[linesOut.length % defaultColors.length];
        const finalCol = (window.V39_BROCHURE && typeof window.V39_BROCHURE.getLineColor === 'function')
          ? window.V39_BROCHURE.getLineColor(ln.id || `L${idx + 1}`, baseCol) : baseCol;
        linesOut.push({
          id: ln.id || `L${idx + 1}`,
          code: (ln.code || realName.slice(0, 2) || `L${idx + 1}`).slice(0, 3).toUpperCase(),
          nyc: nycBullets[linesOut.length % nycBullets.length],
          paris: String(linesOut.length + 1),
          name: realName,
          trainCount,
          stockId: ln.stockId || 'cr400af',
          serviceType: ln.serviceType || 'express',
          color: finalCol,
          stops
        });
      });
    }

    const builtTrackCount = Array.isArray(st.tracks) ? st.tracks.length : 0;

    if (!linesOut.length || usedIds.size < 2) {
      return { source: 'live', lines: [], stations: [], isEmpty: true, builtTrackCount, idleLineCount };
    }

    const stations = Array.from(usedIds).map(id => {
      const c = cityMap.get(id);
      return { id: c.id, name: c.name, lng: c.lng, lat: c.lat };
    });

    return { source: 'live', lines: linesOut, stations, isEmpty: false, builtTrackCount, idleLineCount };
  }

  /* ------------------------------------------------------------------------
     4. SPATIAL HUD DECLUTTER ENGINE (Clean Top Dock + Single Bottom-Left Pill)
     ------------------------------------------------------------------------ */
  const TUCK_IDS = [
    { id: 'v16-hdr-portal-btn', label: '🎫 官方訂票與追蹤', tag: '入口' },
    { id: 'v22-hdr-cabin-btn', label: '🪟 車廂實景影院', tag: '體驗' },
    { id: 'v23-hdr-rd-btn', label: '🧪 科技研發中心', tag: '研發' },
    { id: 'v23-hdr-air-btn', label: '✈️ 航空客流對決', tag: '市場' },
    { id: 'v24-hdr-mag-btn', label: '📰 月刊與總圖鑑', tag: '圖鑑' },
    { id: 'v24-hdr-soc-btn', label: '📱 旅人社群動態', tag: '社群' },
    { id: 'v30-quick-passport', label: '🛂 鐵道護照與車票', tag: '收藏' },
    { id: 'v25-quick-stamps', label: '🎫 車站印章簿', tag: '集章' },
    { id: 'v25-quick-quests', label: '🎬 博主挑戰任務', tag: '任務' },
    { id: 'v25-perf-toggle', label: '🚀 極致順滑 V32 切換', tag: '效能' }
  ];

  function setupCleanSpatialHUD() {
    document.body.classList.add('v34-clean-ui', 'v34-filter-collapsed');

    const dockLeft = document.getElementById('v25-dock-left');
    const dockRight = document.getElementById('v25-dock-right');
    if (dockLeft && !document.getElementById('v34-hdr-metro-btn')) {
      const metroBtn = document.createElement('button');
      metroBtn.id = 'v34-hdr-metro-btn';
      metroBtn.type = 'button';
      metroBtn.textContent = T().hdrMetro;
      metroBtn.title = T().hdrMetroTitle;
      metroBtn.addEventListener('click', () => openTransitStudio());
      dockLeft.prepend(metroBtn);
    }

    if (dockRight && !document.getElementById('v34-more-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'v34-more-wrap';
      wrap.innerHTML = `
        <button id="v34-more-btn" type="button" title="${T().moreTitle}">${T().moreBtn}</button>
        <div id="v34-more-menu" role="menu"></div>
      `;
      dockRight.appendChild(wrap);
      const moreBtn = wrap.querySelector('#v34-more-btn');
      const moreMenu = wrap.querySelector('#v34-more-menu');
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        rebuildMoreMenu(moreMenu);
        moreMenu.classList.toggle('open');
      });
      document.addEventListener('click', () => moreMenu.classList.remove('open'));
    }

    tuckSecondaryDockButtons();

    if (!document.getElementById('v34-mini-dock')) {
      const pill = document.createElement('div');
      pill.id = 'v34-mini-dock';
      pill.innerHTML = `
        <button class="v34-mini-btn" id="v34-m-zin" title="放大地圖">＋</button>
        <button class="v34-mini-btn" id="v34-m-zout" title="縮小地圖">－</button>
        <button class="v34-mini-btn" id="v34-m-all" title="${T().miniAll}">${T().miniAll}</button>
        <span class="v34-mini-sep"></span>
        <button class="v34-mini-btn" id="v34-m-radio" title="開關鐵道音樂電台">🎵</button>
        <button class="v34-mini-btn" id="v34-m-pip" title="開關即時駕駛室 PiP">🪟</button>
        <button class="v34-mini-btn" id="v34-m-filter" title="開關路線篩選列">🔍</button>
        <span class="v34-mini-sep"></span>
        <button class="v34-mini-btn" id="v34-m-metro" title="${T().hdrMetroTitle}">${T().miniMap}</button>
      `;
      document.body.appendChild(pill);

      pill.querySelector('#v34-m-zin').addEventListener('click', () => { const b = document.getElementById('btn-zoom-in'); if (b) b.click(); });
      pill.querySelector('#v34-m-zout').addEventListener('click', () => { const b = document.getElementById('btn-zoom-out'); if (b) b.click(); });
      pill.querySelector('#v34-m-all').addEventListener('click', () => { const b = document.getElementById('btn-view-all'); if (b) b.click(); });
      pill.querySelector('#v34-m-radio').addEventListener('click', (e) => {
        const w = document.getElementById('v19-radio-widget');
        if (!w) return;
        const willOpen = w.classList.contains('minimized');
        w.classList.toggle('minimized', !willOpen);
        e.currentTarget.classList.toggle('active', willOpen);
      });
      pill.querySelector('#v34-m-pip').addEventListener('click', (e) => {
        const p = document.getElementById('v8-cab-pip');
        if (!p) return;
        const willOpen = p.classList.contains('v8-pip-mini');
        p.classList.toggle('v8-pip-mini', !willOpen);
        e.currentTarget.classList.toggle('active', willOpen);
      });
      pill.querySelector('#v34-m-filter').addEventListener('click', (e) => {
        const collapsed = document.body.classList.toggle('v34-filter-collapsed');
        e.currentTarget.classList.toggle('active', !collapsed);
      });
      pill.querySelector('#v34-m-metro').addEventListener('click', () => openTransitStudio());
    }

    const mc = document.getElementById('map-canvas');
    if (mc && !mc._v34PromptWired) {
      mc._v34PromptWired = true;
      mc.addEventListener('pointerdown', () => document.body.classList.add('v34-prompt-hidden'), { once: true, passive: true });
    }
    setTimeout(() => document.body.classList.add('v34-prompt-hidden'), 8000);
    setTimeout(() => {
      const t = document.getElementById('v30-chronicle-toast');
      if (t && t.classList.contains('show')) t.classList.remove('show');
    }, 9000);
  }

  function tuckSecondaryDockButtons() {
    TUCK_IDS.forEach(item => {
      const el = document.getElementById(item.id);
      if (el) el.classList.add('v34-tucked-btn');
    });
  }

  function rebuildMoreMenu(menuEl) {
    menuEl.innerHTML = '';
    TUCK_IDS.forEach(item => {
      const orig = document.getElementById(item.id);
      if (!orig) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v34-menu-item';
      const loc = T().tuckLabels[item.id] || [item.label, item.tag];
      const dynamicLabel = (item.id === 'v25-perf-toggle' && !isEnglishUI()) ? (orig.textContent.trim() || loc[0]) : loc[0];
      btn.innerHTML = `<span>${dynamicLabel}</span><span class="v34-menu-tag">${loc[1]}</span>`;
      btn.addEventListener('click', () => {
        menuEl.classList.remove('open');
        orig.click();
      });
      menuEl.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     5. V35 GEOGRAPHIC SCHEMATIC WORLD MAP (SVG)
        - Real stylized world continents as base layer
        - True geographic placement + gentle local cluster relaxation (>=74px)
        - Direct clean single-line routing (zero weird detours!)
        - Authentic 5-style interchange nodes & 8-way zero-overlap labels
     ------------------------------------------------------------------------ */
  const MAP_SIZES = {
    '1x': { id: '1x', label: '1× 標準', w: 1440, h: 820, scale: 1 },
    '2x': { id: '2x', label: '2× 寬幅', w: 2880, h: 1640, scale: 2 },
    '3x': { id: '3x', label: '3× 巨幅', w: 4320, h: 2460, scale: 3 },
    '4x': { id: '4x', label: '4× 超大', w: 5760, h: 3280, scale: 4 }
  };

  let currentStyle = 'mtr';
  let currentSourceMode = 'auto';
  let currentMapSize = (function () {
    try {
      const saved = localStorage.getItem('v34_transit_map_size');
      if (saved && MAP_SIZES[saved]) return saved;
    } catch (e) {}
    return '2x';
  })();
  let activeNetwork = null;
  let lastLayout = null;
  let selectedStationId = null;
  let highlightedLineId = null;
  let customColorOverride = null;
  let drawerOpen = false;
  let mapZoom = 1.0;
  let mapPanX = 0;
  let mapPanY = 0;

  function boxesOverlap(a, b, pad) {
    const p = pad || 4;
    return !(a.x2 + p < b.x1 || a.x1 - p > b.x2 || a.y2 + p < b.y1 || a.y1 - p > b.y2);
  }

  // Gentle local cluster relaxation so nearby real-world cities (e.g. HK/SZ/GZ, NYC/BOS/WAS)
  // never stack on top of each other while staying anchored in their true geographic region!
  // Order-preserving geographic relaxation: pushes dense hubs apart STRICTLY along
  // their true (lng, lat) compass bearing so HK -> SZ -> GZ NEVER invert N/S/E/W order!
  function relaxCloseStations(nodes, minDist) {
    nodes.forEach(n => { n.origX = n.x; n.origY = n.y; });
    for (let iter = 0; iter < 28; iter++) {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const curDx = b.x - a.x;
          const curDy = b.y - a.y;
          const curDist = Math.hypot(curDx, curDy);
          if (curDist < minDist) {
            // Use TRUE geographic bearing vector (origX, origY) so compass order is NEVER flipped!
            let gdx = b.origX - a.origX;
            let gdy = b.origY - a.origY;
            let gDist = Math.hypot(gdx, gdy);
            if (gDist < 0.01) {
              gdx = (b.lng - a.lng) || 0.5;
              gdy = (a.lat - b.lat) || -0.5;
              gDist = Math.hypot(gdx, gdy) || 1;
            }
            const ux = gdx / gDist, uy = gdy / gDist;
            const push = (minDist - curDist) * 0.48;
            a.x -= ux * push; a.y -= uy * push;
            b.x += ux * push; b.y += uy * push;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
  }

  function renderSchematicSVG(net, styleId) {
    const style = STYLES[styleId] || STYLES.mtr;
    const sizeCfg = MAP_SIZES[currentMapSize] || MAP_SIZES['2x'];
    const W = sizeCfg.w, H = sizeCfg.h;
    const sc = sizeCfg.scale;

    // Auto-frame geographic bounding box around active stations (or clean world view if empty)
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    if (net.stations && net.stations.length) {
      net.stations.forEach(s => {
        if (s.lng < minLng) minLng = s.lng;
        if (s.lng > maxLng) maxLng = s.lng;
        if (s.lat < minLat) minLat = s.lat;
        if (s.lat > maxLat) maxLat = s.lat;
      });
    } else {
      minLng = -114; maxLng = 156;
      minLat = -14;  maxLat = 64;
    }

    // Ensure minimum regional framing so continents are clearly recognizable
    const rawSpanLng = maxLng - minLng;
    const rawSpanLat = maxLat - minLat;
    if (!net.stations || !net.stations.length || rawSpanLng > 120) {
      // Global view: frame North America -> Europe -> East Asia cleanly
      minLng = -114; maxLng = 156;
      minLat = -14;  maxLat = 64;
    } else {
      const padLng = Math.max(8, rawSpanLng * 0.32);
      const padLat = Math.max(5, rawSpanLat * 0.35);
      minLng -= padLng; maxLng += padLng;
      minLat -= padLat; maxLat += padLat;
    }

    // Preserve aspect ratio cleanly inside (W, H) with proportional outer margins
    const mapLeft = Math.round(90 * Math.sqrt(sc));
    const mapRight = W - Math.round(70 * Math.sqrt(sc));
    const mapTop = Math.round(64 * Math.sqrt(sc));
    const mapBottom = H - Math.round(56 * Math.sqrt(sc));
    const drawW = mapRight - mapLeft;
    const drawH = mapBottom - mapTop;
    const midLatRad = ((minLat + maxLat) / 2) * Math.PI / 180;
    const cosLat = Math.max(0.55, Math.cos(midLatRad));
    const spanX = (maxLng - minLng) * cosLat;
    const spanY = (maxLat - minLat);
    const scale = Math.min(drawW / spanX, drawH / spanY);
    const usedW = spanX * scale;
    const usedH = spanY * scale;
    const ox = mapLeft + (drawW - usedW) / 2;
    const oy = mapTop + (drawH - usedH) / 2;

    function proj(lng, lat) {
      return [
        ox + (lng - minLng) * cosLat * scale,
        oy + (maxLat - lat) * scale
      ];
    }

    // Project stations + gently relax dense metro clusters (HK/SZ/GZ, NYC/WAS/BOS, LON/PAR)
    const nodes = net.stations.map(s => {
      const [x, y] = proj(s.lng, s.lat);
      return { ...s, x, y, lines: [] };
    });
    // Constant crisp screen-pixel minimum separation: on 2x/3x/4x canvases, cities naturally
    // sit far apart along true geography so corridors stay straight without forced zigzags!
    relaxCloseStations(nodes, 36);

    // Keep relaxed stations cleanly inside the visible map frame
    const edgePad = 76;
    nodes.forEach(n => {
      n.x = Math.max(edgePad, Math.min(W - edgePad, n.x));
      n.y = Math.max(edgePad, Math.min(H - edgePad, n.y));
    });

    const stMap = new Map(nodes.map(n => [n.id, n]));
    lastLayout = { W, H, sc, nodes, stMap };
    net.lines.forEach(ln => {
      ln.stops.forEach(sid => {
        const s = stMap.get(sid);
        if (s && !s.lines.includes(ln)) s.lines.push(ln);
      });
    });

    // Count shared segments for clean parallel track offsetting
    const segCounts = new Map();
    const segSeen = new Map();
    net.lines.forEach(ln => {
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const u = ln.stops[i], v = ln.stops[i + 1];
        const key = u < v ? `${u}|${v}` : `${v}|${u}`;
        segCounts.set(key, (segCounts.get(key) || 0) + 1);
      }
    });

    let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${style.fullName}">`;

    // 1. Ocean Backdrop
    svg += `<rect x="0" y="0" width="${W}" height="${H}" fill="${style.seaBg}" />`;

    // Subtle schematic latitude/longitude grid (finer 15-deg grid on 2x/3x/4x giant maps)
    const gridStep = sc >= 2 ? 15 : 30;
    for (let lg = -165; lg <= 180; lg += gridStep) {
      const [gx] = proj(lg, 0);
      if (gx > 0 && gx < W) svg += `<line x1="${gx.toFixed(1)}" y1="0" x2="${gx.toFixed(1)}" y2="${H}" stroke="${style.landStroke}" stroke-width="0.9" opacity="0.30" stroke-dasharray="4 6" />`;
    }
    for (let lt = -45; lt <= 75; lt += gridStep) {
      const [, gy] = proj(0, lt);
      if (gy > 0 && gy < H) svg += `<line x1="0" y1="${gy.toFixed(1)}" x2="${W}" y2="${gy.toFixed(1)}" stroke="${style.landStroke}" stroke-width="0.9" opacity="0.30" stroke-dasharray="4 6" />`;
    }

    svg += `<defs><filter id="v35-land-shadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${styleId === 'nyc' ? '#000000' : '#0f172a'}" flood-opacity="${styleId === 'nyc' ? '0.45' : '0.09'}"/></filter></defs>`;
    // 2. Stylized Geographic World Continents Base Layer
    svg += `<g id="v35-world-land" filter="url(#v35-land-shadow)">`;
    WORLD_CONTINENTS.forEach(poly => {
      const pts = poly.map(([lg, lt]) => {
        const [px, py] = proj(lg, lt);
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      }).join(' ');
      svg += `<polygon points="${pts}" fill="${style.landFill}" stroke="${style.landStroke}" stroke-width="1.6" stroke-linejoin="round" />`;
    });
    svg += `</g>`;

    // 2B. Style-Authentic Map Title Cartouche (Top-Right)
    const wmTitle = T().styleFullNames[styleId] || style.fullName;
    if (styleId === 'london') {
      // Classic TfL Red-Circle Blue-Bar Roundel Emblem + Johnston Title
      const rx = W - 64, ry = 50;
      svg += `<g opacity="0.92">`;
      svg += `<circle cx="${rx}" cy="${ry}" r="20" fill="none" stroke="#DC241F" stroke-width="7.5" />`;
      svg += `<rect x="${rx - 28}" y="${ry - 6.5}" width="56" height="13" rx="2" fill="#0019A8" />`;
      svg += `<text x="${rx}" y="${ry + 3}" text-anchor="middle" font-size="7.5" font-weight="900" fill="#ffffff" font-family="'Gill Sans',Inter,sans-serif" letter-spacing="0.8">UNDERGROUND</text>`;
      svg += `<text x="${rx - 38}" y="${ry + 6}" text-anchor="end" font-size="18" font-weight="800" fill="#0019A8" opacity="0.72" font-family="'Gill Sans',Inter,sans-serif">${wmTitle}</text>`;
      svg += `</g>`;
    } else if (styleId === 'nyc') {
      // Massimo Vignelli Black-Bar White-Rule Modernist Title Block
      svg += `<g opacity="0.94">`;
      svg += `<rect x="${W - 390}" y="20" width="366" height="50" rx="4" fill="#05070c" stroke="#334155" stroke-width="1.2" />`;
      svg += `<rect x="${W - 376}" y="30" width="338" height="2.2" fill="#ffffff" />`;
      svg += `<text x="${W - 376}" y="54" font-size="16" font-weight="900" fill="#ffffff" font-family="'Helvetica Neue',Inter,Arial,sans-serif" letter-spacing="0.4">NEW YORK CITY SUBWAY · MTA</text>`;
      svg += `</g>`;
    } else if (styleId === 'paris') {
      // Parisian RATP Navy Double-Bordered Cartouche
      svg += `<g opacity="0.92">`;
      svg += `<rect x="${W - 340}" y="22" width="316" height="42" rx="6" fill="#002664" />`;
      svg += `<rect x="${W - 335}" y="27" width="306" height="32" rx="3" fill="none" stroke="#ffffff" stroke-width="1.6" />`;
      svg += `<text x="${W - 182}" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" font-family="Inter,sans-serif" letter-spacing="1.2">RATP · MÉTRO &amp; RER</text>`;
      svg += `</g>`;
    } else if (styleId === 'tokyo') {
      // JR East / Tokyo Metro Green-Bar Crisp Header Badge
      svg += `<g opacity="0.92">`;
      svg += `<rect x="${W - 340}" y="22" width="316" height="40" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />`;
      svg += `<rect x="${W - 340}" y="55" width="316" height="7" rx="2" fill="#80C241" />`;
      svg += `<text x="${W - 182}" y="45" text-anchor="middle" font-size="14.5" font-weight="900" fill="#0f172a" font-family="'Noto Sans JP',Inter,sans-serif">${wmTitle}</text>`;
      svg += `</g>`;
    } else {
      // Hong Kong MTR Clean Rounded White Pill Cartouche with Red Accent
      svg += `<g opacity="0.92">`;
      svg += `<rect x="${W - 330}" y="22" width="306" height="40" rx="20" fill="#ffffff" stroke="#C8102E" stroke-width="2.4" />`;
      svg += `<text x="${W - 177}" y="47" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a" font-family="'Songti TC','Noto Serif TC',serif">${wmTitle}</text>`;
      svg += `</g>`;
    }

    // Helper: Detour-free Harry Beck 45-degree / 90-degree Octilinear Segment (for London Tube & MTR feel)
    function buildSegmentPath(x1, y1, x2, y2, octilinear) {
      if (!octilinear) {
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      const dx = x2 - x1, dy = y2 - y1;
      const adx = Math.abs(dx), ady = Math.abs(dy);
      if (adx < 12 || ady < 12 || Math.abs(adx - ady) < 12) {
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      const sx = dx >= 0 ? 1 : -1;
      const sy = dy >= 0 ? 1 : -1;
      const diag = Math.min(adx, ady);
      // Midpoint elbow strictly inside bounding box (straight along longer axis, then 45° diagonal)
      let mx, my;
      if (adx > ady) {
        mx = x2 - sx * diag;
        my = y1;
      } else {
        mx = x1;
        my = y2 - sy * diag;
      }
      const len1 = Math.hypot(mx - x1, my - y1);
      const len2 = Math.hypot(x2 - mx, y2 - my);
      const r = Math.min(20, len1 * 0.42, len2 * 0.42);
      const p1x = mx - ((mx - x1) / len1) * r;
      const p1y = my - ((my - y1) / len1) * r;
      const p2x = mx + ((x2 - mx) / len2) * r;
      const p2y = my + ((y2 - my) / len2) * r;
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }

    // 3. Style-Authentic Transit Tracks
    const lw = style.lineWidth;
    const useOctilinear = (styleId === 'london' || styleId === 'mtr');
    const lineBadgesSvg = [];

    net.lines.forEach((ln, li) => {
      const col = ln.color || style.palette[li % style.palette.length];
      const fg = (col === '#FCCC0A' || col === '#FFD300' || col === '#FFCD00') ? '#0f172a' : '#ffffff';
      const isDim = highlightedLineId && highlightedLineId !== ln.id;
      const opacity = isDim ? 0.16 : 1;

      svg += `<g opacity="${opacity}">`;
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const u = ln.stops[i], v = ln.stops[i + 1];
        const a = stMap.get(u), b = stMap.get(v);
        if (!a || !b) continue;

        const key = u < v ? `${u}|${v}` : `${v}|${u}`;
        const total = segCounts.get(key) || 1;
        const slot = segSeen.get(key) || 0;
        segSeen.set(key, slot + 1);

        let oxSeg = 0, oySeg = 0;
        if (total > 1) {
          const shift = (slot - (total - 1) / 2) * (lw + 2.8);
          const dx = b.x - a.x, dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          oxSeg = (-dy / len) * shift;
          oySeg = (dx / len) * shift;
        }

        const x1 = a.x + oxSeg, y1 = a.y + oySeg;
        const x2 = b.x + oxSeg, y2 = b.y + oySeg;
        const d = buildSegmentPath(x1, y1, x2, y2, useOctilinear);

        // Crisp outer casing + authentic transit line stroke
        svg += `<path d="${d}" fill="none" stroke="${style.halo}" stroke-width="${lw + 3.8}" stroke-linecap="round" stroke-linejoin="round" />`;
        svg += `<path class="v42-seg-path" data-line-id="${ln.id}" data-line-name="${String(ln.name || '').replace(/"/g, '&quot;')}" data-line-color="${col}" d="${d}" fill="none" stroke="${col}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round" />`;

        // TOKYO JR SIGNATURE: crisp Shinkansen / JR East white inner rail stripe!
        if (styleId === 'tokyo') {
          svg += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-dasharray="10 7" stroke-linecap="butt" opacity="0.92" />`;
        }
        // PARIS RER SIGNATURE: subtle white inner core line on trunk segments
        if (styleId === 'paris' && ln.stops.length >= 4) {
          svg += `<path d="${d}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.4" stroke-linecap="round" />`;
        }

        // Inline Route Bullet Medallion on long segments for NYC & Paris!
        const segLen = Math.hypot(x2 - x1, y2 - y1);
        if ((styleId === 'nyc' || styleId === 'paris') && segLen > 120 && i === Math.floor((ln.stops.length - 1) / 2)) {
          const bx = (x1 + x2) / 2, by = (y1 + y2) / 2;
          const bTxt = styleId === 'nyc' ? (ln.nyc || String(li + 1)) : (ln.paris || String(li + 1));
          lineBadgesSvg.push(
            `<g opacity="${opacity}">` +
            `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="10.5" fill="${col}" stroke="${styleId === 'nyc' ? '#0b101b' : '#ffffff'}" stroke-width="2.2" />` +
            `<text x="${bx.toFixed(1)}" y="${(by + 3.8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${fg}" font-family="'Helvetica Neue',Inter,sans-serif">${bTxt}</text>` +
            `</g>`
          );
        }
      }
      svg += `</g>`;

      // Terminus Line-Name Pill for MTR & Terminus Round Bullets for NYC/Paris
      const startSt = stMap.get(ln.stops[0]);
      const endSt = stMap.get(ln.stops[ln.stops.length - 1]);
      if (styleId === 'mtr' && endSt) {
        const pillTxt = ln.name.length > 10 ? ln.name.slice(0, 10) : ln.name;
        const pw = Math.max(54, pillTxt.length * 10.5 + 16);
        const px = Math.min(W - pw - 16, endSt.x + 18);
        const py = Math.max(24, endSt.y - 28);
        lineBadgesSvg.push(
          `<g opacity="${opacity}">` +
          `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="19" rx="9.5" fill="${col}" stroke="#ffffff" stroke-width="1.8" />` +
          `<text x="${(px + pw / 2).toFixed(1)}" y="${(py + 13).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="${fg}" font-family="'Noto Sans TC',Inter,sans-serif">${pillTxt}</text>` +
          `</g>`
        );
      } else if ((styleId === 'nyc' || styleId === 'paris') && startSt && endSt) {
        const bTxt = styleId === 'nyc' ? (ln.nyc || String(li + 1)) : (ln.paris || String(li + 1));
        [startSt, endSt].forEach(ts => {
          const bx = ts.x + 15, by = ts.y - 15;
          lineBadgesSvg.push(
            `<g opacity="${opacity}">` +
            `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="9.5" fill="${col}" stroke="${styleId === 'nyc' ? '#0b101b' : '#ffffff'}" stroke-width="2" />` +
            `<text x="${bx.toFixed(1)}" y="${(by + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="900" fill="${fg}" font-family="'Helvetica Neue',Inter,sans-serif">${bTxt}</text>` +
            `</g>`
          );
        });
      }
    });
    if (lineBadgesSvg.length) {
      svg += `<g id="v36-line-badges">${lineBadgesSvg.join('')}</g>`;
    }

    // Reserve station node boxes so labels NEVER overlap station icons
    const placedBoxes = [];
    nodes.forEach(s => {
      placedBoxes.push({ x1: s.x - 12, y1: s.y - 12, x2: s.x + 12, y2: s.y + 12 });
    });
    // Reserve bottom-left legend area only in compact 1x mode (larger maps pan freely)
    if (sc === 1) {
      placedBoxes.push({ x1: 0, y1: H - 250, x2: 325, y2: H });
    }

    // 4. Real-World Style-Authentic Station & Interchange Nodes + STRICT ZERO-OVERLAP 16-WAY LABELS
    // Sort so interchanges & termini get first priority for clean label slots
    const sortedNodes = [...nodes].sort((a, b) => (b.lines.length - a.lines.length));

    sortedNodes.forEach(s => {
      const sid = s.id;
      const isInterchange = s.lines.length >= 2;
      const isSelected = sid === selectedStationId && drawerOpen;
      const isDim = highlightedLineId && !s.lines.some(l => l.id === highlightedLineId);
      const primaryColor = (s.lines[0] && s.lines[0].color) ? s.lines[0].color : style.palette[0];
      const names = getStationNames(s.name);
      const lblPair = getMapLabelPair(names, styleId);
      const primaryTxt = lblPair.primary;
      const secondaryTxt = lblPair.secondary;

      svg += `<g class="v34-station-node" data-station-id="${sid}" opacity="${isDim ? 0.2 : 1}">`;
      svg += `<title>${primaryTxt}${secondaryTxt ? ' (' + secondaryTxt + ')' : ''}</title>`;

      if (isSelected) {
        svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="17" fill="rgba(56,189,248,0.18)" stroke="#0ea5e9" stroke-width="2.4" stroke-dasharray="4 3" />`;
      }

      if (styleId === 'mtr') {
        if (isInterchange) {
          // Iconic MTR thick black-bordered white capsule interchange
          svg += `<rect x="${(s.x - 13).toFixed(1)}" y="${(s.y - 7.5).toFixed(1)}" width="26" height="15" rx="7.5" fill="#ffffff" stroke="#0f172a" stroke-width="3.2" />`;
        } else {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="6" fill="#ffffff" stroke="${primaryColor}" stroke-width="3.2" />`;
        }
      } else if (styleId === 'tokyo') {
        // Iconic JR East / Tokyo Metro station code badge (colored top strip + bold number)
        const rawCode = (s.lines[0] && s.lines[0].code) ? s.lines[0].code.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() : '';
        const stPrefix = rawCode.length >= 2 ? rawCode : 'JY';
        const stNum = String((hashStr(sid) % 25) + 1).padStart(2, '0');
        svg += `<rect x="${(s.x - 13).toFixed(1)}" y="${(s.y - 9).toFixed(1)}" width="26" height="18" rx="3.5" fill="#ffffff" stroke="${isInterchange ? '#0f172a' : primaryColor}" stroke-width="2.5" />`;
        svg += `<rect x="${(s.x - 12).toFixed(1)}" y="${(s.y - 8).toFixed(1)}" width="24" height="6.5" rx="2" fill="${primaryColor}" />`;
        svg += `<text x="${s.x.toFixed(1)}" y="${(s.y - 2.6).toFixed(1)}" text-anchor="middle" font-size="5.6" font-weight="900" fill="#ffffff" font-family="Inter,sans-serif">${stPrefix}</text>`;
        svg += `<text x="${s.x.toFixed(1)}" y="${(s.y + 6.4).toFixed(1)}" text-anchor="middle" font-size="8.2" font-weight="900" fill="#0f172a" font-family="Inter,sans-serif">${stNum}</text>`;
      } else if (styleId === 'paris') {
        // Iconic Paris RATP navy-ringed interchange vs crisp colored metro dot
        if (isInterchange) {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="9" fill="#ffffff" stroke="#002664" stroke-width="3.4" />`;
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="3.4" fill="#002664" />`;
        } else {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="5.5" fill="#ffffff" stroke="${primaryColor}" stroke-width="3" />`;
        }
      } else if (styleId === 'london') {
        // Iconic Harry Beck white-core black interchange ring vs perpendicular colored tick
        if (isInterchange) {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="8.5" fill="#ffffff" stroke="#111827" stroke-width="3.4" />`;
        } else {
          svg += `<line x1="${s.x.toFixed(1)}" y1="${(s.y - 8.5).toFixed(1)}" x2="${s.x.toFixed(1)}" y2="${(s.y + 8.5).toFixed(1)}" stroke="${primaryColor}" stroke-width="4.2" stroke-linecap="butt" />`;
        }
      } else {
        // Iconic NYC MTA Express (white-filled) vs Local (solid black-filled) stops
        if (isInterchange) {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="8.5" fill="#ffffff" stroke="#05070c" stroke-width="3" />`;
        } else {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="5.5" fill="#05070c" stroke="#ffffff" stroke-width="2.4" />`;
        }
      }

      // Sleek, refined compact typography tailored to each transit system's script
      const isLatinPrimary = (styleId === 'nyc' || styleId === 'london' || styleId === 'paris');
      const zhSize = isLatinPrimary ? (isInterchange ? 12.2 : 11.0) : (isInterchange ? 12.8 : 11.5);
      const showSub = !!secondaryTxt && (sc >= 2 ? (nodes.length <= 140) : (nodes.length <= 20));
      const priCharW = isLatinPrimary ? (zhSize * 0.62) : (zhSize + 1.1);
      const estW = Math.max(primaryTxt.length * priCharW, showSub ? secondaryTxt.length * 5.6 : 0, 42);
      const estH = showSub ? 24 : 15;

      // 16-Direction Strict Zero-Overlap Candidate Slots (8 near + 8 staggered with leader tick)
      const candidates = [
        { dx: 0, dy: -16, anchor: 'middle', bx: -estW / 2, by: -16 - estH, far: false },
        { dx: 0, dy: 21,  anchor: 'middle', bx: -estW / 2, by: 10, far: false },
        { dx: 15, dy: 3,  anchor: 'start',  bx: 13, by: -10, far: false },
        { dx: -15, dy: 3, anchor: 'end',    bx: -13 - estW, by: -10, far: false },
        { dx: 14, dy: -14, anchor: 'start', bx: 12, by: -14 - estH, far: false },
        { dx: 14, dy: 18,  anchor: 'start', bx: 12, by: 8, far: false },
        { dx: -14, dy: -14, anchor: 'end',  bx: -12 - estW, by: -14 - estH, far: false },
        { dx: -14, dy: 18,  anchor: 'end',  bx: -12 - estW, by: 8, far: false },
        // Staggered tier (uses subtle hairline leader tick so dense hubs stay 100% collision-free!)
        { dx: 0, dy: -36, anchor: 'middle', bx: -estW / 2, by: -36 - estH, far: true },
        { dx: 0, dy: 39,  anchor: 'middle', bx: -estW / 2, by: 28, far: true },
        { dx: 30, dy: -20, anchor: 'start', bx: 28, by: -20 - estH, far: true },
        { dx: -30, dy: -20, anchor: 'end',  bx: -28 - estW, by: -20 - estH, far: true },
        { dx: 30, dy: 26,  anchor: 'start', bx: 28, by: 16, far: true },
        { dx: -30, dy: 26, anchor: 'end',   bx: -28 - estW, by: 16, far: true },
        { dx: 36, dy: 3,   anchor: 'start', bx: 34, by: -10, far: true },
        { dx: -36, dy: 3,  anchor: 'end',   bx: -34 - estW, by: -10, far: true }
      ];

      let chosen = null;
      for (let ci = 0; ci < candidates.length; ci++) {
        const cand = candidates[ci];
        const box = {
          x1: s.x + cand.bx, y1: s.y + cand.by,
          x2: s.x + cand.bx + estW, y2: s.y + cand.by + estH
        };
        if (box.x1 < 14 || box.x2 > W - 14 || box.y1 < 14 || box.y2 > H - 14) continue;
        let hit = false;
        for (let bi = 0; bi < placedBoxes.length; bi++) {
          if (boxesOverlap(box, placedBoxes[bi], 4)) { hit = true; break; }
        }
        if (!hit) {
          chosen = { ...cand, box };
          break;
        }
      }

      // STRICT ZERO-OVERLAP GUARANTEE: Only draw label if a 100% collision-free slot exists!
      if (chosen) {
        placedBoxes.push(chosen.box);
        const lx = s.x + chosen.dx;
        const ly = s.y + chosen.dy;
        const priFont = styleId === 'mtr'
          ? '"Songti TC","Noto Serif TC","Noto Sans TC",serif'
          : (styleId === 'nyc' ? '"Helvetica Neue","Inter",Arial,sans-serif' : '"Noto Sans JP","Noto Sans TC","Inter",sans-serif');

        if (chosen.far) {
          svg += `<line x1="${s.x.toFixed(1)}" y1="${s.y.toFixed(1)}" x2="${(lx - chosen.dx * 0.22).toFixed(1)}" y2="${(ly - chosen.dy * 0.22).toFixed(1)}" stroke="${style.subTextColor}" stroke-width="0.9" opacity="0.45" />`;
        }

        svg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${chosen.anchor}" font-size="${zhSize}" font-weight="${isInterchange ? 800 : 700}" fill="${style.textColor}" stroke="${style.halo}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round" font-family=${priFont}>${primaryTxt}</text>`;
        if (showSub) {
          svg += `<text x="${lx.toFixed(1)}" y="${(ly + 10.5).toFixed(1)}" text-anchor="${chosen.anchor}" font-size="8.5" font-weight="600" fill="${style.subTextColor}" stroke="${style.halo}" stroke-width="2.8" paint-order="stroke" stroke-linejoin="round" font-family="Inter,Helvetica,sans-serif">${secondaryTxt}</text>`;
        }
      }

      svg += `</g>`;
    });

    svg += `</svg>`;
    return svg;
  }

  /* ------------------------------------------------------------------------
     6. HIGH-RES (1200 x 520) ZERO-DISTORTION STATION NAMEPLATE DESIGNER
     ------------------------------------------------------------------------ */
  function getAdjacentStations(net, stationId, styleId) {
    const prev = [], next = [];
    const stById = new Map(net.stations.map(s => [s.id, s]));
    net.lines.forEach(ln => {
      const idx = ln.stops.indexOf(stationId);
      if (idx === -1) return;
      if (idx > 0 && stById.has(ln.stops[idx - 1])) prev.push(getStationNames(stById.get(ln.stops[idx - 1]).name));
      if (idx < ln.stops.length - 1 && stById.has(ln.stops[idx + 1])) next.push(getStationNames(stById.get(ln.stops[idx + 1]).name));
    });
    const pick = (obj, fallbackZh, fallbackEn, fallbackJa, fallbackFr) => {
      if (!obj) {
        if (styleId === 'tokyo') return fallbackJa;
        if (styleId === 'paris') return fallbackFr;
        if (styleId === 'london' || styleId === 'nyc') return fallbackEn;
        return isEnglishUI() ? fallbackEn : fallbackZh;
      }
      if (styleId === 'tokyo') return obj.ja;
      if (styleId === 'paris') return obj.fr;
      if (styleId === 'london' || styleId === 'nyc') return obj.en;
      return isEnglishUI() ? obj.en : obj.zh;
    };
    return {
      prev: pick(prev[0], '總站', 'Terminus', '始発', 'Terminus'),
      next: pick(next[0], '總站', 'Terminus', '終点', 'Terminus')
    };
  }

  function renderNameplateCanvas(canvas, station, net, styleId, colorHex) {
    const W = 1200, H = 520;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const style = STYLES[styleId] || STYLES.mtr;
    const names = getStationNames(station.name);
    const connectedLines = net.lines.filter(ln => ln.stops.includes(station.id));
    const adj = getAdjacentStations(net, station.id, styleId);
    const seed = hashStr(station.id + station.name);
    const sigColor = colorHex || (connectedLines[0] && connectedLines[0].color) || style.palette[seed % style.palette.length];

    ctx.clearRect(0, 0, W, H);

    if (styleId === 'mtr') {
      ctx.fillStyle = sigColor;
      ctx.fillRect(0, 0, W, H);
      const tile = 26;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          const v = ((x * 37 + y * 17 + seed) % 11) - 5;
          ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.018})` : `rgba(0,0,0,${-v * 0.022})`;
          ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
          ctx.strokeStyle = 'rgba(0,0,0,0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillRect(0, H - 18, W, 18);

      const pw = 680, ph = 244, px = (W - pw) / 2, py = 104;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 122);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(px + 10, py + 10, pw - 20, ph - 20, 112);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 94px "Songti TC","Noto Serif TC","PMingLiU",serif';
      ctx.fillText(names.zh, W / 2, py + 94);
      ctx.font = '700 34px "Myriad Pro","Inter","Helvetica Neue",sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(names.en, W / 2, py + 180);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(140, 390, W - 280, 74, 37);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Noto Sans TC",Inter,sans-serif';
      const toLbl = isEnglishUI() ? 'To ' : '往 ';
      ctx.textAlign = 'left';
      ctx.fillText(`◀ ${toLbl}${adj.prev}`, 182, 428);
      ctx.textAlign = 'right';
      ctx.fillText(`${toLbl}${adj.next} ▶`, W - 182, 428);

      const linesToShow = connectedLines.length ? connectedLines : [{ color: sigColor }];
      const startX = W / 2 - ((linesToShow.length - 1) * 44) / 2;
      linesToShow.slice(0, 4).forEach((ln, i) => {
        ctx.fillStyle = ln.color || sigColor;
        ctx.beginPath();
        ctx.arc(startX + i * 44, 427, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

    } else if (styleId === 'tokyo') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);

      ctx.fillStyle = sigColor;
      ctx.fillRect(28, 326, W - 56, 38);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(28, 364, W - 56, 12);

      const stNum = String((seed % 28) + 1).padStart(2, '0');
      const code = (connectedLines[0] && connectedLines[0].code) ? connectedLines[0].code.slice(0, 2) : 'JY';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = sigColor;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(145, 92, 118, 126, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sigColor;
      ctx.fillRect(150, 97, 108, 42);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 26px Inter,Helvetica,sans-serif';
      ctx.fillText(code, 204, 119);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 50px Inter,Helvetica,sans-serif';
      ctx.fillText(stNum, 204, 178);

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      const jaSize = names.ja.length > 7 ? 62 : (names.ja.length > 5 ? 76 : 96);
      ctx.font = `800 ${jaSize}px "Noto Sans JP","Noto Sans TC",sans-serif`;
      ctx.fillText(names.ja, W / 2 + 44, 144);
      ctx.font = '700 28px "Noto Sans JP","Noto Sans TC",sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(names.kana, W / 2 + 44, 228);
      ctx.font = '700 30px Inter,Helvetica,sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(names.romaji, W / 2 + 44, 278);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 32px "Noto Sans TC",sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`◀  ${adj.prev}`, 68, 436);
      ctx.textAlign = 'right';
      ctx.fillText(`${adj.next}  ▶`, W - 68, 436);
      ctx.textAlign = 'center';
      ctx.font = '600 18px Inter,sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText('EURASIA HIGH-SPEED RAIL · PLATFORM 1-2', W / 2, 438);

    } else if (styleId === 'paris') {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, W, H);
      const tw = 96, th = 44;
      for (let row = 0; row * th < H + th; row++) {
        const offset = (row % 2) * (tw / 2);
        for (let x = -tw; x < W + tw; x += tw) {
          const rx = x + offset, ry = row * th;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx + 2, ry + 2, tw - 4, th - 4);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(rx + 1, ry + 1, tw - 2, th - 2);
          ctx.strokeStyle = '#e2e8f0';
          ctx.strokeRect(rx + 6, ry + 5, tw - 12, th - 10);
        }
      }

      const px = 110, py = 74, pw = W - 220, ph = 372;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#003CA6';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(px + 18, py + 18, pw - 36, ph - 36, 8);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 20px Inter,sans-serif';
      ctx.fillText('M É T R O P O L I T A I N  ·  R E R', W / 2, py + 58);

      ctx.fillStyle = '#ffffff';
      const frSize = names.fr.length > 16 ? 54 : (names.fr.length > 11 ? 66 : 80);
      ctx.font = `800 ${frSize}px "Inter","Helvetica Neue",sans-serif`;
      ctx.fillText(names.fr, W / 2, py + 158);
      ctx.font = '700 30px Inter,sans-serif';
      ctx.fillStyle = '#dbeafe';
      ctx.fillText(names.en, W / 2, py + 228);

      const badges = connectedLines.length ? connectedLines : [{ paris: '1', color: '#FFCD00' }, { paris: 'A', color: '#E3051C' }];
      const bx0 = W / 2 - ((badges.length - 1) * 76) / 2;
      badges.slice(0, 5).forEach((ln, i) => {
        const bx = bx0 + i * 76, by = py + 312;
        const col = ln.color || style.palette[i % style.palette.length];
        const txt = ln.paris || String(i + 1);
        const fg = (col === '#FFCD00' || col === '#FFD300' || col === '#FCCC0A') ? '#0f172a' : '#ffffff';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = fg;
        ctx.font = '900 24px Inter,sans-serif';
        ctx.fillText(txt, bx, by + 2);
      });

    } else if (styleId === 'london') {
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(0, 0, W, H);
      const tile = 44;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      ctx.fillStyle = sigColor;
      ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Gill Sans","Inter",sans-serif';
      ctx.fillText(`◀ ${adj.prev.toUpperCase()}    ·    UNDERGROUND    ·    ${adj.next.toUpperCase()} ▶`, W / 2, H - 28);

      const cx = W / 2, cy = 228, r = 150;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.strokeStyle = '#DC241F';
      ctx.lineWidth = 52;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      const barW = 780, barH = 110;
      ctx.fillStyle = '#0019A8';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, cy - barH / 2, barW, barH, 6);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lonTxt = names.en.toUpperCase();
      const lonSize = lonTxt.length > 18 ? 38 : (lonTxt.length > 13 ? 46 : 56);
      ctx.font = `800 ${lonSize}px "Gill Sans","Inter","Helvetica Neue",sans-serif`;
      ctx.fillText(lonTxt, cx, cy + 2);

    } else {
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 36) {
        for (let x = 0; x < W; x += 72) {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, 72, 36);
        }
      }

      const px = 48, py = 46, pw = W - 96, ph = H - 92;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(px, py, pw, ph);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 42, py + 62, pw - 84, 5);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const nycSize = names.en.length > 18 ? 58 : (names.en.length > 13 ? 70 : 82);
      ctx.font = `800 ${nycSize}px "Helvetica Neue","Inter",Arial,sans-serif`;
      ctx.fillText(names.en, px + 44, py + 178);
      ctx.font = '700 26px "Helvetica Neue","Inter",Arial,sans-serif';
      ctx.fillStyle = '#94a3b8';
      const enLines = connectedLines.map(l => l.name).filter(n => n && !/[\u3000-\u9fff]/.test(n));
      const lineSub = enLines.length ? enLines.join(' · ') : 'MTA NEW YORK CITY SUBWAY';
      ctx.fillText(lineSub.slice(0, 48), px + 46, py + 228);

      const bullets = connectedLines.length
        ? connectedLines
        : [{ nyc: 'A', color: '#0039A6' }, { nyc: '1', color: '#EE352E' }, { nyc: 'N', color: '#FCCC0A' }];
      bullets.slice(0, 6).forEach((ln, i) => {
        const bx = px + 84 + i * 94, by = py + 324;
        const col = ln.color || style.palette[i % style.palette.length];
        const fg = (col === '#FCCC0A' || col === '#FFD300') ? '#0a0a0c' : '#ffffff';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 44px "Helvetica Neue","Inter",sans-serif';
        ctx.fillText(ln.nyc || String(i + 1), bx, by + 3);
      });

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Helvetica Neue","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(`◀ ${adj.prev}  /  ${adj.next} ▶`, px + pw - 44, py + 324);
    }
  }

  /* ------------------------------------------------------------------------
     7. FULLSCREEN INTERACTIVE STUDIO MODAL + OFFICIAL ROUTE DIRECTORY
     ------------------------------------------------------------------------ */
  function getViewportRect() {
    const vp = document.getElementById('v34-studio-viewport');
    if (!vp) return { width: window.innerWidth || 1280, height: (window.innerHeight || 800) - 60 };
    const r = vp.getBoundingClientRect();
    return { width: r.width || window.innerWidth || 1280, height: r.height || (window.innerHeight || 800) - 60 };
  }

  function getMinZoom() {
    if (!lastLayout) return 0.25;
    const vp = getViewportRect();
    const fitZ = Math.min((vp.width - 24) / lastLayout.W, (vp.height - 24) / lastLayout.H);
    return Math.max(0.16, Math.min(0.55, fitZ * 0.85));
  }

  function applyMapTransform() {
    const wrap = document.getElementById('v34-svg-wrap');
    if (wrap) wrap.style.transform = `translate(${mapPanX.toFixed(1)}px, ${mapPanY.toFixed(1)}px) scale(${mapZoom.toFixed(4)})`;
    const zLbl = document.getElementById('v34-zoom-label');
    if (zLbl) zLbl.textContent = `${Math.round(mapZoom * 100)}%`;
  }

  function fitMapToViewport() {
    if (!lastLayout) return;
    const vp = getViewportRect();
    const fitZ = Math.min((vp.width - 20) / lastLayout.W, (vp.height - 20) / lastLayout.H);
    mapZoom = Math.max(0.18, Math.min(1.35, fitZ));
    mapPanX = (vp.width - lastLayout.W * mapZoom) / 2;
    mapPanY = (vp.height - lastLayout.H * mapZoom) / 2;
    applyMapTransform();
  }

  function centerOnSvgPoint(cx, cy, zoomLevel) {
    const vp = getViewportRect();
    const z = zoomLevel != null ? zoomLevel : mapZoom;
    mapZoom = z;
    mapPanX = vp.width / 2 - cx * z;
    mapPanY = vp.height / 2 - cy * z;
    applyMapTransform();
  }

  function focusActiveNetworkView() {
    if (!lastLayout) return;
    if (lastLayout.sc === 1) {
      fitMapToViewport();
      return;
    }
    const nodes = lastLayout.nodes || [];
    if (!nodes.length) {
      fitMapToViewport();
      return;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    // Show at crisp 1:1 native scale so lines & labels are ultra-sharp and spacious!
    centerOnSvgPoint(cx, cy, 1.0);
  }

  function zoomAroundPoint(factor, clientX, clientY) {
    const vpEl = document.getElementById('v34-studio-viewport');
    const rect = vpEl ? vpEl.getBoundingClientRect() : { left: 0, top: 0, width: 1280, height: 720 };
    const mx = clientX != null ? (clientX - rect.left) : rect.width / 2;
    const my = clientY != null ? (clientY - rect.top) : rect.height / 2;
    const minZ = getMinZoom();
    const oldZ = mapZoom;
    const newZ = Math.max(minZ, Math.min(2.8, oldZ * factor));
    mapPanX = mx - (mx - mapPanX) * (newZ / oldZ);
    mapPanY = my - (my - mapPanY) * (newZ / oldZ);
    mapZoom = newZ;
    applyMapTransform();
  }

  function ensureStudioModal() {
    let modal = document.getElementById('v34-transit-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'v34-transit-modal';
    modal.innerHTML = `
      <div class="v34-studio-header">
        <div class="v34-studio-title">
          <div>
            <h2>🗺️ 世界底圖地鐵路線圖與站牌工坊</h2>
            <div class="v34-studio-sub">真實大陸底圖・點路線聚焦・點擊任一車站滑出零變形名牌</div>
          </div>
        </div>
        <div class="v34-style-tabs" id="v34-style-tabs">
          ${Object.values(STYLES).map(s => `
            <button type="button" class="v34-style-tab ${s.id === currentStyle ? 'active' : ''}" data-style="${s.id}">${s.label}</button>
          `).join('')}
        </div>
        <div class="v34-header-actions">
          <button type="button" class="v34-source-btn" id="v34-source-toggle">切換：示範幹線</button>
          <button type="button" class="v34-close-btn" id="v34-close-btn" title="關閉">✕</button>
        </div>
      </div>

      <div class="v34-studio-viewport" id="v34-studio-viewport">
        <div class="v34-map-hud-tl" id="v34-map-status">載入路線圖中…</div>
        <div class="v34-svg-canvas-wrap" id="v34-svg-wrap"></div>

        <div class="v34-empty-overlay" id="v34-empty-overlay">
          <div class="v34-empty-card">
            <div class="v34-empty-icon">🛤️</div>
            <h3 class="v34-empty-title">暫無開通營運的鐵路路線</h3>
            <p class="v34-empty-desc" id="v34-empty-desc">即使已鋪設路軌，若尚未在「交路調度」開行路線並派駐列車通行，系統將不會顯示該路段。</p>
            <button type="button" class="v34-btn-primary" id="v34-empty-demo-btn" style="max-width:220px;">預覽世界示範幹線</button>
          </div>
        </div>

        <div class="v34-legend-panel" id="v34-legend-panel">
          <div class="v34-legend-head">
            <span id="v34-legend-title">🚆 路線總覽</span>
            <button type="button" id="v34-legend-clear" style="background:none;border:none;color:#38bdf8;font-size:11px;font-weight:700;cursor:pointer;display:none;">顯示全部</button>
          </div>
          <div class="v34-legend-list" id="v34-legend-list"></div>
        </div>

        <div class="v34-map-hud-bl">
          <button type="button" class="v34-zoom-btn" id="v34-z-out" title="縮小">−</button>
          <span id="v34-zoom-label">100%</span>
          <button type="button" class="v34-zoom-btn" id="v34-z-in" title="放大">＋</button>
          <button type="button" class="v34-btn-secondary" id="v34-z-fit" style="padding:4px 9px;font-size:11px;border-radius:999px;" title="縮放顯示整幅世界路線圖">全圖</button>
          <button type="button" class="v34-btn-secondary" id="v34-z-reset" style="padding:4px 9px;font-size:11px;border-radius:999px;" title="回到 1:1 清晰實寸並置中路網">1:1</button>
        </div>

        <div class="v34-map-hud-bc" id="v34-size-picker">
          <span class="v34-size-lbl">🗺️ 地圖大小</span>
          ${Object.values(MAP_SIZES).map(sz => `
            <button type="button" class="v34-size-btn ${sz.id === currentMapSize ? 'active' : ''}" data-size="${sz.id}" title="${sz.w}×${sz.h}px 畫布">${sz.label}</button>
          `).join('')}
        </div>

        <aside class="v34-sign-drawer" id="v34-sign-drawer">
          <div class="v34-drawer-top">
            <h3 id="v34-drawer-title">🎨 車站名牌設計圖</h3>
            <button type="button" class="v34-close-btn" id="v34-drawer-close" title="收起名牌">✕</button>
          </div>
          <div class="v34-drawer-body">
            <div class="v34-sign-stage">
              <canvas id="v34-sign-canvas" width="1200" height="520"></canvas>
            </div>
            <div class="v34-sign-meta" id="v34-sign-meta"></div>
            <div class="v34-sign-controls">
              <div class="v34-ctrl-row">
                <span>🎨 站點代表色</span>
                <div class="v34-swatch-row" id="v34-swatch-row"></div>
              </div>
              <div class="v34-action-row">
                <button type="button" class="v34-btn-primary" id="v34-download-png">📸 下載高解析度 PNG</button>
                <button type="button" class="v34-btn-secondary" id="v34-next-station">下一站 ▸</button>
              </div>
              <button type="button" class="v40-drawer-guide-btn" id="v40-open-guide-btn">📖 閱讀本站深度專文與實景</button>
            </div>
            <div class="v34-style-note" id="v34-style-note"></div>
          </div>
        </aside>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#v34-close-btn').addEventListener('click', closeTransitStudio);
    const v40Btn = modal.querySelector('#v40-open-guide-btn');
    if (v40Btn) {
      v40Btn.addEventListener('click', () => {
        if (!window.V40_STATION_GUIDE || !activeNetwork) return;
        const st = (activeNetwork.stations || []).find(s => s.id === selectedStationId);
        if (st) window.V40_STATION_GUIDE.open(st.name);
      });
    }
    modal.querySelector('#v34-drawer-close').addEventListener('click', () => {
      drawerOpen = false;
      modal.querySelector('#v34-sign-drawer').classList.remove('open');
      refreshStudioView();
    });
    modal.querySelector('#v34-legend-clear').addEventListener('click', () => {
      highlightedLineId = null;
      refreshStudioView(false);
    });
    modal.querySelector('#v34-empty-demo-btn').addEventListener('click', () => {
      currentSourceMode = 'demo';
      highlightedLineId = null;
      refreshStudioView(true);
    });

    modal.querySelector('#v34-style-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.v34-style-tab');
      if (!btn) return;
      setStyle(btn.getAttribute('data-style'));
    });

    modal.querySelector('#v34-source-toggle').addEventListener('click', () => {
      currentSourceMode = currentSourceMode === 'demo' ? 'auto' : 'demo';
      highlightedLineId = null;
      customColorOverride = null;
      refreshStudioView(true);
    });

    modal.querySelector('#v34-size-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.v34-size-btn');
      if (!btn) return;
      setMapSize(btn.getAttribute('data-size'));
    });

    const vp = modal.querySelector('#v34-studio-viewport');
    let isDragging = false, dragMoved = false, sx = 0, sy = 0, ox = 0, oy = 0;

    vp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.v34-sign-drawer') || e.target.closest('.v34-map-hud-bl') || e.target.closest('.v34-map-hud-bc') || e.target.closest('.v34-legend-panel')) return;
      isDragging = true; dragMoved = false;
      sx = e.clientX; sy = e.clientY; ox = mapPanX; oy = mapPanY;
      vp.classList.add('dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
      mapPanX = ox + dx; mapPanY = oy + dy;
      applyMapTransform();
    });
    window.addEventListener('pointerup', () => {
      isDragging = false; vp.classList.remove('dragging');
    });
    vp.addEventListener('wheel', (e) => {
      if (e.target.closest('.v34-sign-drawer') || e.target.closest('.v34-legend-panel')) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      zoomAroundPoint(factor, e.clientX, e.clientY);
    }, { passive: false });

    modal.querySelector('#v34-z-in').addEventListener('click', () => zoomAroundPoint(1.22));
    modal.querySelector('#v34-z-out').addEventListener('click', () => zoomAroundPoint(1 / 1.22));
    modal.querySelector('#v34-z-fit').addEventListener('click', () => fitMapToViewport());
    modal.querySelector('#v34-z-reset').addEventListener('click', () => focusActiveNetworkView());

    modal.querySelector('#v34-svg-wrap').addEventListener('click', (e) => {
      if (dragMoved) return;
      const node = e.target.closest('.v34-station-node');
      if (!node) return;
      const sid = node.getAttribute('data-station-id');
      if (sid) selectStation(sid, true);
    });

    modal.querySelector('#v34-download-png').addEventListener('click', () => {
      const cv = document.getElementById('v34-sign-canvas');
      if (!cv || !activeNetwork) return;
      const st = activeNetwork.stations.find(s => s.id === selectedStationId) || activeNetwork.stations[0];
      const a = document.createElement('a');
      a.download = `station_${st.name}_${currentStyle}.png`;
      a.href = cv.toDataURL('image/png');
      a.click();
    });

    modal.querySelector('#v34-next-station').addEventListener('click', () => {
      if (!activeNetwork || !activeNetwork.stations.length) return;
      const idx = activeNetwork.stations.findIndex(s => s.id === selectedStationId);
      const next = activeNetwork.stations[(idx + 1) % activeNetwork.stations.length];
      selectStation(next.id, true);
    });

    return modal;
  }

  function renderOfficialLegend(modal, net, style) {
    const panel = modal.querySelector('#v34-legend-panel');
    panel.classList.toggle('light', !!style.lightLegend);
    modal.querySelector('#v34-legend-title').textContent = T().legendTitle(net.lines.length);
    modal.querySelector('#v34-legend-clear').textContent = T().legendClear;
    const clrBtn = modal.querySelector('#v34-legend-clear');
    clrBtn.style.display = highlightedLineId ? 'inline' : 'none';

    const stById = new Map(net.stations.map(s => [s.id, s]));
    const list = modal.querySelector('#v34-legend-list');
    list.innerHTML = '';

    if (!net.lines.length) {
      const emptyRow = document.createElement('div');
      emptyRow.style.cssText = 'padding:10px 8px;font-size:11.5px;opacity:0.72;line-height:1.5;';
      emptyRow.textContent = T().legendEmpty;
      list.appendChild(emptyRow);
      return;
    }

    net.lines.forEach((ln, i) => {
      const col = ln.color || style.palette[i % style.palette.length];
      const fg = (col === '#FCCC0A' || col === '#FFD300' || col === '#FFCD00') ? '#0f172a' : '#ffffff';
      const first = stById.get(ln.stops[0]);
      const last = stById.get(ln.stops[ln.stops.length - 1]);
      const fName = first ? getMapLabelPair(getStationNames(first.name), style.id).primary : '';
      const lName = last ? getMapLabelPair(getStationNames(last.name), style.id).primary : '';
      const termini = first && last ? `${fName} ⇄ ${lName} · ${T().stopsTrains(ln.stops.length, ln.trainCount)}` : T().stopsTrains(ln.stops.length, ln.trainCount);

      let badgeHtml = '';
      if (style.badgeShape === 'circle') {
        const txt = style.id === 'nyc' ? (ln.nyc || String(i + 1)) : (ln.paris || String(i + 1));
        badgeHtml = `<span class="v34-legend-badge circle" style="background:${col};color:${fg}">${txt}</span>`;
      } else if (style.badgeShape === 'square') {
        badgeHtml = `<span class="v34-legend-badge" style="background:${col};color:${fg}">${(ln.code || 'JR').slice(0, 2)}</span>`;
      } else {
        badgeHtml = `<span class="v34-legend-badge bar" style="background:${col}"></span>`;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v34-legend-item' + (highlightedLineId === ln.id ? ' active' : '');
      const brochureLbl = isEnglishUI() ? '📄 Leaflet' : '📄 單張';
      const colorTip = isEnglishUI() ? 'Pick custom line color' : '自訂此路線顏色';
      btn.innerHTML = `
        ${badgeHtml}
        <div class="v34-legend-info">
          <div class="v34-legend-name">${ln.name}</div>
          <div class="v34-legend-route">${termini}</div>
        </div>
        <div class="v39-legend-tools">
          <label class="v39-color-wrap" style="background:${col}" title="${colorTip}">
            <input type="color" class="v39-color-input" value="${col}">
          </label>
          <button type="button" class="v39-brochure-btn">${brochureLbl}</button>
        </div>
      `;
      const colWrap = btn.querySelector('.v39-color-wrap');
      const colInput = btn.querySelector('.v39-color-input');
      const broBtn = btn.querySelector('.v39-brochure-btn');
      if (colWrap) colWrap.addEventListener('click', (ev) => ev.stopPropagation());
      if (colInput) {
        colInput.addEventListener('click', (ev) => ev.stopPropagation());
        colInput.addEventListener('input', (ev) => {
          ev.stopPropagation();
          if (window.V39_BROCHURE) window.V39_BROCHURE.setLineColor(ln.id, ev.target.value);
        });
      }
      if (broBtn) {
        broBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (window.V39_BROCHURE) window.V39_BROCHURE.openBrochure(ln, net, style.id);
        });
      }
      btn.addEventListener('click', () => {
        highlightedLineId = (highlightedLineId === ln.id) ? null : ln.id;
        refreshStudioView(false);
        if (highlightedLineId && lastLayout && lastLayout.stMap) {
          const pts = ln.stops.map(id => lastLayout.stMap.get(id)).filter(Boolean);
          if (pts.length) {
            const avgX = pts.reduce((a, p) => a + p.x, 0) / pts.length;
            const avgY = pts.reduce((a, p) => a + p.y, 0) / pts.length;
            centerOnSvgPoint(avgX, avgY, mapZoom);
          }
        }
      });
      list.appendChild(btn);
    });
  }

  function setStyle(styleId) {
    if (!STYLES[styleId]) return;
    currentStyle = styleId;
    customColorOverride = null;
    document.querySelectorAll('.v34-style-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-style') === styleId);
    });
    refreshStudioView(false);
  }

  function setMapSize(sizeId) {
    if (!MAP_SIZES[sizeId]) return;
    currentMapSize = sizeId;
    try { localStorage.setItem('v34_transit_map_size', sizeId); } catch (e) {}
    document.querySelectorAll('.v34-size-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-size') === sizeId);
    });
    refreshStudioView(true);
  }

  function selectStation(stationId, openDrawer) {
    selectedStationId = stationId;
    customColorOverride = null;
    if (openDrawer) drawerOpen = true;
    refreshStudioView();
  }

  function refreshStudioView(recenter) {
    const modal = ensureStudioModal();
    activeNetwork = buildNetworkData(currentSourceMode);
    const hasStations = activeNetwork.stations.length > 0;
    if (hasStations && !activeNetwork.stations.some(s => s.id === selectedStationId)) {
      selectedStationId = activeNetwork.stations[0].id;
    } else if (!hasStations) {
      selectedStationId = null;
      drawerOpen = false;
    }
    const station = hasStations
      ? (activeNetwork.stations.find(s => s.id === selectedStationId) || activeNetwork.stations[0])
      : null;
    const style = STYLES[currentStyle];
    const sizeCfg = MAP_SIZES[currentMapSize] || MAP_SIZES['2x'];

    const tr = T();
    const h2 = modal.querySelector('.v34-studio-title h2');
    const sub = modal.querySelector('.v34-studio-sub');
    if (h2) h2.textContent = tr.studioTitle;
    if (sub) sub.textContent = tr.studioSub;

    modal.querySelectorAll('.v34-style-tab').forEach(b => {
      const sid = b.getAttribute('data-style');
      if (tr.styleLabels[sid]) b.textContent = tr.styleLabels[sid];
    });
    modal.querySelector('#v34-z-fit').textContent = tr.fitBtn;
    modal.querySelector('#v34-z-reset').textContent = tr.oneToOneBtn;
    const szLblEl = modal.querySelector('.v34-size-lbl');
    if (szLblEl) szLblEl.textContent = tr.sizeLbl;
    modal.querySelectorAll('.v34-size-btn').forEach(b => {
      const id = b.getAttribute('data-size');
      if (tr.sizes[id]) b.textContent = tr.sizes[id];
      b.classList.toggle('active', id === currentMapSize);
    });

    const szText = `${tr.sizes[currentMapSize] || sizeCfg.label} (${sizeCfg.w}×${sizeCfg.h})`;
    modal.querySelector('#v34-source-toggle').textContent =
      activeNetwork.source === 'live' ? tr.switchDemo : tr.switchLive;

    modal.querySelector('#v34-map-status').textContent = activeNetwork.source === 'live'
      ? tr.statusLive(activeNetwork.lines.length, activeNetwork.stations.length, szText)
      : tr.statusDemo(activeNetwork.lines.length, activeNetwork.stations.length, szText);

    const vp = modal.querySelector('#v34-studio-viewport');
    vp.style.background = style.seaBg;

    const wrap = modal.querySelector('#v34-svg-wrap');
    wrap.innerHTML = renderSchematicSVG(activeNetwork, currentStyle);
    try { window.dispatchEvent(new CustomEvent('v34:rendered', { detail: { network: activeNetwork, style: currentStyle } })); } catch (e) {}
    if (recenter) {
      if (hasStations) focusActiveNetworkView();
      else fitMapToViewport();
    } else {
      applyMapTransform();
    }

    const emptyEl = modal.querySelector('#v34-empty-overlay');
    if (emptyEl) {
      emptyEl.classList.toggle('show', !!activeNetwork.isEmpty);
      if (activeNetwork.isEmpty) {
        const et = modal.querySelector('.v34-empty-title');
        const eb = modal.querySelector('#v34-empty-demo-btn');
        if (et) et.textContent = tr.emptyTitle;
        if (eb) eb.textContent = tr.emptyBtn;
        modal.querySelector('#v34-empty-desc').textContent =
          tr.emptyDesc(activeNetwork.builtTrackCount, activeNetwork.idleLineCount);
      }
    }

    renderOfficialLegend(modal, activeNetwork, style);

    const drawer = modal.querySelector('#v34-sign-drawer');
    drawer.classList.toggle('open', drawerOpen && !!station);
    if (!station) return;

    const names = getStationNames(station.name);
    const pair = getMapLabelPair(names, currentStyle);
    const dispName = pair.primary;
    modal.querySelector('#v34-drawer-title').textContent = tr.drawerTitle(dispName, tr.styleLabels[currentStyle] || style.label);

    const cv = modal.querySelector('#v34-sign-canvas');
    renderNameplateCanvas(cv, station, activeNetwork, currentStyle, customColorOverride);

    const conn = activeNetwork.lines.filter(ln => ln.stops.includes(station.id));
    const metaNameVal = pair.secondary ? `${pair.primary} · ${pair.secondary}` : pair.primary;
    modal.querySelector('#v34-sign-meta').innerHTML = `
      <div class="v34-meta-card">
        <div class="v34-meta-label">${tr.metaStation}</div>
        <div class="v34-meta-val">${metaNameVal}</div>
      </div>
      <div class="v34-meta-card">
        <div class="v34-meta-label">${tr.metaLines(conn.length)}</div>
        <div class="v34-meta-val">${conn.map(l => l.name).join(' · ') || tr.metaHub}</div>
      </div>
    `;
    const cLbl = modal.querySelector('.v34-ctrl-row span');
    if (cLbl) cLbl.textContent = tr.colorLabel;
    modal.querySelector('#v34-download-png').textContent = tr.downloadBtn;
    modal.querySelector('#v34-next-station').textContent = tr.nextBtn;

    const swRow = modal.querySelector('#v34-swatch-row');
    swRow.innerHTML = '';
    style.palette.forEach(hex => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'v34-swatch' + (customColorOverride === hex ? ' active' : '');
      sw.style.background = hex;
      sw.title = hex;
      sw.addEventListener('click', () => {
        customColorOverride = hex;
        refreshStudioView();
      });
      swRow.appendChild(sw);
    });

    modal.querySelector('#v34-style-note').textContent = `${tr.styleFullNames[currentStyle] || style.fullName} — ${tr.styleNotes[currentStyle] || style.note}`;
  }

  function openTransitStudio(styleId) {
    if (styleId && STYLES[styleId]) currentStyle = styleId;
    drawerOpen = false;
    highlightedLineId = null;
    const modal = ensureStudioModal();
    modal.classList.add('open');
    refreshStudioView(true);
  }

  function closeTransitStudio() {
    const modal = document.getElementById('v34-transit-modal');
    if (modal) modal.classList.remove('open');
  }

  window.V34_STUDIO = {
    open: openTransitStudio,
    refresh: () => refreshStudioView(false),
    getStationLabelPair: (rawName, sid) => getMapLabelPair(getStationNames(rawName), sid || currentStyle),
    close: closeTransitStudio,
    setStyle,
    setMapSize,
    fitView: fitMapToViewport,
    focusNetwork: focusActiveNetworkView,
    selectStation: (id) => selectStation(id, true),
    getStyles: () => Object.keys(STYLES),
    getMapSizes: () => Object.keys(MAP_SIZES),
    getState: () => ({
      cleanUiActive: document.body.classList.contains('v34-clean-ui'),
      currentStyle,
      currentMapSize,
      mapZoom,
      selectedStationId,
      drawerOpen,
      modalOpen: !!(document.getElementById('v34-transit-modal') && document.getElementById('v34-transit-modal').classList.contains('open'))
    })
  };

  let lastAppliedLang = null;
  function syncHUDLanguage(force) {
    const curLang = isEnglishUI() ? 'en' : 'zh';
    if (!force && curLang === lastAppliedLang) return;
    lastAppliedLang = curLang;
    const tr = T();
    const hb = document.getElementById('v34-hdr-metro-btn');
    if (hb && hb.textContent !== tr.hdrMetro) { hb.textContent = tr.hdrMetro; hb.title = tr.hdrMetroTitle; }
    const mb = document.getElementById('v34-more-btn');
    if (mb && mb.textContent !== tr.moreBtn) { mb.textContent = tr.moreBtn; mb.title = tr.moreTitle; }
    const ma = document.getElementById('v34-m-all');
    if (ma && ma.textContent !== tr.miniAll) { ma.textContent = tr.miniAll; ma.title = tr.miniAll; }
    const mm = document.getElementById('v34-m-metro');
    if (mm && mm.textContent !== tr.miniMap) { mm.textContent = tr.miniMap; mm.title = tr.hdrMetroTitle; }
    const modal = document.getElementById('v34-transit-modal');
    if (modal && modal.classList.contains('open')) refreshStudioView(false);
  }

  function bootV34() {
    setupCleanSpatialHUD();
    syncHUDLanguage(true);
    setTimeout(tuckSecondaryDockButtons, 1500);
    setTimeout(tuckSecondaryDockButtons, 3200);
    try {
      new MutationObserver(syncHUDLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV34, 450));
  } else {
    setTimeout(bootV34, 450);
  }
})();
