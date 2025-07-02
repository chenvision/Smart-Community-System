// 员工端登录功能
document.addEventListener('DOMContentLoaded', function() {
    // 引入API函数
    const script = document.createElement('script');
    script.src = '/employee/js/api.js';
    document.head.appendChild(script);

    script.onload = function() {
        initEmployeeLogin();
    };
});

function initEmployeeLogin() {
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(e.target);
            const username = formData.get('username');
            const password = formData.get('password');
            
            try {
                const result = await apiRequest('/api/login', 'POST', { username, password });
                
                if (result.success) {
                    // 检查是否为员工角色
                    if (result.role === 'employee' || result.role === 'admin') {
                        // 保存员工信息
                        const employeeInfo = {
                            id: result.id,
                            username: result.username,
                            role: result.role,
                            token: result.token
                        };
                        localStorage.setItem('employee', JSON.stringify(employeeInfo));
                        
                        showMessage('登录成功！正在跳转...', 'success');
                        
                        setTimeout(() => {
                            window.location.href = '/employee/index.html';
                        }, 1000);
                    } else {
                        showMessage('您没有员工权限', 'error');
                    }
                } else {
                    showMessage(result.msg || '登录失败', 'error');
                }
            } catch (error) {
                showMessage('网络错误，请稍后重试', 'error');
                console.error('Employee login error:', error);
            }
        });
    }
    
    // 检查是否已登录
    checkEmployeeLogin();
}

function checkEmployeeLogin() {
    const employee = JSON.parse(localStorage.getItem('employee') || '{}');
    if (employee.token && window.location.pathname.includes('login.html')) {
        // 已登录，跳转到主页
        window.location.href = 'index.html';
    }
}

function showMessage(message, type = 'info') {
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
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}
