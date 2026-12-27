// modern-edu-bilingual.js — 42/42 Complete Bilingual Historical Education Database (1946–2025)
(function (global) {
  'use strict';

  const MODERN_EDU = {
    // CHAPTER 1: Cold War Dawn & Nuclear Shadow (1946–1962)
    berlin_airlift: {
      titleEn: 'Berlin Airlift Crisis',
      dateEn: 'June 1948 – May 1949',
      zh: '蘇聯封鎖通往西柏林的所有陸路與水路交通後，美英聯軍啟動「補給行動」，在不開一槍的前提下以全天候空中走廊維持兩百萬市民生存。',
      en: 'After the Soviet Union blockaded all road, rail, and canal access to West Berlin, the US and UK launched an around-the-clock airlift to sustain two million civilians without firing a shot.',
      techShiftZh: '確立現代戰略空運、全天候雷達進場管制（GCA）與精密後勤調度的軍事價值。',
      techShiftEn: 'Established strategic airlift, Ground-Controlled Approach (GCA) radar, and precision logistics as decisive tools.',
      lessonZh: '透過非暴力後勤意志突破封鎖，避免美蘇在歐洲核心引爆第三次世界大戰。',
      lessonEn: 'Demonstrated how non-lethal logistical resolve can break a blockade without triggering superpower war.',
      factZh: '高峰期滕珀爾霍夫機場平均每 45 秒就有一架運輸機起降，總計空運超過 230 萬噸物資。',
      factEn: 'At its peak, a cargo plane landed in Berlin roughly every 45 seconds, delivering over 2.3 million tons of supplies.'
    },
    inchon: {
      titleEn: 'Battle of Inchon',
      dateEn: 'September 15–19, 1950',
      zh: '韓戰初期聯合國軍被壓縮至釜山防禦圈，麥克阿瑟大膽利用仁川極端潮汐窗口發動兩棲登陸，奇襲切斷朝鮮人民軍補給線並收復漢城。',
      en: 'With UN forces pinned inside the Pusan Perimeter, General MacArthur exploited narrow extreme tidal windows at Inchon to launch an amphibious envelopment and cut supply lines.',
      techShiftZh: '兩棲登陸與艦載航空近距支援結合，證明戰役機動可瞬間翻轉僵持戰線。',
      techShiftEn: 'Combined amphibious assault with carrier air support, showing operational maneuver can invert a static front.',
      lessonZh: '高風險奇襲雖可迅速逆轉局勢，但隨後過度北進亦引發更大規模的區域介入與人道代價。',
      lessonEn: 'Bold flanking can rapidly reverse a campaign, yet overextension soon escalated the conflict and civilian toll.',
      factZh: '仁川潮差高達 9 公尺以上，登陸艇僅有短短數小時高潮窗口可越過寬廣泥灘。',
      factEn: 'Inchon’s tidal range exceeds 9 meters, leaving landing craft only a few hours of high water over vast mudflats.'
    },
    chosin: {
      titleEn: 'Battle of Chosin Reservoir',
      dateEn: 'November 27 – December 13, 1950',
      zh: '在攝氏零下三十度的蓋馬高原嚴寒山地中，中國人民志願軍與聯合國軍展開激烈包圍與突圍戰，雙方皆承受極為慘重的凍傷與傷亡。',
      en: 'In -30°C mountain terrain on the Kaema Plateau, Chinese People’s Volunteer Army and UN forces fought a brutal encirclement and breakout battle with severe cold-weather casualties on both sides.',
      techShiftZh: '促成極寒作戰後勤、空中傘降重裝備（包括橋梁組件）與醫療後送直升機的制度化。',
      techShiftEn: 'Spurred cold-weather logistics, heavy equipment airdrops (including bridge spans), and medevac helicopters.',
      lessonZh: '戰術撤離同時伴隨興南港近十萬名平民撤退，凸顯現代戰爭中軍民人道走廊的艱鉅。',
      lessonEn: 'The breakout culminated in the Hungnam evacuation of nearly 100,000 civilians alongside troops.',
      factZh: '美軍工程兵曾透過降落傘空投 8 組鋼製桁架橋段，才得以跨越水門橋缺口完成撤離。',
      factEn: 'Eight steel treadway bridge spans were airdropped by parachute to cross the blown Funchilin Pass gap.'
    },
    dien_bien_phu: {
      titleEn: 'Battle of Dien Bien Phu',
      dateEn: 'March 13 – May 7, 1954',
      zh: '法軍試圖在越南西北山谷建立空地一體「刺蝟陣地」誘敵決戰，但越盟人力拆解重砲與高射砲運上四周高地，徹底封鎖機場跑道。',
      en: 'French forces built an air-supplied valley garrison to draw Viet Minh into battle, but Viet Minh hauled disassembled artillery and AA guns onto surrounding ridges, shutting down the airstrip.',
      techShiftZh: '顯示防空火力與掩體砲兵可切斷完全依賴空中補給的孤立據點。',
      techShiftEn: 'Proved camouflaged anti-aircraft and artillery fire could sever an entirely air-supplied enclave.',
      lessonZh: '標誌歐洲傳統殖民軍事模式在東南亞的終結，促成 1954 年日內瓦會議談判。',
      lessonEn: 'Marked the end of French colonial rule in Indochina and led directly to the 1954 Geneva Accords.',
      factZh: '越盟動員數萬名民工改裝腳踏車，每輛載重逾 200 公斤穿越叢林山道維持前線補給。',
      factEn: 'Tens of thousands of porters used reinforced bicycles carrying over 200 kg each through jungle trails.'
    },
    suez_1956: {
      titleEn: 'Suez Crisis',
      dateEn: 'October 29 – November 7, 1956',
      zh: '埃及將蘇伊士運河國有化後，英法以三國聯手發動空降與裝甲攻勢；然而美蘇在聯合國罕見同時施壓並以金融制裁迫使聯軍迅速停火撤離。',
      en: 'Following Egypt’s nationalization of the Suez Canal, Britain, France, and Israel launched airborne and armored operations, only to halt under joint US-Soviet diplomatic and financial pressure.',
      techShiftZh: '首度出現直升機從航母執行垂直機降，並催生聯合國第一支武裝維和部隊（UNEF）。',
      techShiftEn: 'Featured the first carrier-borne helicopter assault and led to the first armed UN Peacekeeping Force (UNEF).',
      lessonZh: '戰場上的軍事推進若缺乏國際法理與金融外交支持，仍可能迅速轉為戰略挫敗。',
      lessonEn: 'Tactical military gains can swiftly become strategic setbacks without international diplomatic backing.',
      factZh: '加拿大外交官萊斯特·皮爾遜因提出聯合國緊急部隊維和方案，獲頒 1957 年諾貝爾和平獎。',
      factEn: 'Canadian diplomat Lester B. Pearson won the 1957 Nobel Peace Prize for proposing the UN peacekeeping force.'
    },
    cuban_missile: {
      titleEn: 'Cuban Missile Crisis',
      dateEn: 'October 16–28, 1962',
      zh: '美軍 U-2 偵察機發現古巴部署蘇聯中程核飛彈後，甘迺迪選擇以海軍「隔離封鎖」取代直接空襲，雙方在 13 天內於核戰邊緣透過秘密外交達成撤彈協議。',
      en: 'After U-2 reconnaissance spotted Soviet nuclear missiles in Cuba, President Kennedy chose a naval quarantine over airstrikes, resolving the 13-day standoff via backchannel diplomacy.',
      techShiftZh: '催生高空偵察衛星、美蘇莫斯科—華盛頓熱線與系統化的危機升溫控管（DEFCON）機制。',
      techShiftEn: 'Catalyzed reconnaissance satellites, the Moscow–Washington Hotline, and formal crisis-escalation management.',
      lessonZh: '給予對手體面下台階與保持溝通管道，是在核威懾時代避免相互保證毀滅（MAD）的關鍵。',
      lessonEn: 'Preserving diplomatic off-ramps and communication channels is vital to preventing nuclear miscalculation.',
      factZh: '危機期間蘇聯 B-59 潛艦副艦長阿爾希波夫拒絕授權發射核魚雷，被譽為拯救世界的關鍵決定。',
      factEn: 'Soviet submarine officer Vasili Arkhipov refused to authorize a nuclear torpedo launch during the blockade.'
    },

    // CHAPTER 2: Jungle, Desert & Proxy Wars (1964–1975)
    ia_drang: {
      titleEn: 'Battle of Ia Drang Valley',
      dateEn: 'November 14–18, 1965',
      zh: '美軍第 1 騎兵師首度大規模運用 UH-1 休伊直升機將步兵直接機降至越南中部高地 X-Ray 著陸區，與北越正規軍展開近距離遭遇戰。',
      en: 'The US 1st Cavalry Division debuted large-scale UH-1 Huey airmobile tactics at Landing Zone X-Ray in Vietnam’s Central Highlands, clashing at close range with NVA regulars.',
      techShiftZh: '開啟「空中騎兵」垂直包圍時代，使地形不再是步兵投射的絕對障礙。',
      techShiftEn: 'Ushered in the airmobile era of vertical envelopment, bypassing traditional ground obstacles.',
      lessonZh: '北越軍隨即發展出「緊貼腰帶」近戰戰術以抵銷美軍空中火力優勢，凸顯不對稱戰爭的適應力。',
      lessonEn: 'NVA forces adapted by "hugging the belt" at close quarters to neutralize superior airpower and artillery.',
      factZh: '整場戰役中直升機執行了數百架次砲火下補給與傷患後送，改寫現代戰場救護標準。',
      factEn: 'Helicopters flew hundreds of sorties under fire for resupply and medevac, transforming battlefield medicine.'
    },
    six_day: {
      titleEn: 'Six-Day War — Operation Focus',
      dateEn: 'June 5–10, 1967',
      zh: '中東局勢高度緊張之際，以色列空軍發動低空雷達盲區奇襲摧毀敵方多處機場跑道與地面機隊，奪得絕對制空權後配合裝甲部隊快速穿插西奈半島。',
      en: 'Amid acute regional tension, the Israeli Air Force flew below radar to destroy enemy aircraft on the ground, securing air supremacy for rapid armored thrusts across the Sinai.',
      techShiftZh: '確立「制空權先行」與高出擊率快速整備（周轉僅 7 分鐘）的現代空軍作戰準則。',
      techShiftEn: 'Cemented air-supremacy-first doctrine and rapid aircraft turnaround (as fast as 7 minutes between sorties).',
      lessonZh: '軍事速勝並未自動帶來持久和平，領土爭端與難民問題反而埋下後續數十年衝突根源。',
      lessonEn: 'Rapid military victory did not yield lasting peace, leaving territorial and refugee disputes unresolved.',
      factZh: '以軍戰機全程保持無線電靜默並貼近地中海面飛行，成功避開早期預警雷達網。',
      factEn: 'Strike aircraft maintained strict radio silence and hugged the sea surface to evade early-warning radar.'
    },
    hue_tet: {
      titleEn: 'Battle of Hue (Tet Offensive)',
      dateEn: 'January 31 – March 2, 1968',
      zh: '1968 年春節期間，北越與越共部隊滲透奪取古都順化，雙方在密集民居與歷史皇城間展開激烈逐屋巷戰，導致龐大平民傷亡與古蹟毀損。',
      en: 'During the 1968 Tet Offensive, NVA and Viet Cong forces seized the historic city of Hue, triggering weeks of block-by-block urban combat with heavy civilian casualties and heritage loss.',
      techShiftZh: '凸顯現代高密度城市巷戰對精準火力、步兵近戰與減少附帶傷亡的嚴苛要求。',
      techShiftEn: 'Highlighted the extreme demands of dense urban warfare and the cost of heavy firepower in civilian areas.',
      lessonZh: '即使聯軍最終收復城區，電視轉播的巷戰慘狀徹底扭轉美國國內政治意志與反戰輿論。',
      lessonEn: 'Despite retaking the city, televised urban devastation profoundly shifted domestic political will.',
      factZh: '超過八成的順化古城建築在戰火中受損，逾十萬名居民一度淪為難民。',
      factEn: 'Over 80% of Hue’s buildings were damaged or destroyed, temporarily displacing more than 100,000 civilians.'
    },
    trident_1971: {
      titleEn: 'Operation Trident (Karachi Raid)',
      dateEn: 'December 4–5, 1971',
      zh: '1971 年印巴戰爭期間，印度海軍以小型奧薩級飛彈快艇夜襲卡拉奇港，發射冥河反艦飛彈擊沉多艘巴基斯坦軍艦並引燃港口儲油槽。',
      en: 'During the 1971 Indo-Pakistani War, Indian Navy Osa-class missile boats raided Karachi at night, launching Styx anti-ship missiles that sank warships and ignited harbor fuel depots.',
      techShiftZh: '海戰史首度證明小型廉價飛彈快艇可憑超視距反艦飛彈擊毀排水量數倍的大型主力艦。',
      techShiftEn: 'First major demonstration that small missile boats could sink larger warships with standoff anti-ship missiles.',
      lessonZh: '能源基礎設施一旦在海空突襲中燃燒，其濃煙與經濟衝擊將迅速擴大為戰略癱瘓。',
      lessonEn: 'Strikes on coastal fuel infrastructure created strategic paralysis alongside severe environmental smoke.',
      factZh: '印度海軍為紀念此役，將每年 12 月 4 日定為印度海軍節。',
      factEn: 'India commemorates December 4 each year as Navy Day in remembrance of Operation Trident.'
    },
    yom_kippur: {
      titleEn: 'Yom Kippur War — Canal & Valley of Tears',
      dateEn: 'October 6–25, 1973',
      zh: '埃及與敘利亞於贖罪日同步發動突襲，利用高壓水柱沖開巴列夫防線，並以密集薩姆防空飛彈傘與單兵反戰車飛彈重創單獨突進的裝甲部隊與空軍。',
      en: 'Egypt and Syria launched a coordinated surprise offensive, breaching the Bar Lev Line while dense SAM umbrellas and man-portable ATGMs inflicted heavy losses on unsupported tanks and jets.',
      techShiftZh: '徹底終結「純坦克衝鋒」神話，確立現代步坦砲空協同與壓制敵方防空（SEAD）的絕對必要。',
      techShiftEn: 'Ended unsupported armor doctrine, proving combined-arms integration and dedicated SEAD are indispensable.',
      lessonZh: '戰後美蘇核戒備一度升至 DEFCON 3，但也直接促成 1978 年大衛營和平協議。',
      lessonEn: 'Escalation briefly reached DEFCON 3, yet the war’s shock paved the way for the 1978 Camp David Accords.',
      factZh: '埃及工兵借鏡阿斯旺水壩經驗，使用高壓水泵在數小時內便在沙堤上沖開數十道缺口。',
      factEn: 'Egyptian engineers used high-pressure water cannons to carve dozens of breaches through sand ramparts in hours.'
    },
    frequent_wind: {
      titleEn: 'Operation Frequent Wind (Saigon Evacuation)',
      dateEn: 'April 29–30, 1975',
      zh: '越戰尾聲西貢機場遭砲擊封閉後，美軍啟動史上最大規模直升機緊急撤離行動，在 24 小時內從市區與使館屋頂將逾七千名美國公民與越南平民送往海上艦隊。',
      en: 'With Saigon’s airport shelled shut at the end of the Vietnam War, US forces executed the largest helicopter evacuation in history, lifting over 7,000 people from rooftops to offshore carriers.',
      techShiftZh: '展現海上艦隊與旋翼機聯動執行大規模非戰鬥人員撤離（NEO）的極限運能。',
      techShiftEn: 'Showcased fleet-helicopter coordination for mass Non-combatant Evacuation Operations (NEO).',
      lessonZh: '撤離行動在混亂與悲情中落幕，提醒決策者制定撤退與平民保護預案的重要性。',
      lessonEn: 'The chaotic final hours underscored the necessity of early planning for civilian protection and evacuation.',
      factZh: '為騰出航母甲板空間降落載滿難民的直升機，艦員不得不將多架無人的軍用直升機推入海中。',
      factEn: 'Crews pushed empty helicopters overboard to clear carrier deck space for incoming refugee-laden aircraft.'
    },

    // CHAPTER 3: Special Ops, Anti-Ship Missiles & Late Cold War (1976–1989)
    entebbe: {
      titleEn: 'Operation Entebbe',
      dateEn: 'July 4, 1976',
      zh: '一架法航客機遭劫持至烏干達恩德培機場後，以色列特種部隊長途奔襲四千公里低空突入，僅用 90 分鐘解救百餘名人質並撤離。',
      en: 'After an Air France airliner was hijacked to Entebbe Airport in Uganda, Israeli commandos flew 4,000 km at low altitude to rescue over 100 hostages in a 90-minute night raid.',
      techShiftZh: '奠定現代長程反恐特種作戰、精密實景演練與低空突防空降的典範。',
      techShiftEn: 'Set the modern benchmark for long-range counter-terrorism hostage rescue and full-scale mission rehearsal.',
      lessonZh: '情報準確度與突襲速度是人質救援成敗的關鍵，同時也引發國際法主權邊界的長期討論。',
      lessonEn: 'Precision intelligence and speed proved decisive, while sparking enduring debate over international law.',
      factZh: '突擊隊甚至攜帶了一輛仿製烏干達總統座車的黑色賓士，以迷惑機場外圍哨兵爭取關鍵秒數。',
      factEn: 'Commandos brought a black Mercedes resembling Idi Amin’s limousine to deceive perimeter sentries.'
    },
    panjshir: {
      titleEn: 'Panjshir Valley Offensives',
      dateEn: '1980–1985',
      zh: '蘇軍多次以武裝直升機與裝甲縱隊掃蕩阿富汗險峻的潘傑希爾峽谷，卻遭遇深諳山地地形與伏擊戰術的游擊隊頑強抵抗，後期更面臨肩射防空飛彈威脅。',
      en: 'Soviet armored columns and Mi-24 gunships repeatedly swept Afghanistan’s rugged Panjshir Valley, facing resilient mountain guerrillas and eventually shoulder-fired MANPADS.',
      techShiftZh: '證明廉價便攜式紅外線防空飛彈（MANPADS）可大幅限制低空武裝直升機的行動自由。',
      techShiftEn: 'Demonstrated how low-cost MANPADS severely constrain low-altitude helicopter gunship dominance.',
      lessonZh: '重型機械化部隊若陷入缺乏在地民心支持的高山游擊戰，極易演變為消耗國力的長期泥淖。',
      lessonEn: 'Heavy mechanized forces in hostile mountain insurgencies risk protracted attrition and political exhaustion.',
      factZh: '峽谷地形狹窄陡峭，游擊隊常先炸毀縱隊首尾車輛，使整支裝甲車隊進退不得。',
      factEn: 'Guerrillas frequently disabled the lead and rear vehicles in narrow gorges, trapping entire armored columns.'
    },
    tanker_war: {
      titleEn: 'Iran–Iraq Tanker War',
      dateEn: '1984–1988',
      zh: '兩伊戰爭後期戰火蔓延至波斯灣航道，雙方以反艦飛彈、水雷與快艇襲擊油輪，引發多國海軍介入護航與掃雷以維持全球能源命脈暢通。',
      en: 'During the Iran–Iraq War, strikes on oil tankers using anti-ship missiles, mines, and fast boats threatened global energy lifelines, prompting multinational naval escorts and minesweeping.',
      techShiftZh: '突顯廉價漂雷與不對稱快艇對大型護衛艦的威脅，促使海軍強化近迫防禦與掃雷能量。',
      techShiftEn: 'Exposed large warships to cheap naval mines and fast boats, accelerating CIWS and mine-countermeasure tech.',
      lessonZh: '區域衝突一旦波及關鍵海上咽喉，將迅速衝擊全球油價與航運安全。',
      lessonEn: 'Regional conflicts spilling into maritime chokepoints rapidly ripple across global energy and trade.',
      factZh: '兩伊油輪戰期間共有超過 400 艘商船與油輪遇襲，多國油輪曾改掛美國國旗接受護航。',
      factEn: 'Over 400 merchant vessels were attacked, leading Kuwaiti tankers to reflag under US Navy escort.'
    },
    falklands: {
      titleEn: 'Falklands War (Air-Sea Battle)',
      dateEn: 'April 2 – June 14, 1982',
      zh: '阿根廷與英國圍繞南大西洋福克蘭群島（馬爾維納斯群島）展開遠洋海空決戰，阿軍以超軍旗戰機低空發射「飛魚」反艦飛彈重創英艦，英軍則憑海鷂戰機與潛艦奪回制海權。',
      en: 'Britain and Argentina fought a distant South Atlantic air-sea campaign where sea-skimming Exocet missiles sank British ships, while Sea Harriers and submarines enabled the British landing.',
      techShiftZh: '驗證掠海反艦飛彈對缺乏空中預警機（AEW）艦隊的致命威脅，以及垂直起降戰機的海上價值。',
      techShiftEn: 'Proved the lethality of sea-skimming missiles against fleets lacking AEW radar, and validated STOVL fighters.',
      lessonZh: '遠征後勤補鏈與艦隊分層防空（預警、攔截機、防空飛彈、誘餌）缺一不可。',
      lessonEn: 'Long-range expeditionary logistics and layered fleet air defense proved essential to naval survival.',
      factZh: '英軍雪菲爾號驅逐艦遇襲時，衛星通訊系統曾短暫干擾艦載防空雷達的早期預警。',
      factEn: 'HMS Sheffield’s radar warning was briefly hampered by interference from its own satellite communications.'
    },
    bekaa_valley: {
      titleEn: 'Operation Mole Cricket 19 (Bekaa Valley)',
      dateEn: 'June 9, 1982',
      zh: '以色列在黎巴嫩貝卡谷地首次將偵察無人機誘餌、強力電子戰干擾、反輻射飛彈與預警機指揮整合為一體，數小時內摧毀近二十座防空飛彈連而自身無一損失。',
      en: 'In Lebanon’s Bekaa Valley, Israel integrated decoy drones, heavy EW jamming, anti-radiation missiles, and airborne command to destroy nearly 20 SAM batteries in hours with zero losses.',
      techShiftZh: '現代「系統戰」與無人機＋電子戰＋SEAD 聯合作戰的誕生里程碑，震撼全球軍事界。',
      techShiftEn: 'A watershed milestone in integrated UAV decoy, EW jamming, and SEAD systems warfare.',
      lessonZh: '單一防空武器若缺乏機動偽裝、抗干擾通訊與體系支援，在現代電磁壓制下極其脆弱。',
      lessonEn: 'Static air defenses without mobility, electronic counter-countermeasures, and network resilience fail rapidly.',
      factZh: '以軍先派出廉價無人機模擬戰機訊號誘使雷達開機，再立即由反輻射飛彈沿電磁波精準摧毀。',
      factEn: 'Inexpensive drones mimicked fighter radar signatures to bait SAM radars into turning on before strikes.'
    },
    able_archer: {
      titleEn: 'Able Archer 83 Nuclear Scare',
      dateEn: 'November 2–11, 1983',
      zh: '北約舉行高度逼真的核指揮程序演習「優秀射手 83」，在美蘇關係冰點與情報誤判下，蘇聯一度高度警戒並將核武部隊推向戰備邊緣，幸賴雙方克制化解危機。',
      en: 'NATO’s realistic nuclear-release command exercise Able Archer 83 occurred during peak Cold War tension, briefly convincing Soviet intelligence an actual attack might be underway before restraint prevailed.',
      techShiftZh: '凸顯冷戰自動化預警系統與加密演習通訊若缺乏透明通報，極易引發系統性誤判。',
      techShiftEn: 'Revealed how automated early-warning networks and opaque exercises can trigger catastrophic miscalculation.',
      lessonZh: '透明的軍事演習通報機制與冷靜的情報複核，與武器裝備同樣關乎人類存亡。',
      lessonEn: 'Advance exercise notification and sober intelligence verification are as critical as hardware deterrence.',
      factZh: '此危機促使美蘇在 1980 年代中後期加速重啟軍控對話，最終簽署《中程核飛彈條約》。',
      factEn: 'The scare helped motivate renewed US-Soviet arms control talks, leading to the 1987 INF Treaty.'
    },

    // CHAPTER 4: High-Tech Precision Warfare & Post-Cold War (1990–2003)
    desert_storm_night1: {
      titleEn: 'Desert Storm — Opening Night',
      dateEn: 'January 17, 1991',
      zh: '波灣戰爭首夜，聯軍阿帕契武裝直升機超低空摧毀伊拉克邊境預警雷達，為 F-117 隱形戰機與戰斧巡弋飛彈開闢走廊，精準癱瘓巴格達防空與指揮網路。',
      en: 'On Desert Storm’s opening night, Apache helicopters destroyed Iraqi border early-warning radars at treetop height, opening a corridor for F-117 stealth jets and Tomahawk missiles to paralyze Baghdad’s C2.',
      techShiftZh: '正式宣告「隱形技術＋精準導引彈藥＋GPS 衛星定位」主導的資訊化戰爭時代來臨。',
      techShiftEn: 'Announced the information-age warfare era of stealth aircraft, precision-guided munitions, and GPS navigation.',
      lessonZh: '「斬盲敵軍神經中樞」能大幅縮短作戰周期，但仍須警惕基礎設施受損對平民造成的長期影響。',
      lessonEn: 'Paralyzing command networks shortened combat, yet damage to power and water grids carried civilian costs.',
      factZh: 'F-117 隱形戰機在整個波灣戰爭中僅佔聯軍機隊 2.5%，卻承擔了約 40% 的高價值戰略目標打擊。',
      factEn: 'F-117s made up just 2.5% of Coalition aircraft yet struck roughly 40% of strategic targets.'
    },
    easting_73: {
      titleEn: 'Battle of 73 Easting',
      dateEn: 'February 26, 1991',
      zh: '伊拉克南部沙漠沙塵暴漫天、肉眼能見度幾乎為零之際，美軍裝甲騎兵憑藉熱成像儀（FLIR）與 GPS 精準導航，在遠距離單方面擊毀固守沙丘的裝甲部隊。',
      en: 'In a blinding southern Iraqi sandstorm with near-zero visibility, US armored cavalry used FLIR thermal sights and GPS navigation to defeat dug-in armored formations from beyond visual range.',
      techShiftZh: '熱成像夜視儀、雷射測距與複合裝甲造就了跨世代的單向透明戰場優勢。',
      techShiftEn: 'Thermal imaging, laser rangefinders, and composite armor created a generational one-way transparency gap.',
      lessonZh: '感測器與資訊優勢往往比單純火砲口徑或裝甲厚度更能決定現代裝甲戰勝負。',
      lessonEn: 'Superior sensors and situational awareness often outweigh raw gun caliber or hull numbers.',
      factZh: '戰役名稱「73 東經」源自軍用 UTM 座標網格線，因茫茫沙漠中缺乏任何地標可供命名。',
      factEn: 'The battle took its name from a UTM map grid line because the featureless desert lacked landmarks.'
    },
    mogadishu: {
      titleEn: 'Battle of Mogadishu',
      dateEn: 'October 3–4, 1993',
      zh: '美軍特種部隊在索馬利亞摩加迪休執行高價值目標抓捕任務時，兩架黑鷹直升機遭 RPG 擊落，救援部隊被迫在極度密集的民區巷弄中苦戰一夜撤離。',
      en: 'During a raid in Mogadishu, Somalia, two US Black Hawk helicopters were downed by RPGs, forcing rescue teams into an intense overnight fight through dense civilian neighborhoods.',
      techShiftZh: '促使軍方全面重視城市低空防禦、重型防伏擊裝甲救援車與全向即時空地通訊。',
      techShiftEn: 'Drove upgrades in urban low-altitude tactics, heavy armored rescue vehicles, and real-time air-ground comms.',
      lessonZh: '電視畫面震撼美國社會並迅速動搖政治意志，直接導致美軍撤出索馬利亞並影響後續維和政策。',
      lessonEn: 'Televised casualties rapidly eroded domestic political will, reshaping 1990s peacekeeping doctrine.',
      factZh: '巴基斯坦與馬來西亞聯合國維和裝甲部隊在黎明前組建救援車隊，協助護送受困人員撤回基地。',
      factEn: 'Pakistani and Malaysian UN armored units formed the relief convoy that extracted trapped troops.'
    },
    grozny_1994: {
      titleEn: 'First Battle of Grozny',
      dateEn: 'December 31, 1994 – February 1995',
      zh: '俄軍裝甲縱隊在缺乏充分步兵掩護下貿然駛入格羅茲尼高樓林立的市區，遭隱藏於地下室與高層廢墟的反戰車小組從俯仰角盲區伏擊，蒙受慘重損失。',
      en: 'Russian armored columns drove into Grozny’s high-rise avenues without adequate infantry screens, suffering severe losses to anti-tank teams firing from basements and upper floors.',
      techShiftZh: '推動高仰角火力支援車（如 BMPT）、坦克反應裝甲普及與嚴格的都市步坦協同戰術。',
      techShiftEn: 'Spurred high-elevation fire-support vehicles, explosive reactive armor, and strict urban infantry-tank doctrine.',
      lessonZh: '主戰坦克在沒有步兵清樓掩護的廢墟巷戰中極其脆弱，而無差別砲擊則造成難以估量的平民悲劇。',
      lessonEn: 'Tanks without infantry clearing are vulnerable in ruins, while indiscriminate shelling devastated civilians.',
      factZh: '車臣守軍常採「三人獵殺小組」（RPG 射手、機槍手、狙擊手）協同伏擊，專攻坦克頂部薄弱裝甲。',
      factEn: 'Defenders used 3-person hunter-killer teams (RPG, machine gun, sniper) targeting thin top tank armor.'
    },
    allied_force: {
      titleEn: 'Operation Allied Force — Stealth vs. SAM',
      dateEn: 'March 24 – June 10, 1999',
      zh: '北約針對南斯拉夫發動 78 天空襲行動；面對壓倒性空中優勢，南軍採取低頻長波雷達短時開機、頻繁機動與大量假目標偽裝，並成功擊落一架 F-117 隱形戰機。',
      en: 'During NATO’s 78-day air campaign over Yugoslavia, Serbian air defenses used mobile low-frequency radars, brief emissions, and decoys—famously shooting down an F-117 stealth aircraft.',
      techShiftZh: '證明隱形並非絕對無敵：固定航線、打開彈艙瞬間與長波米波雷達均會暴露微弱反射訊號。',
      techShiftEn: 'Proved stealth is not invisibility: predictable flight paths, open bomb bays, and VHF radar create windows.',
      lessonZh: '純空中打擊在地形複雜與對手高度偽裝下，往往需要更長時間並伴隨誤擊平民設施的風險。',
      lessonEn: 'Air-only campaigns against camouflaged forces take longer and carry heightened risks of collateral strikes.',
      factZh: '擊落 F-117 的防空營指揮官與跳傘獲救的美軍飛官，多年後竟在和平年代成為摯友並共同拍攝紀錄片。',
      factEn: 'Years later, the SAM commander and the downed F-117 pilot became close friends and filmed a documentary.'
    },
    thunder_run: {
      titleEn: 'Baghdad Thunder Run',
      dateEn: 'April 5–7, 2003',
      zh: '伊拉克戰爭期間，美軍第 3 步兵師以重裝甲縱隊高速突穿巴格達主要幹道與防線，直取國際機場與市中心政府區，以心理震撼瓦解有組織防禦。',
      en: 'US 3rd Infantry Division armored columns executed high-speed "Thunder Runs" along Baghdad’s highways to seize the airport and city center, collapsing organized resistance.',
      techShiftZh: '結合數位化藍軍追蹤系統（Blue Force Tracker）與即時空中監控，實現高速動態戰場感知。',
      techShiftEn: 'Paired digital Blue Force Tracker situational awareness with real-time overhead ISR during urban armor thrusts.',
      lessonZh: '快速擊潰正規軍並不等於戰後治理成功，後續長年的安全真空與治安動盪帶來深重教訓。',
      lessonEn: 'Rapid conventional collapse did not guarantee post-conflict stability, leading to years of insurgency.',
      factZh: '裝甲車隊突入市中心後原定當天撤出，但現場指揮官研判敵軍防線已崩解，當機立斷就地固守。',
      factEn: 'Originally planned as a brief probe, commanders decided on the spot to stay overnight when defenses cracked.'
    },

    // CHAPTER 5: Counterinsurgency, Hybrid Warfare & Drone Dawn (2004–2020)
    fallujah: {
      titleEn: 'Second Battle of Fallujah',
      dateEn: 'November 7 – December 23, 2004',
      zh: '聯軍與伊拉克部隊在費盧傑展開二戰後美軍最激烈的都市清剿戰，運用無人偵察機、精準導引砲彈與裝甲推土機配合步兵逐棟推進。',
      en: 'Coalition and Iraqi forces fought intense house-to-house urban combat in Fallujah, combining tactical reconnaissance UAVs, precision munitions, and armored bulldozers with infantry squads.',
      techShiftZh: '小型戰術無人機普及至營連級單位，成為巷戰前線即時偵察的標準配備。',
      techShiftEn: 'Pushed small tactical reconnaissance UAVs down to battalion and company levels for urban clearing.',
      lessonZh: '在展開大型都市戰前疏散平民雖減少直接傷亡，但城市重建與社會創傷仍耗時多年。',
      lessonEn: 'Pre-battle civilian evacuation reduced direct casualties, yet urban reconstruction took many years.',
      factZh: '為避開街頭佈滿的簡易爆炸裝置（IED），步兵常以定向爆破直接打穿相鄰民宅牆壁推進。',
      factEn: 'To avoid IED-lined streets, squads frequently breached interior walls to move house to house.'
    },
    bint_jbeil: {
      titleEn: 'Battle of Bint Jbeil',
      dateEn: 'July 24 – August 14, 2006',
      zh: '2006 年黎巴嫩戰爭期間，真主黨在賓特朱拜勒構築隱蔽地下坑道網並配備現代雙串聯彈頭反戰車飛彈，與擁有重型複合裝甲的以色列部隊展開高強度混合戰。',
      en: 'In the 2006 Lebanon War, Hezbollah utilized fortified underground tunnel networks and modern tandem-warhead ATGMs in Bint Jbeil against heavily armored Israeli forces in hybrid warfare.',
      techShiftZh: '催生「主動防禦系統（APS，如戰利品系統）」成為新一代主戰坦克的必備裝備。',
      techShiftEn: 'Accelerated adoption of Active Protection Systems (APS) like Trophy to intercept incoming ATGMs.',
      lessonZh: '非國家武裝結合正規軍級反戰車飛彈、地道工事與網路媒體戰，模糊了傳統戰爭邊界。',
      lessonEn: 'Non-state actors pairing state-grade ATGMs with tunnels and media ops defined modern hybrid warfare.',
      factZh: '真主黨許多地道出入口深藏於民居與果園下方，並鋪設光纖通訊線以防範電子竊聽。',
      factEn: 'Many fortified bunkers were linked by fiber-optic cables beneath orchards to resist electronic interception.'
    },
    gulf_aden: {
      titleEn: 'Gulf of Aden Anti-Piracy Escorts',
      dateEn: '2008–2012',
      zh: '面對索馬利亞外海海盜劫船威脅國際航道，多國海軍（含美、歐、中、印、日、韓等）罕見展開跨國協同護航，以驅逐艦、直升機與特戰小艇保護全球商船。',
      en: 'To protect vital shipping lanes off Somalia, a rare coalition of navies—including US, EU, Chinese, Indian, Japanese, and Korean warships—conducted coordinated escorts and rescues.',
      techShiftZh: '展現多國海上情資共享網路（IRTC 走廊）與非致命驅離、特戰登臨解救的協同能力。',
      techShiftEn: 'Showcased multinational maritime data sharing (IRTC corridor), helicopter interdiction, and VBSS rescues.',
      lessonZh: '在非傳統安全領域，大國海軍依然能透過共同利益建立務實合作，維護全球公共財安全。',
      lessonEn: 'Even rival naval powers cooperated pragmatically to safeguard shared global maritime commons.',
      factZh: '透過國際推薦過境走廊（IRTC）與商船自我防護措施，2013 年後亞丁灣海盜成功劫船率幾乎歸零。',
      factEn: 'Through the IRTC corridor and vessel hardening, successful Gulf of Aden hijackings fell nearly to zero by 2013.'
    },
    mosul: {
      titleEn: 'Battle of Mosul',
      dateEn: 'October 2016 – July 2017',
      zh: '伊拉克安全部隊在多國聯軍支援下耗時九個月解放摩蘇爾；守軍首度大規模將市售商用四軸無人機改裝為空投炸彈平台，開創廉價無人機巷戰先河。',
      en: 'Iraqi forces supported by an international coalition fought for nine months to liberate Mosul, where defenders pioneered mass use of weaponized commercial quadcopters in dense urban terrain.',
      techShiftZh: '揭開商用改裝無人機與便攜式反無人機干擾槍對抗的序幕，徹底改變低空安全定義。',
      techShiftEn: 'Opened the era of weaponized commercial quadcopters versus handheld counter-UAS RF jammers.',
      lessonZh: '在高密度都會區清剿武裝組織時，保護被當作人盾的數十萬平民是極為艱難的人道挑戰。',
      lessonEn: 'Protecting hundreds of thousands of civilians trapped in dense urban zones posed an immense humanitarian challenge.',
      factZh: '摩蘇爾戰役後，全球主要軍隊皆緊急將反小型無人機（C-UAS）納入單兵與步兵排基礎訓練。',
      factEn: 'After Mosul, militaries worldwide rushed counter-small-UAS training and jammers to infantry platoons.'
    },
    hormuz: {
      titleEn: 'Strait of Hormuz Escort Crisis',
      dateEn: 'May – September 2019',
      zh: '2019 年波斯灣與荷姆茲海峽接連發生油輪遇襲與扣押事件，多國啟動護航與空中監視任務，在極窄水道內透過克制部署避免擦槍走火引發全面衝突。',
      en: 'Following tanker attacks and seizures in 2019, multinational naval patrols escorted shipping through the narrow Strait of Hormuz while working to prevent accidental escalation.',
      techShiftZh: '高空長航時無人偵察機（HALE UAV）與海事 AIS 衛星監控成為海上灰色地帶危機核心。',
      techShiftEn: 'High-altitude surveillance drones and satellite AIS tracking became central to maritime gray-zone crises.',
      lessonZh: '全球約五分之一海運石油經此海峽，危機控管要求在威懾護航與外交降溫間取得精細平衡。',
      lessonEn: 'With roughly a fifth of global seaborne oil transiting the strait, deterrence required careful diplomatic restraint.',
      factZh: '荷姆茲海峽最窄處僅約 39 公里，可供大型油輪通行的雙向航道各僅寬約 3 公里。',
      factEn: 'At its narrowest point the strait is 39 km wide, with shipping lanes only about 3 km wide in each direction.'
    },
    nagorno_2020: {
      titleEn: '2020 Nagorno-Karabakh Conflict — Drone Revolution',
      dateEn: 'September 27 – November 10, 2020',
      zh: '2020 年南高加索衝突中，阿塞拜疆大規模運用察打一體無人機與巡飛彈，配合誘餌機定位並系統性摧毀缺乏現代電子戰與機動防空保護的裝甲與砲兵陣地。',
      en: 'In the 2020 South Caucasus war, Azerbaijan systematically employed armed UCAVs and loitering munitions alongside decoy planes to destroy armored and artillery units lacking modern EW and SHORAD.',
      techShiftZh: '正式宣告「中低空察打無人機＋巡飛彈」對傳統無防空陸軍形成壓倒性成本交換比。',
      techShiftEn: 'Demonstrated an overwhelming cost-exchange advantage for armed UCAVs and loitering munitions against exposed armor.',
      lessonZh: '戰場影片即時傳播亦成為資訊戰核心，迫使各國重新審視陸軍野戰防空與電子偽裝。',
      lessonEn: 'Real-time drone strike footage reshaped information warfare and forced armies to rebuild mobile air defense.',
      factZh: '雙方曾將老舊的 An-2 雙翼運輸機改裝為遙控誘餌機，藉此暴露並消耗敵方防空陣地位置。',
      factEn: 'Obsolete An-2 biplanes were converted into remote-controlled decoys to expose enemy SAM positions.'
    },

    // CHAPTER 6: Contemporary EW, USVs & Multi-Domain Operations (2022–2025)
    antonov_airport: {
      titleEn: 'Battle of Antonov Airport (Hostomel)',
      dateEn: 'February 24–25, 2022',
      zh: '2022 年 2 月俄軍以大規模直升機機降奇襲基輔近郊的安東諾夫機場企圖建立重裝空運橋頭堡，烏軍則以防空火力與遠程精準砲兵封鎖跑道，成功阻止大型運輸機降落。',
      en: 'Russian helicopter air-assault troops seized Antonov Airport near Kyiv to establish an airbridge, but Ukrainian air defenses and artillery interdicted the runway, preventing heavy transport landings.',
      techShiftZh: '展示現代野戰防空與分散式精準砲兵如何快速反制孤立的垂直機降橋頭堡。',
      techShiftEn: 'Showed how mobile air defense and precision artillery can rapidly deny an isolated airborne airhead.',
      lessonZh: '控制跑道本身不足以確保空運成功，周邊砲兵射程內的制空與地面安全缺一不可。',
      lessonEn: 'Seizing a runway is futile unless surrounding artillery and MANPADS threats are neutralized.',
      factZh: '停放於該機場機棚內的全球最大貨機 An-225「夢想號」亦不幸在戰火中被毀。',
      factEn: 'The world’s largest cargo aircraft, the one-of-a-kind Antonov An-225 Mriya, was destroyed during the fighting.'
    },
    black_sea_usv: {
      titleEn: 'Black Sea Naval Drone Warfare',
      dateEn: '2022–2023',
      zh: '在幾乎沒有大型水面艦艇的情況下，烏克蘭結合岸基反艦飛彈與低成本衛星導引無人自殺艇（USV）群，迫使黑海大型艦隊大幅後撤並重開穀物海運走廊。',
      en: 'Without a major surface fleet, Ukraine paired shore-based anti-ship missiles with low-cost satellite-guided uncrewed surface vessels (USVs), pushing larger warships back and reopening grain exports.',
      techShiftZh: '低矮雷達訊號、廉價量產的無人艇群徹底改寫瀕海制海權與不對稱海戰經濟學。',
      techShiftEn: 'Low-profile, mass-produced USV swarms transformed littoral sea denial and asymmetric naval economics.',
      lessonZh: '控制制海權不再完全等同於擁有最多主力艦，讓對手無法安全航行的「海上拒止」同樣具戰略意義。',
      lessonEn: 'Sea denial no longer requires a large fleet; asymmetric unmanned systems can contest vital sea lanes.',
      factZh: '黑海穀物出口走廊的恢復對中東與非洲多國的糧食價格穩定具有直接人道影響。',
      factEn: 'Restoring Black Sea grain shipping corridors had a direct humanitarian impact on global food prices.'
    },
    ew_fpv_front: {
      titleEn: 'Minefields, EW & FPV Drone Front',
      dateEn: '2023',
      zh: '2023 年東歐前線演變為極高密度的雷區、全頻譜電子戰干擾與廉價 FPV 無人機的拉鋸戰，單一裝甲突擊在透明戰場與無人機群下寸步難行。',
      en: 'The 2023 Eastern European front evolved into dense minefields, full-spectrum electronic warfare, and pervasive FPV drones, making traditional armored breakthroughs extraordinarily costly.',
      techShiftZh: '電子戰（EW）從輔助支援躍升為決定前線生死的基礎設施，並催生光纖線控抗干擾無人機。',
      techShiftEn: 'Electronic warfare became a frontline survival necessity, even spurring jam-proof fiber-optic drones.',
      lessonZh: '當偵察與打擊成本急劇下降，戰場趨向「全時透明」，傳統集中兵力突擊面臨空前挑戰。',
      lessonEn: 'Cheap ubiquitous sensors and strikes create a transparent battlefield where massing armor is rapidly punished.',
      factZh: '一架數百美元的 FPV 無人機若能突破電子戰干擾，便足以癱瘓價值數百萬美元的裝甲車輛。',
      factEn: 'A few-hundred-dollar FPV drone bypassing EW jamming can immobilize a multi-million-dollar armored vehicle.'
    },
    red_sea_aegis: {
      titleEn: 'Red Sea Aegis Air Defense Operations',
      dateEn: '2024',
      zh: '2024 年紅海與曼德海峽商船頻遭反艦彈道飛彈與長程無人機襲擊，多國神盾驅逐艦構築多層防空反導傘進行高強度實戰攔截，守護亞歐航運大動脈。',
      en: 'In 2024, multinational Aegis destroyers conducted sustained real-world air and missile defense in the Red Sea to shield commercial shipping from drones and anti-ship ballistic missiles.',
      techShiftZh: '首度大規模實戰驗證海基反艦彈道飛彈攔截，同時凸顯高價防空飛彈對抗廉價無人機的成本難題。',
      techShiftEn: 'Validated naval anti-ship ballistic missile defense while exposing the cost asymmetry of intercepting cheap drones.',
      lessonZh: '未來艦隊防空正加速整合定向能雷射與低成本攔截彈，以維持長期護航的可持續性。',
      lessonEn: 'Navies are accelerating directed-energy lasers and lower-cost interceptors for sustainable maritime defense.',
      factZh: '紅海危機導致大量貨櫃輪改道非洲好望角，單趟航程增加約 10 至 14 天。',
      factEn: 'Rerouting container ships around the Cape of Good Hope added roughly 10 to 14 days per voyage.'
    },
    highland_standoff: {
      titleEn: 'High-Altitude Border De-escalation',
      dateEn: 'Contemporary Era',
      zh: '在海拔逾四千公尺的稀薄空氣高原邊境，重型裝甲與直升機效能大幅受限；各方透過搶佔制高點觀察哨、後勤道路建設與高層外交談判建立緩衝區以防範核大國誤判升級。',
      en: 'Along borderlands above 4,000 meters where thin air limits armor and helicopters, rival forces pair ridgeline positioning with diplomatic disengagement talks to establish buffer zones and prevent escalation.',
      techShiftZh: '高海拔無人後勤機、輕型山地坦克與衛星即時邊境監測成為高原對峙新常態。',
      techShiftEn: 'High-altitude cargo drones, light mountain tanks, and persistent satellite monitoring define highland standoffs.',
      lessonZh: '透過設立雙方脫離接觸緩衝區與熱線機制，可有效控管邊境摩擦避免演變為全面危機。',
      lessonEn: 'Mutually verified buffer zones and military-to-military hotlines are vital to preventing border escalation.',
      factZh: '海拔 4,500 公尺以上大氣含氧量不足海平面六成，傳統戰機載彈量與引擎推力皆明顯下降。',
      factEn: 'Above 4,500 meters, air density drops sharply, cutting aircraft payload capacity and engine performance.'
    },
    multidomain_2025: {
      titleEn: '2025 Multi-Domain Combined-Arms Capstone',
      dateEn: '2025 Strategic Simulation',
      zh: '綜合二戰後八十年軍事科技演變的終極推演：陸、海、空、電磁與資訊五維聯動，玩家須整合電子戰壓制、SEAD 破防、特戰標定、遠程精準火力與輿論控管達成目標。',
      en: 'A capstone synthesis of eight decades of modern warfare: land, sea, air, electromagnetic, and information domains operating in concert—requiring EW, SEAD, laser designation, standoff fire, and restraint.',
      techShiftZh: '「感測器到射手（Sensor-to-Shooter）」跨軍種數位殺傷鏈成為 21 世紀聯合作戰核心。',
      techShiftEn: 'Cross-service "Sensor-to-Shooter" digital kill chains form the backbone of 21st-century joint operations.',
      lessonZh: '科技越先進，誤判代價越高；唯有兼顧精準戰術、平民保護與危機控管，方能守住和平底線。',
      lessonEn: 'Greater technological reach raises the stakes of miscalculation; precision must pair with restraint and diplomacy.',
      factZh: '現代多域作戰強調「以資訊節點取代兵力堆砌」，一個聯動 2 AP 組合往往勝過數倍單一兵種。',
      factEn: 'Modern multi-domain doctrine prioritizes networked sensor-shooter combos over sheer numerical mass.'
    },

    // 6 TACTICAL TEACHING PUZZLES
    pz_combo_2ap: {
      titleEn: 'Tactical Drill 01: 2 AP Laser Designation Combo',
      dateEn: 'Doctrine Training',
      zh: '現代戰爭不再是單兵衝鋒！本關訓練 2 AP 聯動核心：第 1 AP 移動特種部隊靠近敵方指揮中心並自動雷射標定，第 2 AP 立即由後方多管火箭發動全圖精準斬首！',
      en: 'Master the 2 AP Combined-Arms Turn: spend 1 AP to move Special Forces adjacent to the enemy HQ for automatic Laser Designation, then spend your 2nd AP to fire HIMARS across the entire map!',
      techShiftZh: '特戰前觀雷射標定 ＋ 遠程精準火箭（Sensor-to-Shooter）是現代聯合作戰最強連招。',
      techShiftEn: 'Forward Special Forces laser designation paired with standoff precision rockets defines modern kill chains.',
      lessonZh: '善用同一回合 2 AP 讓兩支不同兵種接力協作，可跨越射程限制精準破局。',
      lessonEn: 'Chaining two different units within a single 2 AP turn unlocks decisive range-independent combos.',
      factZh: '被雷射標定的目標不僅可被全圖精準打擊，還會自動無視 2 HP 複合裝甲保護！',
      factEn: 'A laser-designated target can be struck from anywhere on the board AND ignores 2 HP composite armor!'
    },
    pz_sead_sam: {
      titleEn: 'Tactical Drill 02: SEAD Wild Weasel vs. SAM Dome',
      dateEn: 'Doctrine Training',
      zh: '敵方機動防空飛彈（SAM）投射紅色禁飛圈，直升機貿然飛入會遭自動攔截擊落！先用免疫首次攔截的 SEAD 反輻射戰機拆毀 SAM，再派直升機安全機降奪點。',
      en: 'An active SAM battery projects a red No-Fly Zone that shoots down helicopters on sight. Use your SEAD Wild Weasel (immune to first interception) to destroy the SAM, then fly your Gunship in!',
      techShiftZh: 'SEAD（壓制敵方防空）是現代空地一體戰中一切空中機降與精準轟炸的前提。',
      techShiftEn: 'SEAD (Suppression of Enemy Air Defenses) is the prerequisite for every modern air assault.',
      lessonZh: '永遠先觀察棋盤上的紅色防空圈，清盲雷達後再投入昂貴旋翼機或無人機。',
      lessonEn: 'Always check red SAM radar domes before committing helicopters or unstealthed aircraft.',
      factZh: '美軍反輻射戰機暱稱「野鼬鼠（Wild Weasel）」，座右銘為「最先進去，最後出來（YGBSM）」。',
      factEn: 'US SEAD crews are nicknamed "Wild Weasels," tasked with entering SAM envelopes first to clear the sky.'
    },
    pz_atgm_armor: {
      titleEn: 'Tactical Drill 03: Piercing 2 HP Composite Armor',
      dateEn: 'Doctrine Training',
      zh: '現代主戰坦克擁有 2 HP 複合裝甲（藍盾標記），一般單位攻擊僅能剝離護甲而無法立刻摧毀；使用 ATGM 反戰車飛彈組發動破甲直擊，一擊貫穿清除威脅！',
      en: 'Modern MBTs carry 2 HP Composite Armor (blue shield) that shrugs off normal first hits. Use your ATGM team’s armor-piercing standoff missile to penetrate and destroy the tank in one shot!',
      techShiftZh: '串聯裝藥反戰車飛彈（如標槍／拖式）讓輕步兵得以正面抗衡數十噸重的主戰坦克。',
      techShiftEn: 'Tandem-warhead ATGMs empower small infantry teams to defeat 60-ton main battle tanks.',
      lessonZh: '面對重甲目標，除了 ATGM 破甲，亦可利用無人機、雷射標定或兩支友軍相鄰夾擊一舉擊破。',
      lessonEn: 'Heavy armor can be pierced instantly by ATGMs, UCAVs, laser designation, or flanking with 2+ adjacent units.',
      factZh: '現代頂攻型反戰車飛彈會先向上爬升再垂直俯衝，專打坦克最薄弱的砲塔頂部裝甲。',
      factEn: 'Top-attack ATGMs loft upward and dive onto a tank’s thinnest top turret armor.'
    },
    pz_ew_drone: {
      titleEn: 'Tactical Drill 04: Electronic Warfare vs. Drone Swarm',
      dateEn: 'Doctrine Training',
      zh: '敵方察打無人機（UCAV）正逼近我方指揮中心與裝甲！將電子戰干擾車（EW）推進至距離無人機 2 格內，紫藍干擾場將立刻癱瘓其攻擊並在回合末令其失聯墜毀。',
      en: 'Enemy UCAVs are closing in on your HQ! Advance your EW Jammer within 2 tiles of the drones: its purple jamming field blocks drone attacks and causes them to lose link and crash at turn end.',
      techShiftZh: '電子戰干擾場不僅能癱瘓無人機，還能同步關閉敵方 SAM 防空雷達與遠程鎖定能力。',
      techShiftEn: 'EW jamming simultaneously grounds enemy drones, blinds enemy SAM domes, and blocks precision locks.',
      lessonZh: '現代戰場的制電磁權與制空權同等重要，保護好己方電子戰車能救下整條防線。',
      lessonEn: 'Electromagnetic superiority is as decisive as air superiority—protect your EW assets.',
      factZh: '現代前線常在戰車頂部加裝多頻段電子干擾天線，形成隨行移動的「電子穹頂」。',
      factEn: 'Frontline vehicles increasingly mount multi-band RF jammers to create mobile electronic domes.'
    },
    pz_tunnel_ambush: {
      titleEn: 'Tactical Drill 05: Subterranean Tunnel Envelopment',
      dateEn: 'Doctrine Training',
      zh: '正面防線佈滿雷區與重甲碉堡，強攻徒增傷亡！將游擊隊或特種部隊移上地下坑道口（T），即可花費 1 AP 瞬間穿越地底至另一端空置坑道口，直插敵後指揮部！',
      en: 'Frontal minefields and bunkers block a direct assault. Move your Guerrilla or Special Forces onto a Tunnel tile (T), then spend 1 AP to teleport to any open Tunnel exit behind enemy lines!',
      techShiftZh: '地下坑道網路讓輕裝步兵得以規避衛星監控與重砲封鎖，達成出其不意的戰術繞後。',
      techShiftEn: 'Subterranean tunnel networks let light forces bypass overhead surveillance and fortified fronts.',
      lessonZh: '防守方亦應派兵佔領或封鎖己方後方的坑道口，否則隨時可能遭特戰滲透斬首。',
      lessonEn: 'Defenders must guard rear tunnel exits—an unoccupied T tile is an open door behind your lines.',
      factZh: '從越南古芝地道到中東地下工事，地下空間始終是不對稱作戰的核心機動走廊。',
      factEn: 'From Vietnam’s Cu Chi tunnels to modern bunkers, subterranean routes remain key asymmetric corridors.'
    },
    pz_cuba_brink: {
      titleEn: 'Tactical Drill 06: Nuclear Brinkmanship & Quarantine',
      dateEn: 'Doctrine Training',
      zh: '危機控管教學（DEFCON 2 開局）：敵方飛彈貨輪正駛向目標區，**嚴禁開火擊沉（將直接觸發 DEFCON 1 核戰共輸）**！請以兩艘神盾驅逐艦包圍卡位（相鄰 ≥ 2 艘），迫使其無傷折返！',
      en: 'Brinkmanship Drill (DEFCON 2): An enemy missile freighter approaches. DO NOT fire on it (triggers DEFCON 1 MAD!). Move two Aegis destroyers adjacent to quarantine and force it to turn back!',
      techShiftZh: '危機控管關卡考驗的是「威懾卡位」而非暴力清場，真實還原冷戰核邊緣博弈。',
      techShiftEn: 'Brinkmanship missions reward non-lethal deterrence positioning over firepower, modeling Cold War crisis control.',
      lessonZh: '當 DEFCON 逼近紅線時，克制開火、運用包圍隔離與外交施壓才是真正的勝利之道。',
      lessonEn: 'Near DEFCON 1, fire discipline and non-lethal quarantine achieve strategic goals without catastrophe.',
      factZh: '1962 年甘迺迪刻意使用「隔離（Quarantine）」而非「封鎖（Blockade）」一詞，因後者在國際法上等同宣戰。',
      factEn: 'Kennedy chose the legal term "quarantine" over "blockade," because a formal blockade is an act of war.'
    }
  };

  global.MODERN_EDU = MODERN_EDU;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MODERN_EDU };
  }
})(typeof window !== 'undefined' ? window : globalThis);
