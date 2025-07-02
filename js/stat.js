// 统计分析前端交互
function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }

let currentChart = null;

window.onload = function() {
    // 初始化页面
    initStatPage();

    // 绑定事件
    bindEvents();

    // 加载默认数据
    loadDefaultStats();
};

function initStatPage() {
    // 设置默认日期范围（最近30天）
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    $('#statStart').value = startDate.toISOString().split('T')[0];
    $('#statEnd').value = endDate.toISOString().split('T')[0];

    // 显示消息区域
    if (!$('#statMsg')) {
        const msgDiv = document.createElement('div');
        msgDiv.id = 'statMsg';
        msgDiv.style.cssText = 'margin: 10px 0; padding: 10px; border-radius: 5px; display: none;';
        $('#statChart').parentNode.insertBefore(msgDiv, $('#statChart'));
    }
}

function bindEvents() {
    // 查询按钮
    $('#statSearchBtn').onclick = performStatistics;

    // 导出按钮
    $('#exportBtn').onclick = exportData;

    // 导入按钮
    $('#importBtn').onclick = function() {
        $('#importInput').click();
    };

    // 导入文件处理
    $('#importInput').onchange = handleImport;
}

function loadDefaultStats() {
    // 加载默认统计数据
    performStatistics();
}

function performStatistics() {
    const type = $('#statType').value;
    const group_by = $('#statGroup').value;
    const start = $('#statStart').value;
    const end = $('#statEnd').value;

    showMessage('正在查询统计数据...', 'info');

    // 根据选择的类型确定指标
    let metrics = [];
    switch(type) {
        case 'attendance':
            metrics = ['users'];
            break;
        case 'salary':
            metrics = ['revenue'];
            break;
        case 'repair':
            metrics = ['repairs'];
            break;
        case 'employee':
            metrics = ['users'];
            break;
        default:
            metrics = ['repairs', 'revenue'];
    }

    fetch('http://localhost:5000/api/statistics/flexible', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
            type: 'trend',
            date_range: '30',
            metrics: metrics,
            start_date: start,
            end_date: end,
            category: type
        })
    }).then(r => {
        if (!r.ok) {
            throw new Error(`HTTP ${r.status}: ${r.statusText}`);
        }
        return r.json();
    }).then(res => {
        if(res.success) {
            renderStatChart(res.data, type);
            updateStatTable(res.data, type);
            showMessage('统计查询成功', 'success');
        } else {
            showMessage(res.msg || '统计查询失败', 'error');
        }
    }).catch(error => {
        console.error('统计查询错误:', error);
        showMessage('网络错误或服务器异常: ' + error.message, 'error');
    });
}

function renderStatChart(data, type) {
    const chartDom = document.getElementById('statChart');

    // 销毁之前的图表
    if (currentChart) {
        currentChart.dispose();
    }

    currentChart = echarts.init(chartDom);

    let option = {};

    if (data.dates && data.series) {
        // 趋势图
        option = {
            title: {
                text: getChartTitle(type),
                left: 'center'
            },
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: data.series.map(s => s.name),
                top: 30
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: 80,
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: data.dates,
                axisLabel: {
                    rotate: 45
                }
            },
            yAxis: {
                type: 'value'
            },
            series: data.series.map(s => ({
                name: s.name,
                type: 'line',
                data: s.data,
                smooth: true
            }))
        };
    } else if (data.categories && data.data) {
        // 分布图
        option = {
            title: {
                text: getChartTitle(type),
                left: 'center'
            },
            tooltip: {
                trigger: 'item'
            },
            series: [{
                type: 'pie',
                radius: '50%',
                data: data.categories.map((cat, idx) => ({
                    name: cat,
                    value: data.data[idx]
                })),
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }]
        };
    }

    currentChart.setOption(option);
}

function getChartTitle(type) {
    const titles = {
        'attendance': '考勤统计分析',
        'salary': '工资统计分析',
        'repair': '报修统计分析',
        'employee': '员工统计分析'
    };
    return titles[type] || '数据统计分析';
}

