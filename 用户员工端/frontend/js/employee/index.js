// 员工端主页JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工端主页加载完成');

    // 检查登录状态
    if (!checkEmployeeLogin()) {
        return;
    }

    // 初始化页面
    initEmployeeDashboard();

    // 公告预览功能已移除 - 员工可直接通过导航栏访问公告页面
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

// 初始化员工工作台
function initEmployeeDashboard() {
    // 设置员工信息
    const employeeAvatar = document.getElementById('employeeAvatar');
    if (employeeAvatar) {
        employeeAvatar.textContent = '👤';
        employeeAvatar.title = '员工头像';
    }
    
    // 添加卡片点击效果
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('click', function(e) {
            // 添加点击动画效果
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
}

// 公告预览功能已移除 - 员工可直接通过导航栏访问公告页面
// 原公告预览代码已注释，如需恢复可取消注释

/*
// 加载公告预览
async function loadNoticePreview() {
    const noticePreview = document.getElementById('noticePreview');
    if (!noticePreview) return;

    try {
        // 调用真实API获取公告数据
        const response = await fetch('http://localhost:5000/api/announcements');
        const data = await response.json();

        let notices = [];
        if (data.success && data.announcements) {
            // 取前3条公告
            notices = data.announcements.slice(0, 3).map(announcement => ({
                id: announcement.id,
                title: announcement.title,
                date: announcement.publish_date || announcement.created_at || '2024-07-01'
            }));
        } else {
            // 如果API调用失败，使用模拟数据
            notices = [
                { id: 1, title: '关于调整工作时间的通知', date: '2024-07-01' },
                { id: 2, title: '员工培训安排', date: '2024-06-30' },
                { id: 3, title: '月度绩效考核说明', date: '2024-06-29' }
            ];
        }

        // 清空现有内容
        noticePreview.innerHTML = '';

        // 添加公告列表
        notices.forEach(notice => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="notice-title">${notice.title}</span>
                <span class="notice-date">${notice.date}</span>
            `;
            li.style.cssText = `
                display: flex;
                justify-content: space-between;
                padding: 8px 0;
                border-bottom: 1px solid #eee;
                cursor: pointer;
            `;

            li.addEventListener('click', () => {
                alert(`查看公告：${notice.title}`);
            });

            noticePreview.appendChild(li);
        });

    } catch (error) {
        console.error('加载公告失败:', error);
        // 出错时显示默认消息
        noticePreview.innerHTML = '<li style="padding: 8px 0; color: #999;">暂无公告</li>';
    }
}
*/

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        // 清除所有可能的员工登录信息
        localStorage.removeItem('employee');
        localStorage.removeItem('employee_token');
        localStorage.removeItem('employee_info');
        localStorage.removeItem('employee_username');

        // 跳转到登录页面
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
