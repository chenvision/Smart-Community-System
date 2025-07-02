// 修理工地图与自动位置上报 JS骨架
// 假定API: POST /api/worker/location, WebSocket ws://.../worker_location

document.addEventListener('DOMContentLoaded', function() {
  // 1. 自动定时上报位置
  setInterval(function() {
    // 假定获取当前位置（可用浏览器 geolocation）
    navigator.geolocation.getCurrentPosition(function(pos) {
      fetch('/api/worker/location', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({lat: pos.coords.latitude, lng: pos.coords.longitude})
      });
      document.getElementById('locationReportStatus').textContent = '已上报：'+pos.coords.latitude+','+pos.coords.longitude;
    });
  }, 10000); // 每10秒上报一次
  // 2. WebSocket监听轨迹
  let ws = new WebSocket('ws://localhost:5000/ws/worker_location');
  ws.onmessage = function(e) {
    let data = JSON.parse(e.data);
    // 可在地图上动态显示轨迹
  };
});