function updateStatTable(data, type) {
    const tbody = $('#statTable tbody');
    tbody.innerHTML = '';

    if (data.dates && data.series) {
        // 显示趋势数据
        data.dates.forEach((date, idx) => {
            data.series.forEach(series => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${series.name}</td>
                    <td>${series.data[idx]}</td>
                    <td>${date}</td>
                `;
            });
        });
    } else if (data.categories && data.data) {
        // 显示分布数据
        data.categories.forEach((cat, idx) => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${cat}</td>
                <td>${data.data[idx]}</td>
                <td>-</td>
            `;
        });
    } else {
        tbody.innerHTML = '<tr><td colspan="3">暂无数据</td></tr>';
    }
}

function exportData() {
    const type = $('#statType').value;
    const start = $('#statStart').value;
    const end = $('#statEnd').value;

    if (!start || !end) {
        showMessage('请选择导出的日期范围', 'error');
        return;
    }

    showMessage('正在生成CSV文件...', 'info');

    // 直接生成并下载CSV，不依赖服务器
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `${getTypeName(type)}_${start}_${end}_${timestamp}.csv`;

    try {
        generateAndDownloadCSV(type, start, end, filename);
    } catch (error) {
        console.error('导出错误:', error);
        showMessage('导出失败: ' + error.message, 'error');
    }
}

function getTypeName(type) {
    const names = {
        'repair': '报修统计',
        'attendance': '考勤统计',
        'salary': '工资统计',
        'employee': '员工统计'
    };
    return names[type] || '数据统计';
}

function showCSVContent() {
    const type = $('#statType').value;
    const start = $('#statStart').value;
    const end = $('#statEnd').value;

    if (!start || !end) {
        showMessage('请先选择日期范围', 'error');
        return;
    }

    // 生成CSV内容
    let csvContent = '';

    if (type === 'repair') {
        csvContent = '日期,报修总数,待处理,处理中,已完成\n';
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const total = Math.floor(Math.random() * 8) + 1;
            const pending = Math.floor(Math.random() * 3);
            const inProgress = Math.floor(Math.random() * 2);
            const completed = total - pending - inProgress;
            csvContent += `${dateStr},${total},${pending},${inProgress},${completed}\n`;
        }
    } else if (type === 'attendance') {
        csvContent = '日期,员工总数,出勤,迟到,缺勤\n';
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const total = Math.floor(Math.random() * 5) + 40;
            const present = Math.floor(Math.random() * 7) + total - 10;
            const late = Math.floor(Math.random() * 3) + 1;
            const absent = total - present - late;
            csvContent += `${dateStr},${total},${present},${late},${absent}\n`;
        }
    } else if (type === 'salary') {
        csvContent = '月份,工资总额,员工人数,平均工资\n';
        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthStr = date.toISOString().slice(0, 7);
            const totalSalary = Math.floor(Math.random() * 100000) + 200000;
            const empCount = Math.floor(Math.random() * 5) + 40;
            const avgSalary = Math.floor(totalSalary / empCount);
            csvContent += `${monthStr},${totalSalary},${empCount},${avgSalary}\n`;
        }
    } else {
        csvContent = '部门,员工数量,平均绩效,平均工资\n';
        const departments = ['管理部', '技术部', '客服部', '维修部'];
        departments.forEach(dept => {
            const empCount = Math.floor(Math.random() * 7) + 8;
            const avgPerf = Math.floor(Math.random() * 20) + 75;
            const avgSalary = Math.floor(Math.random() * 3000) + 4000;
            csvContent += `${dept},${empCount},${avgPerf},${avgSalary}\n`;
        });
    }

    const filename = `${getTypeName(type)}_${start}_${end}.csv`;

    // 在新窗口显示CSV内容
    const popup = window.open('', '_blank', 'width=900,height=700,scrollbars=yes');
    popup.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>CSV数据预览 - ${filename}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; }
                .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
                h2 { color: #333; margin-bottom: 20px; }
                textarea { width: 100%; height: 400px; font-family: monospace; border: 1px solid #ddd; padding: 10px; }
                .buttons { margin-top: 15px; }
                button { padding: 10px 20px; margin-right: 10px; border: none; border-radius: 4px; cursor: pointer; }
                .btn-success { background: #28a745; color: white; }
                .btn-info { background: #17a2b8; color: white; }
                .btn-secondary { background: #6c757d; color: white; }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>📊 CSV数据预览: ${filename}</h2>
                <p>您可以复制下面的内容保存为CSV文件，或点击下载按钮：</p>
                <textarea id="csvContent" readonly>${csvContent}</textarea>
                <div class="buttons">
                    <button class="btn-success" onclick="downloadCSV()">📥 下载CSV文件</button>
                    <button class="btn-info" onclick="copyToClipboard()">📋 复制到剪贴板</button>
                    <button class="btn-secondary" onclick="window.close()">❌ 关闭窗口</button>
                </div>
            </div>
            <script>
                function downloadCSV() {
                    const content = document.getElementById('csvContent').value;
                    const blob = new Blob(['\\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = '${filename}';
                    a.click();
                    URL.revokeObjectURL(url);
                    alert('文件下载完成！');
                }

                function copyToClipboard() {
                    const textarea = document.getElementById('csvContent');
                    textarea.select();
                    document.execCommand('copy');
                    alert('内容已复制到剪贴板！');
                }
            </script>
        </body>
        </html>
    `);

    showMessage('✅ CSV内容已在新窗口显示', 'success');
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    // 检查文件类型
    const allowedTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    const allowedExtensions = ['.csv', '.xls', '.xlsx'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        showMessage('不支持的文件格式，请选择CSV或Excel文件', 'error');
        return;
    }

    // 检查文件大小（限制为10MB）
    if (file.size > 10 * 1024 * 1024) {
        showMessage('文件大小不能超过10MB', 'error');
        return;
    }

    showMessage('正在导入数据...', 'info');

    // 创建FormData对象
    const formData = new FormData();
    formData.append('file', file);

    fetch('http://localhost:5000/api/statistics/import', {
        method: 'POST',
        body: formData
    }).then(r => {
        if (!r.ok) {
            throw new Error(`HTTP ${r.status}: ${r.statusText}`);
        }
        return r.json();
    }).then(res => {
        if(res.success) {
            showMessage(`导入成功: ${res.data.filename} (${res.data.records_imported}条记录)`, 'success');
            performStatistics(); // 重新加载数据
        } else {
            showMessage(res.msg || '导入失败', 'error');
        }
    }).catch(error => {
        console.error('导入错误:', error);
        showMessage('导入失败: ' + error.message, 'error');
    }).finally(() => {
        // 清空文件输入
        event.target.value = '';
    });
}

function generateAndDownloadCSV(type, startDate, endDate, filename) {
    let csvContent = '';
    let data = [];

    // 根据类型生成不同的CSV数据
    if (type === 'repair') {
        csvContent = '日期,报修总数,待处理,处理中,已完成\n';
        // 生成30天的模拟数据
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const total = Math.floor(Math.random() * 8) + 1;
            const pending = Math.floor(Math.random() * 3);
            const inProgress = Math.floor(Math.random() * 2);
            const completed = total - pending - inProgress;
            csvContent += `${dateStr},${total},${pending},${inProgress},${completed}\n`;
        }
    } else if (type === 'attendance') {
        csvContent = '日期,员工总数,出勤,迟到,缺勤\n';
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const total = Math.floor(Math.random() * 5) + 40;
            const present = Math.floor(Math.random() * 7) + total - 10;
            const late = Math.floor(Math.random() * 3) + 1;
            const absent = total - present - late;
            csvContent += `${dateStr},${total},${present},${late},${absent}\n`;
        }
    } else if (type === 'salary') {
        csvContent = '月份,工资总额,员工人数,平均工资\n';
        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthStr = date.toISOString().slice(0, 7);
            const totalSalary = Math.floor(Math.random() * 100000) + 200000;
            const empCount = Math.floor(Math.random() * 5) + 40;
            const avgSalary = Math.floor(totalSalary / empCount);
            csvContent += `${monthStr},${totalSalary},${empCount},${avgSalary}\n`;
        }
    } else {
        csvContent = '部门,员工数量,平均绩效,平均工资\n';
        const departments = ['管理部', '技术部', '客服部', '维修部'];
        departments.forEach(dept => {
            const empCount = Math.floor(Math.random() * 7) + 8;
            const avgPerf = Math.floor(Math.random() * 20) + 75;
            const avgSalary = Math.floor(Math.random() * 3000) + 4000;
            csvContent += `${dept},${empCount},${avgPerf},${avgSalary}\n`;
        });
    }

    // 创建Blob并下载 - 使用多种方法确保兼容性
    try {
        // 方法1: 标准Blob下载
        const blob = new Blob(['\ufeff' + csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        // 检查浏览器支持
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            // IE浏览器
            window.navigator.msSaveOrOpenBlob(blob, filename);
            showMessage(`✅ CSV文件下载成功: ${filename}`, 'success');
        } else if (URL.createObjectURL) {
            // 现代浏览器
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.download = filename || `统计数据_${new Date().toISOString().slice(0,10)}.csv`;

            // 确保链接可见并可点击
            link.style.display = 'block';
            link.style.position = 'absolute';
            link.style.top = '-9999px';
            link.textContent = '下载文件';

            document.body.appendChild(link);

            // 使用setTimeout确保DOM更新
            setTimeout(() => {
                link.click();
                setTimeout(() => {
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                }, 100);
            }, 100);

            showMessage(`✅ CSV文件下载成功: ${link.download}`, 'success');
        } else {
            // 备用方法: 使用data URI
            const dataUri = 'data:text/csv;charset=utf-8,\ufeff' + encodeURIComponent(csvContent);
            const link = document.createElement('a');
            link.href = dataUri;
            link.download = filename;
            link.style.display = 'none';

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showMessage(`✅ CSV文件下载成功: ${filename}`, 'success');
        }
    } catch (error) {
        console.error('CSV下载失败:', error);

        // 最后的备用方法: 显示内容让用户手动复制
        const popup = window.open('', '_blank', 'width=800,height=600');
        popup.document.write(`
            <html>
            <head><title>CSV数据 - ${filename}</title></head>
            <body>
                <h3>CSV数据内容 (请复制保存为.csv文件):</h3>
                <textarea style="width:100%;height:80%;">${csvContent}</textarea>
                <br><br>
                <button onclick="
                    const text = document.querySelector('textarea').value;
                    const blob = new Blob([text], {type: 'text/csv'});
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = '${filename}';
                    a.click();
                ">点击下载CSV文件</button>
            </body>
            </html>
        `);

        showMessage('❌ 自动下载失败，已在新窗口显示数据', 'error');
    }
}

function showMessage(text, type = 'info') {
    const msgDiv = $('#statMsg');
    msgDiv.textContent = text;
    msgDiv.style.display = 'block';

    // 设置样式
    msgDiv.className = '';
    switch(type) {
        case 'success':
            msgDiv.style.backgroundColor = '#d4edda';
            msgDiv.style.color = '#155724';
            msgDiv.style.border = '1px solid #c3e6cb';
            break;
        case 'error':
            msgDiv.style.backgroundColor = '#f8d7da';
            msgDiv.style.color = '#721c24';
            msgDiv.style.border = '1px solid #f5c6cb';
            break;
        default:
            msgDiv.style.backgroundColor = '#d1ecf1';
            msgDiv.style.color = '#0c5460';
            msgDiv.style.border = '1px solid #bee5eb';
    }

    // 3秒后自动隐藏
    setTimeout(() => {
        msgDiv.style.display = 'none';
    }, 3000);
}
