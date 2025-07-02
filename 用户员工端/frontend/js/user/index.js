// 用户端主页JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('用户端主页加载完成');
    
    // 引入API函数
    const script = document.createElement('script');
    script.src = '/user/js/api.js';
    document.head.appendChild(script);
    
    script.onload = function() {
        initUserDashboard();
        loadDashboardData();
    };
});

// 初始化用户工作台
function initUserDashboard() {
    // 检查用户登录状态
    checkUserLogin();
    
    // 设置用户信息
    const userAvatar = document.getElementById('userAvatar');
    if (userAvatar) {
        userAvatar.textContent = '👤';
        userAvatar.title = '用户头像';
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

// 检查用户登录状态
function checkUserLogin() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.token) {
        // 未登录，跳转到登录页面
        window.location.href = '/user/login.html';
        return;
    }
    
    // 显示用户信息
    const welcomeText = document.querySelector('h1');
    if (welcomeText && user.username) {
        welcomeText.textContent = `欢迎，${user.username}！`;
    }
}

// 加载仪表板数据
async function loadDashboardData() {
    try {
        // 热门活动和我的报修功能已移除
        // 用户可直接通过导航栏访问相关页面
        console.log('仪表板数据加载完成');
    } catch (error) {
        console.error('加载仪表板数据失败:', error);
    }
}

// 公告预览功能已移除 - 用户可直接访问公告页面查看
// 原公告预览代码已注释，如需恢复可取消注释

/*
// 加载公告预览
async function loadNoticePreview() {
    try {
        const result = await apiRequest('/api/announcements', 'GET');

        if (result && result.success) {
            // 处理不同的数据格式
            const announcements = result.data || result.announcements || [];
            if (announcements.length > 0) {
                // 显示最新的3条公告
                const latestNotices = announcements.slice(0, 3);
                displayNoticePreview(latestNotices);
            }
        }
    } catch (error) {
        console.error('加载公告预览失败:', error);
    }
}

// 显示公告预览
function displayNoticePreview(notices) {
    const noticeSection = document.querySelector('.notice-preview');
    if (!noticeSection) {
        // 如果没有公告预览区域，创建一个
        const main = document.querySelector('main');
        const section = document.createElement('section');
        section.className = 'notice-preview';
        section.innerHTML = `
            <h3>最新公告</h3>
            <ul id="noticePreviewList"></ul>
            <a href="/user/notice.html" class="view-more">查看更多 →</a>
        `;
        main.appendChild(section);
    }

    const noticeList = document.getElementById('noticePreviewList');
    if (noticeList) {
        noticeList.innerHTML = notices.map(notice => `
            <li>
                <span class="notice-title">${notice.title}</span>
                <span class="notice-date">${notice.date || notice.created_at}</span>
            </li>
        `).join('');
    }
}
*/

// 热门活动预览功能已移除 - 用户可直接访问活动页面查看
// 原活动预览代码已注释，如需恢复可取消注释

/*
// 加载活动预览
async function loadActivityPreview() {
    try {
        const result = await apiRequest('/api/activities', 'GET');

        if (result && result.success) {
            // 处理不同的数据格式
            const activities = result.data || result.activities || [];
            if (activities.length > 0) {
                // 显示最新的3个活动
                const latestActivities = activities.slice(0, 3);
                displayActivityPreview(latestActivities);
            }
        }
    } catch (error) {
        console.error('加载活动预览失败:', error);
    }
}

// 显示活动预览
function displayActivityPreview(activities) {
    const activitySection = document.querySelector('.activity-preview');
    if (!activitySection) {
        // 如果没有活动预览区域，创建一个
        const main = document.querySelector('main');
        const section = document.createElement('section');
        section.className = 'activity-preview';
        section.innerHTML = `
            <h3>热门活动</h3>
            <ul id="activityPreviewList"></ul>
            <a href="/user/activity.html" class="view-more">查看更多 →</a>
        `;
        main.appendChild(section);
    }

    const activityList = document.getElementById('activityPreviewList');
    if (activityList) {
        activityList.innerHTML = activities.map(activity => `
            <li>
                <span class="activity-title">${activity.title}</span>
                <span class="activity-status">${activity.status || '进行中'}</span>
            </li>
        `).join('');
    }
}
*/

// 我的报修状态功能已移除 - 用户可直接访问报修页面查看
// 原报修状态代码已注释，如需恢复可取消注释

/*
// 加载报修状态
async function loadRepairStatus() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (!user.id) {
            console.log('用户未登录，跳过加载报修状态');
            return;
        }

        const result = await apiRequest(`/api/repairs?user_id=${user.id}`, 'GET');

        if (result && result.success && result.data) {
            displayRepairStatus(result.data);
        } else {
            console.log('暂无报修数据或API返回错误');
            displayRepairStatus([]);
        }
    } catch (error) {
        console.error('加载报修状态失败:', error);
        // 显示空状态，不影响页面其他功能
        displayRepairStatus([]);
    }
}

// 显示报修状态
function displayRepairStatus(repairs) {
    const repairSection = document.querySelector('.repair-status');
    if (!repairSection) {
        // 如果没有报修状态区域，创建一个
        const main = document.querySelector('main');
        const section = document.createElement('section');
        section.className = 'repair-status';
        section.innerHTML = `
            <h3>我的报修</h3>
            <div id="repairStatusList"></div>
            <a href="/user/repair.html" class="view-more">提交新报修 →</a>
        `;
        main.appendChild(section);
    }

    const repairList = document.getElementById('repairStatusList');
    if (repairList) {
        if (repairs.length === 0) {
            repairList.innerHTML = '<p>暂无报修记录</p>';
        } else {
            // 显示最近的报修记录
            const recentRepairs = repairs.slice(0, 3);
            repairList.innerHTML = recentRepairs.map(repair => `
                <div class="repair-item">
                    <span class="repair-desc">${repair.description}</span>
                    <span class="repair-status status-${repair.status}">${repair.status}</span>
                </div>
            `).join('');
        }
    }
}
*/

// 退出登录
function logout() {
    localStorage.removeItem('user');
    window.location.href = '/user/login.html';
}

// 全局函数，供HTML调用
window.logout = logout;
