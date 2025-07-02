// 用户端公告页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('用户端公告页面加载完成');
    
    // 引入API函数
    const script = document.createElement('script');
    script.src = '/user/js/api.js';
    document.head.appendChild(script);
    
    script.onload = function() {
        initNoticePage();
        loadNotices();
    };
});

// 初始化公告页面
function initNoticePage() {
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
        // 未登录，跳转到登录页面
        window.location.href = '/user/login.html';
        return;
    }
}

// 加载公告列表
async function loadNotices() {
    try {
        showLoading();
        
        const result = await apiRequest('/api/announcements', 'GET');
        
        if (result.success) {
            // 处理不同的API返回格式
            const notices = result.data || result.announcements || [];
            displayNotices(notices);
        } else {
            showError('加载公告失败: ' + (result.msg || '未知错误'));
        }
    } catch (error) {
        console.error('加载公告失败:', error);
        showError('网络错误，请稍后重试');
    } finally {
        hideLoading();
    }
}

// 显示公告列表
function displayNotices(notices) {
    const noticeList = document.getElementById('noticeList');
    if (!noticeList) {
        console.error('找不到公告列表容器');
        return;
    }
    
    if (notices.length === 0) {
        noticeList.innerHTML = '<li class="no-data">暂无公告</li>';
        return;
    }
    
    noticeList.innerHTML = notices.map(notice => `
        <li class="notice-item" onclick="viewNoticeDetail(${notice.id})">
            <div class="notice-header">
                <h3 class="notice-title">${notice.title}</h3>
                <span class="notice-date">${formatDate(notice.date || notice.created_at)}</span>
            </div>
            <div class="notice-content">
                <p class="notice-summary">${truncateText(notice.content, 100)}</p>
            </div>
            <div class="notice-footer">
                <span class="notice-author">发布者: ${notice.author || '管理员'}</span>
                <span class="notice-status ${notice.important ? 'important' : ''}">${notice.important ? '重要' : '普通'}</span>
            </div>
        </li>
    `).join('');
}

// 查看公告详情
function viewNoticeDetail(noticeId) {
    // 创建模态框显示公告详情
    showNoticeModal(noticeId);
}

// 显示公告详情模态框
async function showNoticeModal(noticeId) {
    try {
        const result = await apiRequest(`/api/announcements/${noticeId}`, 'GET');
        
        if (result.success && result.data) {
            const notice = result.data;
            
            // 创建模态框
            const modal = document.createElement('div');
            modal.className = 'notice-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>${notice.title}</h2>
                        <span class="close-btn" onclick="closeNoticeModal()">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="notice-meta">
                            <span>发布时间: ${formatDate(notice.date || notice.created_at)}</span>
                            <span>发布者: ${notice.author || '管理员'}</span>
                            ${notice.important ? '<span class="important-tag">重要公告</span>' : ''}
                        </div>
                        <div class="notice-content">
                            ${notice.content.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button onclick="closeNoticeModal()">关闭</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // 添加点击外部关闭功能
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    closeNoticeModal();
                }
            });
            
        } else {
            showError('加载公告详情失败');
        }
    } catch (error) {
        console.error('加载公告详情失败:', error);
        showError('网络错误，请稍后重试');
    }
}

// 关闭公告模态框
function closeNoticeModal() {
    const modal = document.querySelector('.notice-modal');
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

// 截断文本
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// 显示加载状态
function showLoading() {
    const noticeList = document.getElementById('noticeList');
    if (noticeList) {
        noticeList.innerHTML = '<li class="loading">加载中...</li>';
    }
}

// 隐藏加载状态
function hideLoading() {
    // 加载状态会被实际内容替换，无需特殊处理
}

// 显示错误信息
function showError(message) {
    const noticeList = document.getElementById('noticeList');
    if (noticeList) {
        noticeList.innerHTML = `<li class="error">${message}</li>`;
    }
}

// 全局函数，供HTML调用
window.viewNoticeDetail = viewNoticeDetail;
window.closeNoticeModal = closeNoticeModal;
