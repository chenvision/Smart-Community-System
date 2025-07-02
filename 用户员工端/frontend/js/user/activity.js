// 用户端活动页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('用户端活动页面加载完成');

    initActivityPage();
    loadActivities();
});

// 初始化活动页面
function initActivityPage() {
    // 检查用户登录状态
    checkUserLogin();
    
    // 设置用户信息
    const userAvatar = document.getElementById('userAvatar');
    if (userAvatar) {
        userAvatar.textContent = '👤';
        userAvatar.title = '用户头像';
    }
}

// 检查用户登录状态
function checkUserLogin() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.token) {
        // 临时设置一个测试用户，用于测试
        const testUser = {
            id: 1,
            username: 'testuser',
            token: 'test-token'
        };
        localStorage.setItem('user', JSON.stringify(testUser));
        console.log('设置测试用户:', testUser);
    }
}

// 加载活动列表
async function loadActivities() {
    try {
        showLoading();
        
        const result = await apiRequest('/api/activities', 'GET');
        
        if (result.success) {
            // 处理不同的API返回格式
            const activities = result.data || result.activities || [];
            displayActivities(activities);
        } else {
            showError('加载活动失败: ' + (result.msg || '未知错误'));
        }
    } catch (error) {
        console.error('加载活动失败:', error);
        showError('网络错误，请稍后重试');
    } finally {
        hideLoading();
    }
}

// 显示活动列表
function displayActivities(activities) {
    const activityList = document.getElementById('activityList');
    if (!activityList) {
        console.error('找不到活动列表容器');
        return;
    }
    
    if (activities.length === 0) {
        activityList.innerHTML = '<li class="no-data">暂无活动</li>';
        return;
    }
    
    activityList.innerHTML = activities.map(activity => `
        <li class="activity-item">
            <div class="activity-header">
                <h3 class="activity-title">${activity.title}</h3>
                <span class="activity-status status-${activity.status}">${getStatusText(activity.status)}</span>
            </div>
            <div class="activity-content">
                <p class="activity-description">${activity.description || '暂无描述'}</p>
                <div class="activity-meta">
                    <span class="activity-time">时间: ${formatDate(activity.date || activity.start_time)}</span>
                    <span class="activity-location">地点: ${activity.location || '待定'}</span>
                    <span class="activity-participants">参与人数: ${activity.participants || 0}人</span>
                </div>
            </div>
            <div class="activity-footer">
                <button class="btn-primary" onclick="joinActivity(${activity.id})" 
                        ${activity.status === 'ended' ? 'disabled' : ''}>
                    ${getJoinButtonText(activity.status)}
                </button>
                <button class="btn-secondary" onclick="viewActivityDetail(${activity.id})">查看详情</button>
            </div>
        </li>
    `).join('');
}

// 获取状态文本
function getStatusText(status) {
    const statusMap = {
        'upcoming': '即将开始',
        'ongoing': '进行中',
        'ended': '已结束',
        'cancelled': '已取消'
    };
    return statusMap[status] || '未知状态';
}

// 获取参与按钮文本
function getJoinButtonText(status) {
    switch (status) {
        case 'upcoming':
            return '报名参加';
        case 'ongoing':
            return '正在进行';
        case 'ended':
            return '已结束';
        case 'cancelled':
            return '已取消';
        default:
            return '参加活动';
    }
}

// 参加活动
async function joinActivity(activityId) {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (!user.id) {
            showMessage('请先登录', 'error');
            return;
        }
        
        const result = await apiRequest('/api/activities/join', 'POST', {
            activity_id: activityId,
            user_id: user.id
        });
        
        if (result.success) {
            showMessage('报名成功！', 'success');
            // 重新加载活动列表
            loadActivities();
        } else {
            showMessage(result.msg || '报名失败', 'error');
        }
    } catch (error) {
        console.error('参加活动失败:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 查看活动详情
function viewActivityDetail(activityId) {
    showActivityModal(activityId);
}

// 显示活动详情模态框
async function showActivityModal(activityId) {
    try {
        const result = await apiRequest(`/api/activities/${activityId}`, 'GET');
        
        if (result.success && result.data) {
            const activity = result.data;
            
            // 创建模态框
            const modal = document.createElement('div');
            modal.className = 'activity-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>${activity.title}</h2>
                        <span class="close-btn" onclick="closeActivityModal()">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="activity-detail">
                            <div class="detail-item">
                                <label>活动描述:</label>
                                <p>${activity.description || '暂无描述'}</p>
                            </div>
                            <div class="detail-item">
                                <label>活动时间:</label>
                                <p>${formatDate(activity.date || activity.start_time)}</p>
                            </div>
                            <div class="detail-item">
                                <label>活动地点:</label>
                                <p>${activity.location || '待定'}</p>
                            </div>
                            <div class="detail-item">
                                <label>参与人数:</label>
                                <p>${activity.participants || 0}人</p>
                            </div>
                            <div class="detail-item">
                                <label>活动状态:</label>
                                <p class="status-${activity.status}">${getStatusText(activity.status)}</p>
                            </div>
                            ${activity.requirements ? `
                                <div class="detail-item">
                                    <label>参与要求:</label>
                                    <p>${activity.requirements}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-primary" onclick="joinActivity(${activity.id})" 
                                ${activity.status === 'ended' ? 'disabled' : ''}>
                            ${getJoinButtonText(activity.status)}
                        </button>
                        <button class="btn-secondary" onclick="closeActivityModal()">关闭</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // 添加点击外部关闭功能
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    closeActivityModal();
                }
            });
            
        } else {
            showMessage('加载活动详情失败', 'error');
        }
    } catch (error) {
        console.error('加载活动详情失败:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 关闭活动模态框
function closeActivityModal() {
    const modal = document.querySelector('.activity-modal');
    if (modal) {
        modal.remove();
    }
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '未知时间';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 显示加载状态
function showLoading() {
    const activityList = document.getElementById('activityList');
    if (activityList) {
        activityList.innerHTML = '<li class="loading">加载中...</li>';
    }
}

// 隐藏加载状态
function hideLoading() {
    // 加载状态会被实际内容替换，无需特殊处理
}

// 显示错误信息
function showError(message) {
    const activityList = document.getElementById('activityList');
    if (activityList) {
        activityList.innerHTML = `<li class="error">${message}</li>`;
    }
}

// 显示消息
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

// 全局函数，供HTML调用
window.joinActivity = joinActivity;
window.viewActivityDetail = viewActivityDetail;
window.closeActivityModal = closeActivityModal;
