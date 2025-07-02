// 用户端登录功能
document.addEventListener('DOMContentLoaded', function() {
    // 引入API函数
    const script = document.createElement('script');
    script.src = '/user/js/api.js';
    document.head.appendChild(script);
    
    // 等待API脚本加载完成
    script.onload = function() {
        initLoginForms();
    };
});

function initLoginForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const resetForm = document.getElementById('resetForm');
    
    // 登录表单提交
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const username = formData.get('username');
        const password = formData.get('password');
        
        try {
            const result = await apiRequest('/api/login', 'POST', { username, password });
            
            if (result.success) {
                // 保存用户信息
                const userInfo = {
                    id: result.id,
                    username: result.username,
                    role: result.role,
                    token: result.token
                };
                localStorage.setItem('user', JSON.stringify(userInfo));
                
                // 显示成功消息
                showMessage('登录成功！正在跳转...', 'success');
                
                // 根据角色跳转
                setTimeout(() => {
                    if (result.role === 'admin') {
                        window.location.href = '/admin.html';
                    } else if (result.role === 'employee') {
                        window.location.href = '/employee/index.html';
                    } else {
                        window.location.href = '/user/index.html';
                    }
                }, 1000);
            } else {
                showMessage(result.msg || '登录失败', 'error');
            }
        } catch (error) {
            showMessage('网络错误，请稍后重试', 'error');
            console.error('Login error:', error);
        }
    });
    
    // 注册表单提交
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const username = formData.get('reg_username');
        const password = formData.get('reg_password');
        const password2 = formData.get('reg_password2');
        
        if (password !== password2) {
            showMessage('两次输入的密码不一致', 'error');
            return;
        }
        
        try {
            const result = await apiRequest('/api/register', 'POST', { 
                username, 
                password, 
                role: 'user' 
            });
            
            if (result.success) {
                showMessage('注册成功！请登录', 'success');
                showLoginForm();
            } else {
                showMessage(result.msg || '注册失败', 'error');
            }
        } catch (error) {
            showMessage('网络错误，请稍后重试', 'error');
            console.error('Register error:', error);
        }
    });
    
    // 重置密码表单提交
    resetForm.addEventListener('submit', function(e) {
        e.preventDefault();
        showMessage('密码重置功能暂未开放', 'info');
    });
    
    // 表单切换
    document.getElementById('showRegister').addEventListener('click', function(e) {
        e.preventDefault();
        showRegisterForm();
    });
    
    document.getElementById('showReset').addEventListener('click', function(e) {
        e.preventDefault();
        showResetForm();
    });
    
    document.getElementById('backToLogin').addEventListener('click', function(e) {
        e.preventDefault();
        showLoginForm();
    });
    
    document.getElementById('backToLogin2').addEventListener('click', function(e) {
        e.preventDefault();
        showLoginForm();
    });
    
    // 微信登录（模拟）
    document.getElementById('wechatLogin').addEventListener('click', function() {
        showMessage('微信登录功能暂未开放', 'info');
    });
}

function showLoginForm() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('resetForm').classList.add('hidden');
}

function showRegisterForm() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('resetForm').classList.add('hidden');
}

function showResetForm() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('resetForm').classList.remove('hidden');
}

function showMessage(message, type = 'info') {
    // 创建消息提示
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    // 设置背景色
    switch(type) {
        case 'success':
            messageDiv.style.backgroundColor = '#28a745';
            break;
        case 'error':
            messageDiv.style.backgroundColor = '#dc3545';
            break;
        case 'info':
            messageDiv.style.backgroundColor = '#17a2b8';
            break;
        default:
            messageDiv.style.backgroundColor = '#6c757d';
    }
    
    document.body.appendChild(messageDiv);
    
    // 3秒后自动移除
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    .hidden {
        display: none !important;
    }
`;
document.head.appendChild(style);
