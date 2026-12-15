# Gemini Web 批次生圖指南（零 Antigravity Token 消耗方案）

這份指令專為 **Google AI Pro 網頁版 Gemini（開啟「電腦」模式 + 內建 Nano Banana 生圖）** 設計，完全對齊 *King of Poets* 的批次生產與 ZIP 匯出管線。

---

## 一、美術規範（光明潔白生物醫藥／合成生物學實驗室風格）
1. **角色立繪嚴禁烤死發光特效**：所有光束、GFP 光環、DNA 雙螺旋與全屏大招特效全部交由 `js/vfx-registry.js` 獨立圖層疊加。
2. **純綠幕 `#00FF00` + 粗黑美漫墨線（Comic-Ink）**：乾淨賽璐珞著色，潔白實驗袍與俐落護目鏡/精密器物，去背邊緣極度銳利。
3. **未來擴充舞台（Batch 2+）請採用「光明潔白、高採光、玻璃與不鏽鋼無塵室／生醫實驗室」光線**（避免陰暗或花花綠綠的霓虹夜店感）。

---

## 二、直接貼給 Gemini Web（電腦模式）的 Batch 2+ 範本

```text
請幫我為《King of Scientists》製作下一批科學家角色資產包（Batch X），使用「電腦」模式 + Nano Banana 產圖並用 Python (Pillow) 後製打包為 `kos-bio-bXX-assets.zip`（內含 `portraits/*.jpg` 512x512、`sprites/*.png` 1024x1024 透明去背 2x2 且 86% 身高腳底對齊、`stages/*.jpg` 1280x720）。

【畫風要求】
- 人物立繪：SNK 街機美漫粗黑墨線 + 乾淨賽璐珞著色，純 #00FF00 綠幕背景，不可有任何光環特效、陰影或切邊。
- 頭像：明亮潔白生醫實驗室淺色背景、半身自信特寫、無切邊。
- 舞台背景（16:9 1280x720）：光明、潔白、通透的現代合成生物學／生物醫學無塵實驗室風格（潔白實驗檯、玻璃器皿、自然採光或柔白 LED 照明，地面保留下方 18% 平整空間供角色站立，避免雜亂深黑或花花綠綠霓虹）。
```

---

## 三、收到 ZIP 後在本機更新流程
1. 將 ZIP 解壓放入 `assets/`（`portraits/`、`sprites/`、`stages/`）。
2. 執行檢查與快取更新：
   ```powershell
   node scripts/validate.mjs --strict-assets --bump
   ```
3. 用 GitHub Desktop Commit & Push 即可！
