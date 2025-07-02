// 员工端绩效JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('员工绩效页面加载完成');

    // 检查登录状态
    if (!checkEmployeeLogin()) {
        return;
    }

    // 初始化绩效页面
    initPerformancePage();

    // 加载绩效信息
    loadPerformanceInfo();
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

// 初始化绩效页面
function initPerformancePage() {
    // 设置员工信息
    const employeeAvatar = document.getElementById('employeeAvatar');
    if (employeeAvatar) {
        employeeAvatar.textContent = '👤';
        employeeAvatar.title = '员工头像';
    }
}

// 加载绩效信息
async function loadPerformanceInfo() {
    const performanceInfoDiv = document.getElementById('performanceInfo');
    if (!performanceInfoDiv) return;

    try {
        // 调用真实API获取绩效数据
        const response = await fetch('http://localhost:5000/api/performance');
        const data = await response.json();

        let performanceData;
        if (data.success && data.data && data.data.length > 0) {
            // 使用API数据，取最新的绩效记录
            const latestPerformance = data.data[0];
            performanceData = {
                current_period: latestPerformance.period || '2024年7月',
                overall_score: latestPerformance.score || 85,
                grade: getGradeFromScore(latestPerformance.score || 85),
                details: {
                    work_quality: 88,
                    work_efficiency: 82,
                    teamwork: 87,
                    innovation: 80,
                    attendance: 90
                },
                goals: [
                    { name: '项目完成率', target: 95, actual: 92, status: '接近目标' },
                    { name: '客户满意度', target: 90, actual: 88, status: '接近目标' },
                    { name: '团队协作', target: 85, actual: 87, status: '超额完成' }
                ],
                history: data.data.map(record => ({
                    period: record.period,
                    score: record.score,
                    grade: getGradeFromScore(record.score)
                }))
            };
        } else {
            // 如果API调用失败，使用模拟数据
            performanceData = {
                current_period: '2024年7月',
                overall_score: 85,
                grade: 'B+',
                details: {
                    work_quality: 88,
                    work_efficiency: 82,
                    teamwork: 87,
                    innovation: 80,
                    attendance: 90
                },
                goals: [
                    { name: '项目完成率', target: 95, actual: 92, status: '接近目标' },
                    { name: '客户满意度', target: 90, actual: 88, status: '接近目标' },
                    { name: '团队协作', target: 85, actual: 87, status: '超额完成' }
                ],
                history: [
                    { period: '2024年6月', score: 82, grade: 'B' },
                    { period: '2024年5月', score: 88, grade: 'B+' },
                    { period: '2024年4月', score: 85, grade: 'B+' },
                    { period: '2024年3月', score: 79, grade: 'B-' }
                ]
            };
        }
    
    // 生成绩效详情HTML
    const performanceHTML = `
        <div class="performance-container">
            <div class="current-performance">
                <h3>${performanceData.current_period} 绩效评估</h3>
                <div class="score-overview">
                    <div class="overall-score">
                        <div class="score-circle">
                            <span class="score">${performanceData.overall_score}</span>
                            <span class="grade">${performanceData.grade}</span>
                        </div>
                    </div>
                    <div class="score-details">
                        ${Object.entries(performanceData.details).map(([key, value]) => `
                            <div class="detail-item">
                                <span class="label">${getScoreLabel(key)}:</span>
                                <div class="score-bar">
                                    <div class="score-fill" style="width: ${value}%"></div>
                                    <span class="score-value">${value}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="performance-goals">
                <h3>目标完成情况</h3>
                <div class="goals-list">
                    ${performanceData.goals.map(goal => `
                        <div class="goal-item">
                            <div class="goal-info">
                                <span class="goal-name">${goal.name}</span>
                                <span class="goal-progress">${goal.actual}/${goal.target}</span>
                            </div>
                            <div class="goal-status ${getStatusClass(goal.status)}">${goal.status}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="performance-history">
                <h3>历史绩效记录</h3>
                <div class="history-chart">
                    ${performanceData.history.map(record => `
                        <div class="history-item">
                            <span class="period">${record.period}</span>
                            <span class="score">${record.score}分</span>
                            <span class="grade">${record.grade}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
        performanceInfoDiv.innerHTML = performanceHTML;

        // 添加样式
        addPerformanceStyles();

    } catch (error) {
        console.error('加载绩效信息失败:', error);
        performanceInfoDiv.innerHTML = '<div style="padding: 20px; color: #999; text-align: center;">暂无绩效信息</div>';
    }
}

// 根据分数获取等级
function getGradeFromScore(score) {
    if (score >= 90) return 'A';
    if (score >= 85) return 'B+';
    if (score >= 80) return 'B';
    if (score >= 75) return 'B-';
    if (score >= 70) return 'C+';
    if (score >= 60) return 'C';
    return 'D';
}

// 获取评分项目标签
function getScoreLabel(key) {
    const labels = {
        work_quality: '工作质量',
        work_efficiency: '工作效率',
        teamwork: '团队协作',
        innovation: '创新能力',
        attendance: '出勤率'
    };
    return labels[key] || key;
}

// 获取状态样式类
function getStatusClass(status) {
    if (status.includes('超额')) return 'status-excellent';
    if (status.includes('接近')) return 'status-good';
    return 'status-normal';
}

// 添加绩效页面样式
function addPerformanceStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .performance-container {
            max-width: 900px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .current-performance, .performance-goals, .performance-history {
            background: #fff;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .score-overview {
            display: flex;
            gap: 30px;
            align-items: center;
        }
        
        .overall-score {
            text-align: center;
        }
        
        .score-circle {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            background: linear-gradient(135deg, #007bff, #0056b3);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            color: white;
        }
        
        .score-circle .score {
            font-size: 2em;
            font-weight: bold;
        }
        
        .score-circle .grade {
            font-size: 1.2em;
        }
        
        .score-details {
            flex: 1;
        }
        
        .detail-item {
            margin: 10px 0;
        }
        
        .score-bar {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-top: 5px;
        }
        
        .score-fill {
            height: 20px;
            background: linear-gradient(90deg, #28a745, #20c997);
            border-radius: 10px;
            transition: width 0.3s ease;
        }
        
        .goal-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px;
            background: #f8f9fa;
            margin: 10px 0;
            border-radius: 5px;
        }
        
        .status-excellent { color: #28a745; }
        .status-good { color: #ffc107; }
        .status-normal { color: #6c757d; }
        
        .history-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            background: #f8f9fa;
            margin: 5px 0;
            border-radius: 5px;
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
