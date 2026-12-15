# THE KING OF SCIENTISTS · 生命密碼爭霸戰 (Bio-Genesis)

以 **遺傳學、生物化學、生科技術、合成生物學** 為核心的街機格鬥 × 科學教育遊戲。參考 `king-of-poets` 模組化架構重新打造，將「人物動作立繪」與「科學原理透明特效」徹底分離，並內建 **🧬 生命科學殿堂 (Bio-Codex)**（研究檔案、互動測驗、科學演化時間軸）。

## 專案目錄結構
- `index.html` / `css/style.css`: 響應式 1280×720 街機外殼、工具列、安全邊界觸控面板與殿堂彈窗
- `js/pack-loader.js`: 模組化資料包註冊系統 (`BioRegistry`)，支援隨時擴充 `pack-bio-b02.js`
- `js/data/packs/pack-bio-b01.js`: Batch 1 12 位生科先驅、12 個實驗室舞台與 4 組 3v3 實驗室聯動加成
- `js/data/quiz-bank.js`: 16 題生技原理選擇題庫與詳細解析
- `js/engine.js`: 核心 1280×720 格鬥引擎（1v1、3v3 KOF、1P Arcade、Endless Lab、2P Local VS、Paradigm Clash 範式對撞）
- `js/vfx-registry.js`: 獨立透明特效層（GFP 彩虹光譜、CRISPR 雙股切割、PCR 指數熱循環、Photo 51 X 光繞射等）
- `js/sprites.js` / `js/stages.js` / `js/audio.js` / `js/edu-hub.js`
- `scripts/build_pack_assets.py`: 本機零 Token 自動切圖、綠幕去背、86% 身高與腳底基準線對齊管線
- `scripts/validate.mjs`: 資料包結構檢查與快取版本號更新 (`--bump` / `--strict-assets`)
- `docs/GEMINI_WEB_ASSET_PROMPT.md`: 貼給 Google AI Pro 網頁版 Gemini 的批次生圖指令

## 本機執行與驗證
1. 用任何靜態伺服器預覽（或直接用瀏覽器開啟 `index.html`）：
   ```powershell
   python -m http.server 8080
   ```
2. 驗證資料包與語法：
   ```powershell
   node scripts/validate.mjs
   ```
3. 匯入 Gemini Web 生成的圖片（見 `docs/GEMINI_WEB_ASSET_PROMPT.md`）：
   ```powershell
   python scripts/build_pack_assets.py --batch bio-b01
   node scripts/validate.mjs --strict-assets --bump
   ```
4. 確認無誤後，直接將此資料夾設為或複製到你的 GitHub Repo，透過 **GitHub Desktop** Commit & Push 即可更新 GitHub Pages。
