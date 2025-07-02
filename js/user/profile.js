// 用户个人信息管理/微信绑定 JS骨架
// 假定API: GET /api/user/profile, POST /api/user/profile, POST /api/user/bind_wechat, POST /api/user/unbind_wechat

document.addEventListener('DOMContentLoaded', function() {
  // 1. 加载用户信息
  fetch('/api/user/profile').then(r=>r.json()).then(data=>{
    document.querySelector('input[name=username]').value = data.username || '';
    document.querySelector('input[name=nickname]').value = data.nickname || '';
    // 微信状态
    if(data.wechat_bound) {
      document.querySelector('.wechat-status-text').textContent = '已绑定';
      document.getElementById('bindWechatBtn').classList.add('hidden');
      document.getElementById('unbindWechatBtn').classList.remove('hidden');
    } else {
      document.querySelector('.wechat-status-text').textContent = '未绑定';
      document.getElementById('bindWechatBtn').classList.remove('hidden');
      document.getElementById('unbindWechatBtn').classList.add('hidden');
    }
  });

  // 2. 保存信息
  document.getElementById('profileForm').onsubmit = function(e) {
    e.preventDefault();
    fetch('/api/user/profile', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        nickname: this.nickname.value,
        new_password: this.new_password.value
      })
    }).then(r=>r.json()).then(data=>{
      alert(data.success ? '保存成功' : data.msg);
    });
  };

  // 3. 微信绑定/解绑
  document.getElementById('bindWechatBtn').onclick = function() {
    fetch('/api/user/bind_wechat', {method:'POST'}).then(r=>r.json()).then(data=>{
      alert(data.success ? '绑定成功' : data.msg);
      location.reload();
    });
  };
  document.getElementById('unbindWechatBtn').onclick = function() {
    fetch('/api/user/unbind_wechat', {method:'POST'}).then(r=>r.json()).then(data=>{
      alert(data.success ? '解绑成功' : data.msg);
      location.reload();
    });
  };
});
