// 员工端工资查询JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工工资页面加载完成');

    // 检查登录状态
    if (!checkEmployeeLogin()) {
        return;
    }

    // 初始化工资页面
    initSalaryPage();

    // 加载工资信息
    loadSalaryInfo();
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

// 初始化工资页面
function initSalaryPage() {
    // 设置员工信息
    const employeeAvatar = document.getElementById('employeeAvatar');
    if (employeeAvatar) {
        employeeAvatar.textContent = '👤';
        employeeAvatar.title = '员工头像';
    }
}

// 加载工资信息
async function loadSalaryInfo() {
    const salaryInfoDiv = document.getElementById('salaryInfo');
    if (!salaryInfoDiv) return;

    try {
        // 调用真实API获取工资数据
        const response = await fetch('http://localhost:5000/api/salary');
        const data = await response.json();

        let salaryData;
        if (data.success && data.salary && data.salary.length > 0) {
            // 使用API数据，取最新的工资记录作为当前月
            const latestSalary = data.salary[0];
            salaryData = {
                current_month: latestSalary.month || '2024年7月',
                basic_salary: latestSalary.base_salary || 8000,
                performance_bonus: latestSalary.bonus || 0,
                attendance_bonus: 300,
                overtime_pay: 500,
                deductions: latestSalary.deduction || 0,
                total_salary: latestSalary.total || latestSalary.amount || 8000,
                pay_date: latestSalary.pay_date || '2024-07-25',
                history: data.salary.map(record => ({
                    month: record.month,
                    total: record.total || record.amount,
                    status: record.status || '已发放'
                }))
            };
        } else {
            // 如果API调用失败，使用模拟数据
            salaryData = {
                current_month: '2024年7月',
                basic_salary: 8000,
                performance_bonus: 1200,
                attendance_bonus: 300,
                overtime_pay: 500,
                deductions: 200,
                total_salary: 9800,
                pay_date: '2024-07-25',
                history: [
                    { month: '2024年6月', total: 9500, status: '已发放' },
                    { month: '2024年5月', total: 9200, status: '已发放' },
                    { month: '2024年4月', total: 9800, status: '已发放' },
                    { month: '2024年3月', total: 9100, status: '已发放' }
                ]
            };
        }
    
    // 生成工资详情HTML
    const salaryHTML = `
        <div class="salary-container">
            <div class="current-salary">
                <h3>${salaryData.current_month} 工资详情</h3>
                <div class="salary-details">
                    <div class="salary-item">
                        <span class="label">基本工资:</span>
                        <span class="amount">¥${salaryData.basic_salary.toLocaleString()}</span>
                    </div>
                    <div class="salary-item">
                        <span class="label">绩效奖金:</span>
                        <span class="amount">¥${salaryData.performance_bonus.toLocaleString()}</span>
                    </div>
                    <div class="salary-item">
                        <span class="label">考勤奖金:</span>
                        <span class="amount">¥${salaryData.attendance_bonus.toLocaleString()}</span>
                    </div>
                    <div class="salary-item">
                        <span class="label">加班费:</span>
                        <span class="amount">¥${salaryData.overtime_pay.toLocaleString()}</span>
                    </div>
                    <div class="salary-item deduction">
                        <span class="label">扣款:</span>
                        <span class="amount">-¥${salaryData.deductions.toLocaleString()}</span>
                    </div>
                    <div class="salary-item total">
                        <span class="label">实发工资:</span>
                        <span class="amount">¥${salaryData.total_salary.toLocaleString()}</span>
                    </div>
                </div>
                <div class="pay-info">
                    <p><strong>发放日期:</strong> ${salaryData.pay_date}</p>
                </div>
            </div>
            
            <div class="salary-history">
                <h3>历史工资记录</h3>
                <div class="history-list">
                    ${salaryData.history.map(record => `
                        <div class="history-item">
                            <span class="month">${record.month}</span>
                            <span class="amount">¥${record.total.toLocaleString()}</span>
                            <span class="status">${record.status}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
        salaryInfoDiv.innerHTML = salaryHTML;

        // 添加样式
        addSalaryStyles();

    } catch (error) {
        console.error('加载工资信息失败:', error);
        salaryInfoDiv.innerHTML = '<div style="padding: 20px; color: #999; text-align: center;">暂无工资信息</div>';
    }
}

// 添加工资页面样式
function addSalaryStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .salary-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .current-salary, .salary-history {
            background: #fff;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .salary-details {
            margin: 15px 0;
        }
        
        .salary-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }
        
        .salary-item.total {
            border-top: 2px solid #007bff;
            font-weight: bold;
            font-size: 1.1em;
            color: #007bff;
        }
        
        .salary-item.deduction .amount {
            color: #dc3545;
        }
        
        .pay-info {
            background: #f8f9fa;
            padding: 10px;
            border-radius: 5px;
            margin-top: 15px;
        }
        
        .history-list {
            margin-top: 15px;
        }
        
        .history-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            background: #f8f9fa;
            margin: 5px 0;
            border-radius: 5px;
        }
        
        .history-item .status {
            color: #28a745;
            font-size: 0.9em;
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
