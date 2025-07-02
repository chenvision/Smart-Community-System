// 绩效评估模块前端交互
function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }

function loadPerformance() {
    fetch('http://localhost:5000/api/performance')
        .then(r => r.json())
        .then(res => {
            const tbody = $('#performanceTable tbody');
            tbody.innerHTML = '';
            if (res.success && res.performance.length) {
                res.performance.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row.id||''}</td>
                        <td>${row.employee_id||''}</td>
                        <td>${row.period||row.month||''}</td>
                        <td>${row.score||''}</td>
                        <td>${row.detail||row.remark||''}</td>
                        <td>
                            <button class="module-btn" onclick="editPerformance(${row.id})">编辑</button>
                            <button class="module-btn" onclick="deletePerformance(${row.id})">删除</button>
                        </td>`;
                    tbody.appendChild(tr);
                });
            } else {
                tbody.innerHTML = '<tr><td colspan="6">暂无数据</td></tr>';
            }
        });
}

function openPerformanceModal(data) {
    const modal = $('#performanceModal');
    modal.style.display = 'block';
    const form = $('#performanceForm');
    form.reset();
    if (data) {
        form.id.value = data.id || '';
        form.employee_id.value = data.employee_id || '';
        form.month.value = data.period || data.month || '';
        form.score.value = data.score || '';
        form.remark.value = data.detail || data.remark || '';
    }
}
function closePerformanceModal() {
    $('#performanceModal').style.display = 'none';
}
window.openPerformanceModal = openPerformanceModal;
window.closePerformanceModal = closePerformanceModal;

window.onload = function() {
    loadPerformance();
    var addBtn = document.getElementById('addPerformanceBtn');
    var form = document.getElementById('performanceForm');
    var refreshBtn = document.getElementById('refreshPerformanceBtn');
    if (addBtn) {
        addBtn.onclick = function() { openPerformanceModal(); };
    }
    if (form) {
        form.onsubmit = function(e) {
            e.preventDefault();
            const id = form.id.value;
            const data = {
                employee_id: form.employee_id.value,
                month: form.month.value,
                score: form.score.value,
                remark: form.remark.value
            };
            if (id) {
                fetch(`http://localhost:5000/api/performance/${id}`, {
                    method: 'PUT',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data)
                }).then(r=>r.json()).then(res=>{
                    if(res.success) form.reset();
                    loadPerformance();
                });
            } else {
                fetch('http://localhost:5000/api/performance', {
                    method: 'POST',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data)
                }).then(r=>r.json()).then(res=>{
                    if(res.success) form.reset();
                    loadPerformance();
                });
            }
        };
    }
    if (refreshBtn) {
        refreshBtn.onclick = loadPerformance;
    }
};
window.editPerformance = function(id) {
    fetch(`http://localhost:5000/api/performance`)
        .then(r=>r.json())
        .then(res=>{
            const row = res.performance.find(r=>r.id==id);
            if(row) openPerformanceModal(row);
        });
};
window.deletePerformance = function(id) {
    if(!confirm('确定要删除该绩效记录吗？')) return;
    fetch(`http://localhost:5000/api/performance/${id}`, {method:'DELETE'})
        .then(r=>r.json()).then(res=>{loadPerformance();});
};
window.closePerformanceModal = closePerformanceModal;
window.onload = function() {
    loadPerformance();
    document.getElementById('refreshPerformanceBtn') && (document.getElementById('refreshPerformanceBtn').onclick = loadPerformance);
};
