// 地图与修理工实时定位 JS骨架
// 假定API: GET /api/community/map, GET /api/worker/locations, WebSocket ws://.../worker_location

document.addEventListener('DOMContentLoaded', function() {
  // 1. 加载社区地图、物业、已加盟信息
  fetch('/api/community/map').then(r=>r.json()).then(data=>{
    // 用第三方地图SDK渲染 data.points
    document.getElementById('communityMap').textContent = '[地图数据加载完成，可集成SDK]';
  });
  // 2. 修理工实时位置
  fetch('/api/worker/locations').then(r=>r.json()).then(data=>{
    document.getElementById('workerRealtimeLocation').textContent = JSON.stringify(data.locations);
  });
  // 3. WebSocket 实时轨迹
  let ws = new WebSocket('ws://localhost:5000/ws/worker_location');
  ws.onmessage = function(e) {
    let data = JSON.parse(e.data);
    document.getElementById('workerRealtimeLocation').textContent = JSON.stringify(data.locations);
  };
});
