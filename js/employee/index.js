// 员工端主页面JavaScript
console.log('员工端主页面加载完成');

// 页面初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工端页面DOM加载完成');
    
    // 检查登录状态
    checkLoginStatus();
    
    // 初始化页面功能
    initializePage();
});

// 检查登录状态
function checkLoginStatus() {
    const token = localStorage.getItem('employee_token');
    const username = localStorage.getItem('employee_username');
    
    if (!token || !username) {
        // 未登录，跳转到登录页面
        window.location.href = '/employee/login.html';
        return false;
    }
    
    // 显示用户信息
    const userInfo = document.getElementById('userInfo');
    if (userInfo) {
        userInfo.textContent = `欢迎，${username}`;
    }
    
    return true;
}

// 初始化页面
function initializePage() {
    console.log('初始化员工端页面功能');
    
    // 绑定退出登录事件
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // 加载员工数据
    loadEmployeeData();
}

// 加载员工数据
function loadEmployeeData() {
    // 这里可以添加加载员工相关数据的逻辑
    console.log('加载员工数据');
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        // 清除所有可能的员工登录信息
        localStorage.removeItem('employee');
        localStorage.removeItem('employee_token');
        localStorage.removeItem('employee_info');
        localStorage.removeItem('employee_username');
        window.location.href = '/employee/login.html';
    }
}

// 导航功能
function navigateTo(page) {
    console.log('导航到页面:', page);
    // 这里可以添加页面导航逻辑
}

// 工具函数
function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // 这里可以添加消息显示逻辑
}

// 格式化日期
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('zh-CN');
}

// 格式化时间
function formatDateTime(datetime) {
    if (!datetime) return '';
    const d = new Date(datetime);
    return d.toLocaleString('zh-CN');
}
