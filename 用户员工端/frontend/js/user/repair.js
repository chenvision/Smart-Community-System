// 用户报修功能 JS骨架
// 假定API: POST /api/repair, GET /api/repair/list, GET /api/repair/<id>

document.addEventListener('DOMContentLoaded', function() {
  // 1. 报修申请
  const repairForm = document.getElementById('repairForm');
  if(repairForm) {
    repairForm.onsubmit = function(e) {
      e.preventDefault();
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.id) {
        alert('请先登录');
        window.location.href = '/user/login.html';
        return;
      }

      const formData = new FormData(this);
      const description = formData.get('desc');

      if (!description || description.trim() === '') {
        alert('请填写报修描述');
        return;
      }

      fetch('/api/repairs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.id,
          description: description.trim(),
          property_id: 1
        })
      }).then(r=>r.json()).then(data=>{
        alert(data.success ? '提交成功' : (data.msg || '提交失败'));
        if(data.success) location.reload();
      }).catch(error => {
        console.error('提交报修失败:', error);
        alert('网络错误，请稍后重试');
      });
    };
  }

  // 2. 加载报修进度
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.id) {
    fetch(`/api/repairs?user_id=${user.id}`).then(r=>r.json()).then(data=>{
      // 处理API返回的数据格式
      let records = data.data || data.repairs || [];
      let list = document.getElementById('repairHistoryList');
      if(list) {
        if(records.length === 0) {
          list.innerHTML = '<li>暂无报修记录</li>';
        } else {
          list.innerHTML = records.map(r=>`<li>${r.description} - ${r.status}</li>`).join('');
        }
      }
      // 进度条
      if(records.length && document.getElementById('repairProgressBar')) {
        let s = records[0].status;
        let idx = ['待处理','处理中','已完成'].indexOf(s);
        if(idx >= 0) {
          document.getElementById('repairProgressBar').innerHTML = `<div class='progress-bar'><div class='progress-indicator' style='width:${(idx+1)/3*100}%'></div></div>`;
        }
      }
    }).catch(error => {
      console.error('加载报修记录失败:', error);
      let list = document.getElementById('repairHistoryList');
      if(list) list.innerHTML = '<li>加载失败，请稍后重试</li>';
    });
  }
});
