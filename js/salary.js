// 工资管理前端交互
window.openSalaryModal = function() {
    document.getElementById('salaryModal').style.display = 'block';
    const form = document.getElementById('salaryForm');
    if(form) {
        form.reset();
        // 清空隐藏的id字段
        const idField = form.querySelector('input[name="id"]');
        if(idField) idField.value = '';
    }
};
window.closeSalaryModal = function() {
    document.getElementById('salaryModal').style.display = 'none';
};
function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }

function loadSalary() {
    fetch('http://localhost:5000/api/salary')
        .then(r => r.json())
        .then(res => {
            const tbody = $('#salaryTable tbody');
            tbody.innerHTML = '';
            if (res.success && res.salary.length) {
                res.salary.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row.id||''}</td>
                        <td>${row.employee_id||''}</td>
                        <td>${row.month||''}</td>
                        <td>${row.amount||row.total||''}</td>
                        <td>${row.status||''}</td>
                        <td>
                            <button class="module-btn" onclick="showSalaryDetail(${row.id})">明细</button>
                            <button class="module-btn" onclick="editSalary(${row.id})">编辑</button>
                            <button class="module-btn" onclick="deleteSalary(${row.id})">删除</button>
                            <button class="module-btn" onclick="paySalary(${row.id})">发放</button>
                        </td>`;
                    tbody.appendChild(tr);
                });
            } else {
                tbody.innerHTML = '<tr><td colspan="6">暂无数据</td></tr>';
            }
        });
}
window.showSalaryDetail = function(id) {
    fetch(`http://localhost:5000/api/salary/detail/${id}`)
        .then(r=>r.json())
        .then(res=>{
            if(res.success) {
                alert(JSON.stringify(res.data, null, 2));
            }
        });
}
window.editSalary = function(id) {
    fetch('http://localhost:5000/api/salary')
        .then(r=>r.json())
        .then(res=>{
            const row = res.salary.find(r=>r.id==id);
            if(row) {
                const form = document.getElementById('salaryForm');
                form.querySelector('input[name="id"]').value = row.id;
                form.querySelector('input[name="employee_id"]').value = row.employee_id || '';
                form.querySelector('input[name="month"]').value = row.month || '';
                form.querySelector('input[name="amount"]').value = row.amount || row.total || '';
                form.querySelector('select[name="status"]').value = row.status || '未发放';

                // 显示模态框
                openSalaryModal();
            }
        })
        .catch(error => {
            console.error('获取工资记录失败:', error);
            alert('获取工资记录失败，请重试');
        });
}
window.deleteSalary = function(id) {
    if(!confirm('确定要删除该工资记录吗？')) return;
    fetch(`http://localhost:5000/api/salary/${id}`, {method:'DELETE'})
        .then(r=>r.json()).then(res=>{loadSalary();});
};
window.paySalary = function(id) {
    fetch(`http://localhost:5000/api/salary/pay/${id}`, {method:'POST'})
        .then(r=>r.json()).then(res=>{alert(res.msg);loadSalary();});
};
document.addEventListener('DOMContentLoaded', function() {
    var form = document.getElementById('salaryForm');
    if(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            // 字段校验调试
            // 终极调试输出
            console.log('form.elements keys:', Object.keys(form.elements));
            console.log('amount field:', form.elements['amount']);
            console.log('status field:', form.elements['status']);
            if(!form.elements['employee_id'] || !form.elements['month'] || !form.elements['amount'] || !form.elements['status']) {
                alert('表单字段缺失，请刷新页面！');
                return;
            }
            const id = form.elements['id'] ? form.elements['id'].value : '';
            const data = {
                employee_id: parseInt(form.elements['employee_id'].value, 10),
                month: form.elements['month'].value.slice(0, 7),
                amount: parseFloat(form.elements['amount'].value),
                status: form.elements['status'].value
            };
            if (id) {
                fetch(`http://localhost:5000/api/salary/${id}`, {
                    method: 'PUT',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data)
                }).then(r=>r.json()).then(res=>{
                    if(res.success) {
                        alert(res.msg || '工资记录更新成功');
                        form.reset();
                        closeSalaryModal();
                        loadSalary();
                    } else {
                        alert('更新失败: ' + (res.msg || '未知错误'));
                    }
                }).catch(error => {
                    console.error('更新工资记录失败:', error);
                    alert('更新失败，请检查网络连接');
                });
            } else {
                fetch('http://localhost:5000/api/salary', {
                    method: 'POST',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data)
                }).then(r=>r.json()).then(res=>{
                    if(res.success) {
                        alert(res.msg || '工资记录添加成功');
                        form.reset();
                        closeSalaryModal();
                        loadSalary();
                    } else {
                        alert('添加失败: ' + (res.msg || '未知错误'));
                    }
                }).catch(error => {
                    console.error('添加工资记录失败:', error);
                    alert('添加失败，请检查网络连接');
                });
            }
        });
    }
});
window.openSalaryModal = function() {
    document.getElementById('salaryModal').style.display = '';
    const form = document.getElementById('salaryForm');
    if(form) {
        form.reset();
        if(form.id) form.id.value = '';
    }
};
window.closeSalaryModal = function() {
    document.getElementById('salaryModal').style.display = 'none';
};
window.onload = loadSalary;
