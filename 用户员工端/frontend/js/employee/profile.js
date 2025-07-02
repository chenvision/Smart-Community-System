// 员工端个人中心JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工个人中心页面加载完成');

    // 检查登录状态
    if (!checkEmployeeLogin()) {
        return;
    }

    // 初始化个人中心页面
    initProfilePage();

    // 加载个人信息
    loadProfileInfo();

    // 绑定表单提交事件
    bindFormEvents();
});

// 检查员工登录状态
function checkEmployeeLogin() {
    const employee = JSON.parse(localStorage.getItem('employee') || '{}');
    if (!employee.token || !employee.id) {
        // 未登录，跳转到登录页面
        console.log('员工未登录，跳转到登录页面');
        window.location.href = '/employee/login.html';
        return false;
    }
    console.log('员工已登录:', employee.username);
    return true;
}

// 初始化个人中心页面
function initProfilePage() {
    // 设置员工信息
    const employeeAvatar = document.getElementById('employeeAvatar');
    if (employeeAvatar) {
        employeeAvatar.textContent = '👤';
        employeeAvatar.title = '员工头像';
    }
}

// 加载个人信息
function loadProfileInfo() {
    // 模拟员工个人信息
    const employeeInfo = {
        username: 'EMP001',
        realname: '张三',
        phone: '13800138001',
        email: 'zhangsan@company.com',
        department: '技术部',
        position: '软件工程师',
        join_date: '2023-01-15'
    };
    
    // 填充表单数据
    const form = document.getElementById('profileForm');
    if (form) {
        const usernameInput = form.querySelector('input[name="username"]');
        const realnameInput = form.querySelector('input[name="realname"]');
        
        if (usernameInput) usernameInput.value = employeeInfo.username;
        if (realnameInput) realnameInput.value = employeeInfo.realname;
    }
    
    // 添加更多个人信息显示
    addProfileDetails(employeeInfo);
}

// 添加个人信息详情
function addProfileDetails(employeeInfo) {
    const profileSection = document.querySelector('.profile-section');
    if (!profileSection) return;
    
    // 在表单前添加个人信息展示
    const infoDiv = document.createElement('div');
    infoDiv.className = 'employee-info';
    infoDiv.innerHTML = `
        <div class="info-card">
            <h3>基本信息</h3>
            <div class="info-grid">
                <div class="info-item">
                    <label>工号:</label>
                    <span>${employeeInfo.username}</span>
                </div>
                <div class="info-item">
                    <label>姓名:</label>
                    <span>${employeeInfo.realname}</span>
                </div>
                <div class="info-item">
                    <label>手机号:</label>
                    <span>${employeeInfo.phone}</span>
                </div>
                <div class="info-item">
                    <label>邮箱:</label>
                    <span>${employeeInfo.email}</span>
                </div>
                <div class="info-item">
                    <label>部门:</label>
                    <span>${employeeInfo.department}</span>
                </div>
                <div class="info-item">
                    <label>职位:</label>
                    <span>${employeeInfo.position}</span>
                </div>
                <div class="info-item">
                    <label>入职日期:</label>
                    <span>${employeeInfo.join_date}</span>
                </div>
            </div>
        </div>
    `;
    
    // 插入到h2后面
    const h2 = profileSection.querySelector('h2');
    if (h2) {
        h2.insertAdjacentElement('afterend', infoDiv);
    }
    
    // 添加样式
    addProfileStyles();
}

// 绑定表单事件
function bindFormEvents() {
    const form = document.getElementById('profileForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            updateProfile();
        });
    }
}

// 更新个人信息
function updateProfile() {
    const form = document.getElementById('profileForm');
    if (!form) return;
    
    const formData = new FormData(form);
    const updateData = {
        realname: formData.get('realname'),
        new_password: formData.get('new_password')
    };
    
    // 验证数据
    if (!updateData.realname.trim()) {
        alert('姓名不能为空');
        return;
    }
    
    if (updateData.new_password && updateData.new_password.length < 6) {
        alert('新密码长度不能少于6位');
        return;
    }
    
    // 模拟API调用
    console.log('更新个人信息:', updateData);
    
    // 显示成功消息
    showMessage('个人信息更新成功！', 'success');
    
    // 清空密码字段
    const passwordInput = form.querySelector('input[name="new_password"]');
    if (passwordInput) {
        passwordInput.value = '';
    }
}

// 显示消息
function showMessage(message, type = 'info') {
    // 创建消息元素
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    // 添加到页面顶部
    document.body.insertBefore(messageDiv, document.body.firstChild);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 3000);
}

// 添加个人中心样式
function addProfileStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .employee-info {
            margin: 20px 0;
        }
        
        .info-card {
            background: #fff;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-bottom: 20px;
        }
        
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }
        
        .info-item {
            display: flex;
            align-items: center;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
        }
        
        .info-item label {
            font-weight: bold;
            margin-right: 10px;
            min-width: 80px;
            color: #495057;
        }
        
        .info-item span {
            color: #212529;
        }
        
        #profileForm {
            background: #fff;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        #profileForm label {
            display: block;
            margin: 15px 0;
            font-weight: bold;
        }
        
        #profileForm input {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            margin-top: 5px;
        }
        
        #profileForm button {
            background: #007bff;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 15px;
        }
        
        #profileForm button:hover {
            background: #0056b3;
        }
        
        .message {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        }
        
        .message-success {
            background: #28a745;
        }
        
        .message-error {
            background: #dc3545;
        }
        
        .message-info {
            background: #17a2b8;
        }
        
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
    `;
    
    document.head.appendChild(style);
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        // 清除所有可能的员工登录信息
        localStorage.removeItem('employee');
        localStorage.removeItem('employee_token');
        localStorage.removeItem('employee_info');
        localStorage.removeItem('employee_username');
        window.location.href = 'login.html';
    }
}

// 绑定退出按钮事件
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
});
