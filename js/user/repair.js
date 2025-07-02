// 用户报修功能 JS骨架
// 假定API: POST /api/repair, GET /api/repair/list, GET /api/repair/<id>

document.addEventListener('DOMContentLoaded', function() {
  // 1. 报修申请
  document.getElementById('repairForm').onsubmit = function(e) {
    e.preventDefault();
    let formData = new FormData(this);
    fetch('/api/repair', {
      method: 'POST',
      body: formData
    }).then(r=>r.json()).then(data=>{
      alert(data.success ? '提交成功' : data.msg);
      if(data.success) location.reload();
    });
  };

  // 2. 加载报修进度
  fetch('/api/repair/list').then(r=>r.json()).then(data=>{
    // 假定返回 {repairs:[{id, item, status, ...}]}
    let records = data.repairs || [];
    let list = document.getElementById('repairHistoryList');
    if(list) list.innerHTML = records.map(r=>`<li>${r.item} - ${r.status}</li>`).join('');
    // 进度条
    if(records.length && document.getElementById('repairProgressBar')) {
      let s = records[0].status;
      let idx = ['已提交','处理中','已完成'].indexOf(s);
      document.getElementById('repairProgressBar').innerHTML = `<div class='progress-bar'><div class='progress-indicator' style='width:${(idx+1)/3*100}%'></div></div>`;
    }
  });
});
