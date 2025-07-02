// 登录
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').onsubmit = function (e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        apiRequest('/api/login', 'POST', { username, password }).then(res => {
            if (res.success) {
                // 存储用户信息，包括id、role、username、token（如有）
                const userObj = {
                    id: res.id,
                    username: username,
                    role: res.role
                };
                if (res.token) userObj.token = res.token;
                localStorage.setItem('user', JSON.stringify(userObj));
                // 登录后根据角色跳转
                if (res.role === 'admin') {
                    window.location.href = '/admin.html';
                } else {
                    window.location.href = '/dashboard.html';
                }
            } else {
                document.getElementById('loginMsg').innerText = res.msg;
            }
        }).catch(err => {
            document.getElementById('loginMsg').innerText = '登录请求失败，请检查网络或稍后再试';
        });
    }
}

// 注册
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').onsubmit = function (e) {
        e.preventDefault();
        const username = document.getElementById('reg_username').value;
        const password = document.getElementById('reg_password').value;
        apiRequest('/api/register', 'POST', { username, password }).then(res => {
            if (res.success) {
                document.getElementById('registerMsg').innerText = '注册成功，请登录！';
                setTimeout(() => window.location.href = 'login.html', 1000);
            } else {
                document.getElementById('registerMsg').innerText = res.msg;
            }
        });
    }
}
// 用户信息显示/退出
if (document.getElementById('userInfo')) {
    let userStr = localStorage.getItem('user');
    let user = {};
    try {
        if (!userStr || typeof userStr !== 'string') throw new Error('empty');
        user = JSON.parse(userStr);
        if (!user || typeof user !== 'object') throw new Error('not object');
    } catch (e) {
        user = {};
        localStorage.removeItem('user');
    }
    // 只要user有username和token就认为已登录
    if (user && user.username && user.token) {
        document.getElementById('userInfo').innerText = `当前用户：${user.username}`;
    } else {
        window.location.href = '/login.html';
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = '/login.html';
}
