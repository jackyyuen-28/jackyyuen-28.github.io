# Protected Features — `future-rail-empire`

Do **NOT** overwrite `index.html` blindly with upstream patch ZIPs. Always preserve these verified features and hooks:

1. **Portal Return Link**: `← 作品總覽` (`../`) in both splash screen and top HUD header.
2. **Bilingual Switcher UI**: `data-fre-lang="zh"` / `data-fre-lang="en"` (`中文 / EN`) buttons in splash screen and header.
3. **Lossless Bilingual Engine**: `BILINGUAL (ZH / EN) UI LAYER` (`WeakMap`-backed text/attribute translation synced with `?lang=en|zh` and `localStorage`).
4. **273-City Single World Map**: `<script src="packs/world_global_map_pack.js?v=19"></script>`.
5. **Geo-Exact Painted Atlas Hook (V11)**: `window.drawV11GeoExactAtlas` inside `drawMap()`.
6. **Regional Quick-Jump Helper (V19)**: `window.__RAIL_API.focusLatLng(lat, lng, zoom)`.
7. **55x Max Zoom Cap (V19)**: `Math.min(55.0, mapCamera.scale ...)` (prevents overlapping HK/Shenzhen/Japan stations).
8. **Lightweight World Coastline (V9.5)**: `world-atlas@2/countries-110m.json` (do not regress to `50m`).
9. **60fps GPU Optimizations (V9.5)**:
   - DPR cap in `resizeCanvases()`: `Math.min(window.devicePixelRatio || 1, 1.5)`
   - Conditional `drawCabAndMarey(dt)` based on `state.activeTab === 'cab'` or `#v8-cab-pip` expansion.

## Legacy Asset Retention
- Keep `assets/v22/`, `assets/enc/`, `assets/foods/`, `assets/v24/`, `assets/v26/`, `assets/operator/`, `assets/stations/`, `assets/station_modules/`, `assets/districts/`, `assets/maps/`, `assets/buildings/`, `assets/trains/`, `assets/ekiben/`, `assets/postcards/`, `assets/backdrops/`, and `assets/bonus/` intact.
- Individual V16–V46 JS/CSS files are kept in `assets/` as backup until V47.3 is fully verified in live browsers.
