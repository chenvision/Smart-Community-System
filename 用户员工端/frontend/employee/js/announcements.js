// 员工端公告页面JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工端公告页面加载完成');
    initAnnouncementsPage();
    loadAnnouncements();
});

// 初始化公告页面
function initAnnouncementsPage() {
    // 检查员工登录状态
    checkEmployeeLogin();
    
    // 设置员工信息
    const employeeAvatar = document.getElementById('employeeAvatar');
    if (employeeAvatar) {
        const employee = JSON.parse(localStorage.getItem('employee') || '{}');
        employeeAvatar.textContent = employee.name ? employee.name.charAt(0) : '👤';
        employeeAvatar.title = employee.name || '员工';
    }
}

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

// 加载公告列表
async function loadAnnouncements() {
    try {
        showLoading();
        
        const response = await fetch('http://localhost:5000/api/announcements');
        const result = await response.json();
        
        if (result.success) {
            // 处理不同的API返回格式
            const announcements = result.data || result.announcements || [];
            displayAnnouncements(announcements);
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
function displayAnnouncements(announcements) {
    const announcementList = document.getElementById('announcementList');
    const errorMessage = document.getElementById('errorMessage');
    
    if (!announcementList) {
        console.error('找不到公告列表容器');
        return;
    }
    
    // 隐藏错误信息
    errorMessage.style.display = 'none';
    
    if (announcements.length === 0) {
        announcementList.innerHTML = '<li class="no-data">暂无公告</li>';
        announcementList.style.display = 'block';
        return;
    }
    
    // 按创建时间排序（最新的在前）
    announcements.sort((a, b) => {
        const dateA = new Date(a.created_at || a.date || '2024-01-01');
        const dateB = new Date(b.created_at || b.date || '2024-01-01');
        return dateB - dateA;
    });
    
    announcementList.innerHTML = announcements.map(announcement => `
        <li class="announcement-item" onclick="viewAnnouncementDetail(${announcement.id})">
            <div class="announcement-header">
                <h3 class="announcement-title">${escapeHtml(announcement.title)}</h3>
                <span class="announcement-date">${formatDate(announcement.created_at || announcement.date)}</span>
            </div>
            <div class="announcement-content">
                <p>${truncateText(escapeHtml(announcement.content), 150)}</p>
            </div>
            <div class="announcement-footer">
                <span class="announcement-author">发布者: ${escapeHtml(announcement.author || '管理员')}</span>
                <span class="announcement-status ${announcement.important ? 'important' : 'normal'}">
                    ${announcement.important ? '重要' : '普通'}
                </span>
            </div>
        </li>
    `).join('');
    
    announcementList.style.display = 'block';
}

// 查看公告详情
async function viewAnnouncementDetail(announcementId) {
    try {
        const response = await fetch(`http://localhost:5000/api/announcements`);
        const result = await response.json();
        
        if (result.success) {
            const announcements = result.data || result.announcements || [];
            const announcement = announcements.find(a => a.id === announcementId);
            
            if (announcement) {
                showAnnouncementModal(announcement);
            } else {
                alert('公告不存在');
            }
        } else {
            alert('获取公告详情失败');
        }
    } catch (error) {
        console.error('获取公告详情失败:', error);
        alert('网络错误，请稍后重试');
    }
}

// 显示公告详情模态框
function showAnnouncementModal(announcement) {
    const modal = document.getElementById('announcementModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalContent = document.getElementById('modalContent');
    const modalFooter = document.getElementById('modalFooter');
    
    modalTitle.textContent = announcement.title;
    modalContent.innerHTML = `<p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(announcement.content)}</p>`;
    modalFooter.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>发布者: ${escapeHtml(announcement.author || '管理员')}</span>
            <span>发布时间: ${formatDate(announcement.created_at || announcement.date)}</span>
        </div>
    `;
    
    modal.style.display = 'block';
}

// 关闭模态框
function closeModal() {
    const modal = document.getElementById('announcementModal');
    modal.style.display = 'none';
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('announcementModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// 显示加载状态
function showLoading() {
    const loadingMessage = document.getElementById('loadingMessage');
    const announcementList = document.getElementById('announcementList');
    const errorMessage = document.getElementById('errorMessage');
    
    loadingMessage.style.display = 'block';
    announcementList.style.display = 'none';
    errorMessage.style.display = 'none';
}

// 隐藏加载状态
function hideLoading() {
    const loadingMessage = document.getElementById('loadingMessage');
    loadingMessage.style.display = 'none';
}

// 显示错误信息
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    const announcementList = document.getElementById('announcementList');
    
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    announcementList.style.display = 'none';
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '未知时间';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return dateString;
    }
}

// 截断文本
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// HTML转义
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
