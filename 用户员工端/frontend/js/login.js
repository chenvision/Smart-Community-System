// 登录页支持微信OAuth和普通登录，保存token和role到localStorage

document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        window.location.href = '/admin.html';
    } else {
        alert(data.msg || '登录失败');
    }
});

// 微信OAuth登录回调时，token会在URL参数中
window.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
        localStorage.setItem('token', token);
        // 可选：拉取用户信息，保存role
        fetch('/api/userinfo', {
            headers: { 'Authorization': token }
        }).then(r => r.json()).then(data => {
            if (data.success) {
                localStorage.setItem('role', data.user.role);
                window.location.href = '/admin.html';
            }
        });
    }
});
