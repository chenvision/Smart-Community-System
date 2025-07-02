// 订单进度与通知 JS骨架
// 假定API: GET /api/order/<id>/status, WebSocket ws://.../order_status

document.addEventListener('DOMContentLoaded', function() {
  let orderId = (new URLSearchParams(location.search)).get('id');
  // 1. 拉取订单状态
  fetch(`/api/order/${orderId}/status`).then(r=>r.json()).then(data=>{
    // 更新进度条、状态、地图等
    let idx = ['已提交','处理中','已完成'].indexOf(data.status);
    document.querySelector('.progress-indicator').style.width = ((idx+1)/3*100)+'%';
    document.getElementById('orderStatusDetail').textContent = data.detail;
    document.getElementById('orderNotify').textContent = data.notify;
  });
  // 2. WebSocket 实时推送
  let ws = new WebSocket(`ws://localhost:5000/ws/order_status/${orderId}`);
  ws.onmessage = function(e) {
    let data = JSON.parse(e.data);
    document.getElementById('orderStatusDetail').textContent = data.detail;
    document.getElementById('orderNotify').textContent = data.notify;
    let idx = ['已提交','处理中','已完成'].indexOf(data.status);
    document.querySelector('.progress-indicator').style.width = ((idx+1)/3*100)+'%';
  };
});
