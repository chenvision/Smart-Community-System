// 员工管理前端
function loadEmployees() {
    apiRequest('/api/employees').then(res => {
        const tbody = document.querySelector('#employeeTable tbody');
        tbody.innerHTML = '';
        if (res.employees && res.employees.length > 0) {
            res.employees.forEach(e => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${e.id}</td>
                    <td>${e.name}</td>
                    <td>${e.position || ''}</td>
                    <td>${e.phone || ''}</td>
                    <td>
                        <button onclick="editEmployee(${e.id}, '${e.name}', '${e.position || ''}', '${e.phone || ''}', '${e.join_date || ''}', '${e.status || ''}')">编辑</button>
                        <button onclick="deleteEmployee(${e.id})">删除</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } else {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan='5' style='text-align:center;'>暂无员工</td>`;
            tbody.appendChild(tr);
        }
    });
}

window.editEmployee = function(id, name, position, phone, join_date, status) {
    document.getElementById('empMsg').innerHTML = `<div style='background:#fff;padding:16px;border:1px solid #ccc;'>
        <h4>编辑员工</h4>
        <label>姓名：<input type='text' id='edit_emp_name' value='${name}'></label><br>
        <label>职位：<input type='text' id='edit_emp_position' value='${position}'></label><br>
        <label>电话：<input type='text' id='edit_emp_phone' value='${phone}'></label><br>
        <label>入职日期：<input type='date' id='edit_emp_join' value='${join_date}'></label><br>
        <label>状态：<input type='text' id='edit_emp_status' value='${status}'></label><br>
        <button onclick='saveEmployee(${id})'>保存</button>
        <button onclick='loadEmployees()'>取消</button>
    </div>`;
}
window.saveEmployee = function(id) {
    const name = document.getElementById('edit_emp_name').value;
    const position = document.getElementById('edit_emp_position').value;
    const phone = document.getElementById('edit_emp_phone').value;
    const join_date = document.getElementById('edit_emp_join').value;
    const status = document.getElementById('edit_emp_status').value;
    apiRequest(`/api/employees/${id}`, 'PUT', { name, position, phone, join_date, status }).then(res => {
        alert(res.msg);
        document.getElementById('empMsg').innerHTML = '';
        loadEmployees();
    });
}
window.deleteEmployee = function(id) {
    if (confirm('确定要删除该员工吗？')) {
        apiRequest(`/api/employees/${id}`, 'DELETE').then(res => {
            alert(res.msg);
            loadEmployees();
        });
    }
}
if (document.getElementById('employeeForm')) {
    document.getElementById('employeeForm').onsubmit = function (e) {
        e.preventDefault();
        const name = document.getElementById('emp_name').value;
        const position = document.getElementById('emp_position').value;
        const phone = document.getElementById('emp_phone').value;
        apiRequest('/api/employees', 'POST', { name, position, phone }).then(res => {
            document.getElementById('empMsg').innerText = res.msg;
            if (res.success) {
                document.getElementById('employeeForm').reset();
                closeEmployeeModal();
                loadEmployees();
            }
        });
    }
}

// 新增员工按钮事件


// 关闭弹窗函数
function closeEmployeeModal() {
    document.getElementById('employeeModal').style.display = 'none';
}
window.closeEmployeeModal = closeEmployeeModal;

window.onload = function() {
    loadEmployees();
    var addBtn = document.getElementById('addEmployeeBtn');
    var modal = document.getElementById('employeeModal');
    if (addBtn && modal) {
        console.log('绑定新增员工按钮事件成功');
        addBtn.onclick = function () {
            console.log('点击了新增员工按钮');
            modal.style.display = 'block';
        }
    } else {
        console.log('addEmployeeBtn 或 employeeModal 未找到', addBtn, modal);
    }
    window.closeEmployeeModal = function() {
        modal.style.display = 'none';
    };
};
