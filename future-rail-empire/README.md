# 🚄 歐亞鐵道調度局 V7（Eurasia Rail Dispatch V7）

一款面向鐵道迷與策略模擬玩家的網頁版高速鐵路與 600 km/h 超導磁浮調度模擬遊戲，收錄 **114 張專屬藝術素材**、**66 座未來與文明特色地標建築**，並採用 **引擎與資料分離架構**，方便日後隨時擴充全球各地區與文明車站。

## 一鍵部署至 GitHub Pages
1. 將本資料夾所有檔案（包含 `index.html`、`assets/`、`packs/`）直接上傳至 GitHub Repository 根目錄。
2. 於 GitHub Repo 開啟 **Settings → Pages → Deploy from a branch (`main` / `/root`)**。
3. 數十秒後即可透過 `https://<你的帳號>.github.io/<Repo名稱>/` 直接遊玩。

## 內建 114 張完整藝術素材
- `assets/trains/`（11 款列車側面圖）
- `assets/backdrops/`（10 款駕駛室視差車窗景觀）
- `assets/postcards/`（9 張鐵道攝影明信片）
- `assets/ekiben/`（12 款車站限定名物駅弁）
- `assets/bonus/`（主視覺封面、透明去背駕駛室擋風玻璃 `cab_frame.png`、TOD Lv.1–3、鐵道博物館展廳）
- `assets/buildings/`（66 座等距微縮建築：13 未來車站、10 未來奇觀、10 文明地標、12 鐵道工程、10 TOD 商業、11 生態極境）

## 日後零浪費 Token 擴充全球城市與文明車站
- **新增建築**：把 512×512 `.webp` 放進 `assets/buildings/`，在 `assets/rail_buildings_data.js` 末尾補一行資料即可自動出現在「🏗️地標」分頁與建造系統。
- **新增世界大區**：參考 `packs/world_pack_template.js` 建立獨立小檔並在 `index.html` 引入一行 `<script>`，無須修改主引擎。
