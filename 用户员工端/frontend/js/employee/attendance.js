// 员工端考勤JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工考勤页面加载完成');

    // 检查登录状态
    if (!checkEmployeeLogin()) {
        return;
    }

    // 初始化考勤页面
    initAttendancePage();

    // 加载考勤历史
    loadAttendanceHistory();

    // 绑定打卡按钮事件
    bindClockInEvent();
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

// 初始化考勤页面
function initAttendancePage() {
    // 设置员工信息
    const employeeAvatar = document.getElementById('employeeAvatar');
    if (employeeAvatar) {
        employeeAvatar.textContent = '👤';
        employeeAvatar.title = '员工头像';
    }
    
    // 显示当前状态
    updateClockInStatus();
}

// 绑定打卡按钮事件
function bindClockInEvent() {
    const clockInBtn = document.getElementById('clockInBtn');
    if (clockInBtn) {
        clockInBtn.addEventListener('click', function() {
            clockIn();
        });
    }
}

// 打卡功能
async function clockIn() {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN');
    const dateString = now.toISOString().split('T')[0];

    try {
        // 调用真实API进行打卡
        const attendanceData = {
            employee_id: 1,
            employee_name: '员工',
            date: dateString,
            check_in: now.toTimeString().split(' ')[0].substring(0, 5),
            status: '正常',
            work_hours: 8.0
        };

        const response = await fetch('http://localhost:5000/api/attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(attendanceData)
        });

        const result = await response.json();

        if (result.success) {
            // 更新状态显示
            const statusDiv = document.getElementById('clockInStatus');
            if (statusDiv) {
                statusDiv.innerHTML = `
                    <div style="color: green; margin: 10px 0;">
                        ✅ 打卡成功！<br>
                        时间: ${timeString}
                    </div>
                `;
            }

            // 重新加载考勤历史
            setTimeout(() => {
                loadAttendanceHistory();
            }, 500);

            alert('打卡成功！');
        } else {
            alert('打卡失败：' + (result.msg || '未知错误'));
        }

    } catch (error) {
        console.error('打卡失败:', error);
        alert('打卡失败，请稍后重试');
    }
}

// 更新打卡状态
function updateClockInStatus() {
    const statusDiv = document.getElementById('clockInStatus');
    if (statusDiv) {
        const now = new Date();
        const timeString = now.toLocaleString('zh-CN');
        
        statusDiv.innerHTML = `
            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0;">
                <p><strong>当前时间:</strong> ${timeString}</p>
                <p><strong>状态:</strong> 待打卡</p>
            </div>
        `;
    }
}

// 加载考勤历史
async function loadAttendanceHistory() {
    const historyList = document.getElementById('attendanceHistory');
    if (!historyList) return;

    try {
        // 调用真实API获取考勤数据
        const response = await fetch('http://localhost:5000/api/attendance');
        const data = await response.json();

        let attendanceHistory = [];
        if (data.success && data.attendance) {
            // 转换API数据格式
            attendanceHistory = data.attendance.map(record => ({
                date: record.date,
                clock_in: record.check_in,
                clock_out: record.check_out,
                status: record.status
            }));
        } else {
            // 如果API调用失败，使用模拟数据
            attendanceHistory = [
                { date: '2024-07-01', clock_in: '09:00', clock_out: '18:00', status: '正常' },
                { date: '2024-06-30', clock_in: '09:05', clock_out: '18:10', status: '正常' },
                { date: '2024-06-29', clock_in: '09:15', clock_out: '18:00', status: '迟到' },
                { date: '2024-06-28', clock_in: '09:00', clock_out: '17:55', status: '正常' },
                { date: '2024-06-27', clock_in: '09:00', clock_out: '18:05', status: '正常' }
            ];
        }

        // 清空现有内容
        historyList.innerHTML = '';

        // 添加考勤记录
        attendanceHistory.forEach(record => {
            const li = document.createElement('li');
            li.style.cssText = `
                background: #f8f9fa;
                margin: 5px 0;
                padding: 10px;
                border-radius: 5px;
                border-left: 4px solid ${record.status === '正常' ? '#28a745' : '#ffc107'};
            `;

            li.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${record.date}</strong><br>
                        <small>上班: ${record.clock_in} | 下班: ${record.clock_out}</small>
                    </div>
                    <div style="color: ${record.status === '正常' ? '#28a745' : '#ffc107'};">
                        ${record.status}
                    </div>
                </div>
            `;

            historyList.appendChild(li);
        });

    } catch (error) {
        console.error('加载考勤历史失败:', error);
        historyList.innerHTML = '<li style="padding: 10px; color: #999;">暂无考勤记录</li>';
    }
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
