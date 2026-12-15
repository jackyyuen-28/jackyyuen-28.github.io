# Gemini Web 批次生圖指南（零 Antigravity Token 消耗方案）

這份指令專為你的 **Google AI Pro 網頁版 Gemini（開啟「電腦」模式 + 內建 Nano Banana 生圖）** 設計，完全對齊你原本做 *King of Poets* 時的批次生產與 ZIP 匯出管線。

---

## 一、為什麼這樣拆最省 Token 又不會糊成一團？
1. **角色立繪嚴禁烤死發光特效**：所有電漿、GFP 光環、DNA 雙螺旋光效全部交由本專案的 `js/vfx-registry.js` 在前端獨立圖層即時疊加，徹底解決舊版「兩個人靠近打架時特效糊成一團」的問題。
2. **純綠幕 `#00FF00` + 粗黑美漫墨線（Comic-Ink）**：與 *King of Poets* 同等級的街機張力，配合實驗室藍圖高對比色調，去背邊緣極度銳利，無黑邊殘留。
3. **本機 `scripts/build_pack_assets.py` 自動切片與腳底對齊**：生圖完成後放進 `incoming/bio-b01/`，跑一次 Python 腳本自動完成「512×512 頭像裁切 + 2×2 動作去背去溢色 + 86% 統一身高與腳底基準線鎖定 + 1280×720 舞台規格化 + QA 總覽檢查圖」。

---

## 二、直接貼給 Gemini Web（電腦模式）的批次生圖 Prompt

你可以開一個新對話（或接續電腦模式），將以下整段貼給 **Gemini 網頁版**，讓它分批產出並直接打包下載：

```text
我正在重製《King of Scientists：生命密碼爭霸戰》（遺傳學、生物化學、生科技術、合成生物學主題），需要你開啟「電腦」模式，使用 Nano Banana 幫我批次產生 Batch 1（12 位科學家，共 36 張圖），並整理成標準目錄結構打包為 `kos-bio-b01-incoming.zip` 讓我下載。

【統一美術風格聖經（Style Bible）】
- 整體畫風：SNK / NeoGeo 街機格鬥立繪風格，銳利粗黑漫畫墨線（bold black comic-ink outlines）、高對比賽璐珞硬邊上色（cel-shaded graphic novel style），風格接近《King of Poets》但色調偏向「生物實驗室藍圖 × 霓虹科技（實驗室白袍搭配電漿青、GFP螢光綠、琥珀金或洋紅點綴）」。
- 嚴格禁止事項（Character Sprites 必守）：
  1. 戰鬥動作圖（2x2 拼圖）必須使用「純亮綠色純色背景 (#00FF00 solid green screen)」，不可有棋盤格、漸層、文字、格線或地面陰影。
  2. 人物身上與周圍「嚴禁畫出任何發光光環、粒子特效、雷射或霧氣」（特效會由遊戲引擎另外疊加）。
  3. 四個動作必須完全落在各自的 2x2 象限內，雙腳完整不被裁切、手部道具不可跨格重疊。

【Batch 1 規格與 12 位科學家清單】
每位科學家請產生 3 張圖：
(A) `portraits/<id>.png` (1:1, 512x512)：半身特寫頭像，深藍實驗室微光背景，神情堅毅自信、無切邊。
(B) `sprites_raw/<id>.png` (1:1, 1024x1024, 2x2 四格動作圖)：純 #00FF00 綠幕背景，全身含鞋底完整入鏡、面向右側：
    - 左上：預備格鬥站姿（Idle）
    - 右上：快速輕攻擊出招（Light）
    - 左下：強力重攻擊揮擊（Heavy）
    - 右下：必殺發動英姿（Super，手舉代表性科學器物，不可畫特效光）
(C) `stages_raw/<stageId>.jpg` (16:9, 1280x720)：無人像的寬景格鬥舞台背景，地面保留下方 18% 平整空間讓角色站立。

12 位科學家與舞台 ID 對照表：
1. `mendel` / `mendel_greenhouse` — 孟德爾（修士服外罩園藝圍裙、手持豌豆莢與雜交筆記）／布爾諾修道院豌豆溫室
2. `franklin` / `franklin_xray` — 羅莎琳·富蘭克林（英倫復古實驗白袍、手持第51號X光繞射底片框）／國王學院X光繞射暗房
3. `mcclintock` / `mcclintock_maize` — 芭芭拉·麥克林托克（實驗襯衫與圓框眼鏡、手持斑點玉米穗）／冷泉港玉米實驗田
4. `tsien` / `tsien_gfp_lab` — 錢永鍵（現代實驗白袍、手持裝著翠綠與彩虹液體的玻璃燒瓶）／聖地牙哥螢光蛋白暗室
5. `sanger` / `sanger_gel_lab` — 弗雷德里克·桑格（經典劍橋學者白袍、手持微量吸管與電泳膠板）／劍橋電泳定序實驗室
6. `kariko` / `kariko_mrna_lab` — 卡塔琳·考里科（白袍、手持透明脂質球體模型與核酸卷軸）／核糖核酸奈米微脂體潔淨室
7. `mullis` / `mullis_pcr_lab` — 凱利·穆利斯（不羈墨鏡配實驗夾克、手持熱循環試管架）／熱循環 PCR 分子擴增艙
8. `yamanaka` / `yamanaka_stem_lab` — 山中伸彌（無塵實驗服、手持培養皿與四枚基因標記儀器）／京都 iPSC 幹細胞無塵室
9. `berg` / `berg_recombinant_lab` — 保羅·伯格（教授白袍、手持環狀分子剪切工具）／史丹佛重組 DNA 分子工作站
10. `doudna` / `doudna_crispr_lab` — 珍妮佛·道納（俐落現代生科女傑白袍、雙手持科幻機械基因剪刀）／柏克萊 CRISPR 編輯核心室
11. `arnold` / `arnold_evo_lab` — 法蘭西絲·阿諾德（工裝風格實驗袍、手持高通量96孔微盤）／加州理工定向演化篩選室
12. `venter` / `venter_synthia_lab` — 克雷格·文特爾（深色科技夾克配實驗護目鏡、手持全息基因合成平板）／全自動合成基因組生物工廠

請先確認清單後，先產出第 1–4 位（mendel, franklin, mcclintock, tsien）的 12 張圖並展示預覽，通過後我再讓你繼續第 5–8 位與第 9–12 位，最後全部打包成 `kos-bio-b01-incoming.zip`（目錄結構：`portraits/`, `sprites_raw/`, `stages_raw/`）。
```

---

## 三、收到 ZIP 後在本機一鍵處理（0 Token）

1. 將下載的 ZIP 解壓縮放到專案的 `incoming/bio-b01/` 資料夾（確保裡面有 `portraits/`、`sprites_raw/`、`stages_raw/`）。
2. 在專案根目錄執行：
   ```powershell
   python scripts/build_pack_assets.py --batch bio-b01
   node scripts/validate.mjs --strict-assets --bump
   ```
3. 檢查自動生成的 `qa/overview-bio-b01.png` 確認去背與身高對齊無誤後，用 GitHub Desktop Commit & Push 即可！
