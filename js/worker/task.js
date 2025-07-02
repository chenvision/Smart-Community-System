// 修理工任务中心/推送/反馈 JS骨架
// 假定API: GET /api/worker/tasks, POST /api/worker/task/<id>/accept, POST /api/worker/task/<id>/reject, POST /api/worker/task/<id>/feedback

document.addEventListener('DOMContentLoaded', function() {
  // 1. 加载任务列表
  fetch('/api/worker/tasks').then(r=>r.json()).then(data=>{
    let list = document.getElementById('taskList');
    if(list) list.innerHTML = (data.tasks||[]).map(t=>`<li>${t.item} - ${t.status}</li>`).join('');
  });
  // 2. 新任务推送弹窗（WebSocket）
  let ws = new WebSocket('ws://localhost:5000/ws/new_task');
  ws.onmessage = function(e) {
    let data = JSON.parse(e.data);
    let popup = document.getElementById('newTaskPopup');
    popup.classList.remove('hidden');
    document.getElementById('newTaskInfo').textContent = data.item;
    document.getElementById('acceptTaskBtn').onclick = function() {
      fetch(`/api/worker/task/${data.id}/accept`,{method:'POST'}).then(()=>location.reload());
    };
    document.getElementById('rejectTaskBtn').onclick = function() {
      fetch(`/api/worker/task/${data.id}/reject`,{method:'POST'}).then(()=>location.reload());
    };
    document.getElementById('closePopupBtn').onclick = function() {
      popup.classList.add('hidden');
    };
  };
  // 3. 反馈/图片上传/签字
  document.getElementById('taskDetail')?.addEventListener('submit', function(e) {
    e.preventDefault();
    let formData = new FormData(this);
    fetch('/api/worker/task/feedback', {
      method: 'POST',
      body: formData
    }).then(r=>r.json()).then(data=>{
      alert(data.success ? '反馈提交成功' : data.msg);
    });
  });
});
