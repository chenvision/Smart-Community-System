// 考勤管理前端交互
// 显示新增考勤弹窗
function openAttendanceModal() {
    document.getElementById('attendanceModal').style.display = 'block';
    // 强制重置类型字段为“上班”
    var statusSelect = document.querySelector('#attendanceForm select[name="status"]');
    if (statusSelect) statusSelect.value = '上班';
    // 同时重置其它字段
    var form = document.getElementById('attendanceForm');
    var statusSelect = document.querySelector('#attendanceForm select[name="status"]');
    if (form) {
        if (form.elements['id']) form.elements['id'].value = '';
        if (form.elements['employee_id']) form.elements['employee_id'].value = '';
        if (form.elements['date']) form.elements['date'].value = '';
        if (statusSelect) {
            statusSelect.value = '上班';
        } else {
            console.warn('未找到 status select 元素！');
        }
        if (form.elements['remark']) form.elements['remark'].value = '';
    } else {
        console.warn('未找到 attendanceForm 表单！');
    }
}
// 关闭考勤弹窗
function closeAttendanceModal() {
    document.getElementById('attendanceModal').style.display = 'none';
}
window.openAttendanceModal = openAttendanceModal;
window.closeAttendanceModal = closeAttendanceModal;

function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }

function loadAttendance() {
    fetch('http://localhost:5000/api/attendance')
        .then(r => r.json())
        .then(res => {
            const tbody = $('#attendanceTable tbody');
            tbody.innerHTML = '';
            if (res.success && res.attendance.length) {
                res.attendance.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row.id||''}</td>
                        <td>${row.employee_id||''}</td>
                        <td>${row.date||''}</td>
                        <td>${row.status||''}</td>
                        <td>${row.remark||''}</td>
                        <td>
                            <button class="module-btn" onclick="editAttendance(${row.id})">编辑</button>
                            <button class="module-btn" onclick="deleteAttendance(${row.id})">删除</button>
                        </td>`;
                    tbody.appendChild(tr);
                });
            } else {
                tbody.innerHTML = '<tr><td colspan="6">暂无数据</td></tr>';
            }
        });
}
window.editAttendance = function(id) {
    fetch('http://localhost:5000/api/attendance')
        .then(r=>r.json())
        .then(res=>{
            const row = res.attendance.find(r=>r.id==id);
            if(row) {
                $('#attendanceForm').id.value = row.id;
                $('#attendanceForm').employee_id.value = row.employee_id;
                $('#attendanceForm').date.value = row.date;
                $('#attendanceForm').status.value = row.status;
                $('#attendanceForm').remark.value = row.remark;
            }
        });
}
window.deleteAttendance = function(id) {
    if(!confirm('确定要删除该考勤记录吗？')) return;
    fetch(`http://localhost:5000/api/attendance/${id}`, {method:'DELETE'})
        .then(r=>r.json()).then(res=>{loadAttendance();});
};
window.onload = function() {
    loadAttendance();
    var form = document.getElementById('attendanceForm');
    if (form) {
        form.onsubmit = function(e) {
            e.preventDefault();
            // 判空保护
            var employee_id = form.elements['employee_id'] ? form.elements['employee_id'].value : '';
            var date = form.elements['date'] ? form.elements['date'].value : '';
            var status = form.elements['status'] ? form.elements['status'].value : '';
            var remark = form.elements['remark'] ? form.elements['remark'].value : '';
            console.log('employee_id:', employee_id);
            console.log('date:', date);
            console.log('status:', status);
            console.log('remark:', remark);
            if (!employee_id || !date || !status) {
                alert('员工ID、日期、类型不能为空');
                return;
            }
            const id = form.elements['id'] ? form.elements['id'].value : '';
            const data = {
                employee_id,
                date,
                status,
                remark
            };

            if (id) {
                fetch(`http://localhost:5000/api/attendance/${id}`, {
                    method: 'PUT',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data)
                }).then(r=>r.json()).then(res=>{
                    alert(res.msg || (res.success ? '保存成功' : '保存失败'));
                    if(res.success) form.reset();
                    loadAttendance();
                });
            } else {
                fetch('http://localhost:5000/api/attendance', {
                    method: 'POST',
                    headers: {'Content-Type':'application/json'},
                    body: JSON.stringify(data)
                }).then(r=>r.json()).then(res=>{
                    alert(res.msg || (res.success ? '保存成功' : '保存失败'));
                    if(res.success) form.reset();
                    loadAttendance();
                });
            }
        };
    }
};
