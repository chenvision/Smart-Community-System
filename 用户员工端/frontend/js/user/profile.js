// 用户个人信息管理/微信绑定 JS骨架
// 假定API: GET /api/user/profile, POST /api/user/profile, POST /api/user/bind_wechat, POST /api/user/unbind_wechat

document.addEventListener('DOMContentLoaded', function() {
  // 1. 加载用户信息
  const userStr = localStorage.getItem('user');
  console.log('localStorage中的用户信息:', userStr);

  const user = JSON.parse(userStr || '{}');
  console.log('解析后的用户信息:', user);

  if (!user.id) {
    console.log('用户未登录，跳转到登录页面');
    alert('请先登录');
    window.location.href = '/user/login.html';
    return;
  }

  console.log('用户已登录，用户ID:', user.id);

  const apiUrl = `/api/user/profile?user_id=${user.id}`;
  console.log('调用API:', apiUrl);

  fetch(apiUrl).then(response => {
    console.log('API响应状态:', response.status);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  }).then(result=>{
    console.log('API返回结果:', result);
    if (result.success) {
      const data = result.data;
      const usernameInput = document.querySelector('input[name=username]');
      const nicknameInput = document.querySelector('input[name=nickname]');

      if (usernameInput) usernameInput.value = data.username || '';
      if (nicknameInput) nicknameInput.value = data.nickname || '';

      // 微信状态
      const wechatStatusText = document.querySelector('.wechat-status-text');
      const bindWechatBtn = document.getElementById('bindWechatBtn');
      const unbindWechatBtn = document.getElementById('unbindWechatBtn');

      if (wechatStatusText) {
        wechatStatusText.textContent = data.wechat_bound ? '已绑定' : '未绑定';
      }

      if (bindWechatBtn && unbindWechatBtn) {
        if(data.wechat_bound) {
          bindWechatBtn.classList.add('hidden');
          unbindWechatBtn.classList.remove('hidden');
        } else {
          bindWechatBtn.classList.remove('hidden');
          unbindWechatBtn.classList.add('hidden');
        }
      }
    } else {
      console.error('API返回错误:', result.msg);
      alert('加载用户信息失败: ' + (result.msg || '未知错误'));
    }
  }).catch(error => {
    console.error('加载用户信息失败:', error);
    if (error.message.includes('401')) {
      alert('登录已过期，请重新登录');
      localStorage.removeItem('user');
      window.location.href = '/user/login.html';
    } else {
      alert('网络错误，请稍后重试: ' + error.message);
    }
  });

  // 2. 保存信息
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.onsubmit = function(e) {
      e.preventDefault();
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      if (!user.id) {
        alert('请先登录');
        return;
      }

      const formData = {
        user_id: user.id,
        username: this.username ? this.username.value : '',
        nickname: this.nickname ? this.nickname.value : ''
      };

      // 如果有新密码，添加到请求中
      if (this.new_password && this.new_password.value) {
        formData.new_password = this.new_password.value;
      }

      fetch('/api/user/profile', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formData)
      }).then(r=>r.json()).then(result=>{
        alert(result.success ? '保存成功' : (result.msg || '保存失败'));
        if (result.success) {
          // 更新localStorage中的用户信息
          if (result.data) {
            const updatedUser = {...user, ...result.data};
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        }
      }).catch(error => {
        console.error('保存失败:', error);
        alert('网络错误，请稍后重试');
      });
    };
  }

  // 3. 微信绑定/解绑
  const bindWechatBtn = document.getElementById('bindWechatBtn');
  const unbindWechatBtn = document.getElementById('unbindWechatBtn');

  if (bindWechatBtn) {
    bindWechatBtn.onclick = function() {
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      if (!user.id) {
        alert('请先登录');
        return;
      }

      fetch('/api/user/bind_wechat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({user_id: user.id})
      }).then(r=>r.json()).then(result=>{
        alert(result.success ? '绑定成功' : (result.msg || '绑定失败'));
        if (result.success) {
          location.reload();
        }
      }).catch(error => {
        console.error('绑定失败:', error);
        alert('网络错误，请稍后重试');
      });
    };
  }

  if (unbindWechatBtn) {
    unbindWechatBtn.onclick = function() {
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      if (!user.id) {
        alert('请先登录');
        return;
      }

      fetch('/api/user/unbind_wechat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({user_id: user.id})
      }).then(r=>r.json()).then(result=>{
        alert(result.success ? '解绑成功' : (result.msg || '解绑失败'));
        if (result.success) {
          location.reload();
        }
      }).catch(error => {
        console.error('解绑失败:', error);
        alert('网络错误，请稍后重试');
      });
    };
  }
});
