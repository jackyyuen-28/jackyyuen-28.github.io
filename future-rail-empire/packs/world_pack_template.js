/**
 * 歐亞鐵道調度局 V7 · 全球地區與文明外掛範本 (Zero-Token Expansion Pack)
 * -------------------------------------------------------------------------
 * 日後想新增「中東絲路」、「美洲大陸」、「非洲高鐵」或任何文明主題地圖時：
 * 1. 複製本檔並改名為例如 packs/region_silk_road.js
 * 2. 在 index.html 的 <!-- V7 EXTERNAL MODULAR DATA --> 下方加一行：
 *    <script src="packs/region_silk_road.js"></script>
 * 3. 無需修改 index.html 主引擎，開啟遊戲即自動在頂部地圖列出現新地區！
 */

(function () {
  // 範例（取消註解即可掛載新建築或新地區）：
  /*
  window.RAIL_PENDING_REGIONS = window.RAIL_PENDING_REGIONS || [];
  window.RAIL_PENDING_REGIONS.push({
    id: 'mena',
    config: {
      name: '中東絲路高鐵網',
      shortName: '絲路',
      startCash: 6000,
      bounds: { minLon: 28, maxLon: 58, minLat: 20, maxLat: 42 },
      cities: [
        { id: 'ist', name: '伊斯坦堡', lon: 28.97, lat: 41.01, pop: 155, platforms: 8, ekiben: '土耳其烤肉果仁蜜餅盒', hub: true },
        { id: 'cai', name: '開羅', lon: 31.23, lat: 30.04, pop: 210, platforms: 8, ekiben: '尼羅河香料烤餅餐盒', hub: true },
        { id: 'ruh', name: '利雅德', lon: 46.67, lat: 24.71, pop: 85, platforms: 6, ekiben: '阿拉伯藏紅花烤羊飯盒', hub: false },
        { id: 'dxb', name: '杜拜', lon: 55.27, lat: 25.20, pop: 95, platforms: 8, ekiben: '沙漠椰棗海灣風味餐盒', hub: true }
      ],
      starterTracks: [['ruh', 'dxb', 'highspeed', 'standard']],
      rival: { name: '海灣私鐵集團', tracks: [['ist', 'cai', 'double', 'standard']], leaseFee: 18, buyCost: 1400 },
      postcards: [],
      contracts: []
    }
  });
  */
})();
