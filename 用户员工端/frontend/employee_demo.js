window.onload = function() {
    var addBtn = document.getElementById('addEmployeeBtn');
    var modal = document.getElementById('employeeModal');
    var closeBtn = document.getElementById('closeModal');
    var cancelBtn = document.getElementById('cancelBtn');
    var form = document.getElementById('employeeForm');
    if (addBtn && modal) {
        console.log('绑定新增员工按钮事件成功');
        addBtn.onclick = function () {
            console.log('点击了新增员工按钮');
            modal.style.display = 'block';
        }
    }
    if (closeBtn) closeBtn.onclick = function() { modal.style.display = 'none'; };
    if (cancelBtn) cancelBtn.onclick = function() { modal.style.display = 'none'; };
    if (form) form.onsubmit = function(e) {
        e.preventDefault();
        alert('员工信息已保存: ' + document.getElementById('emp_name').value);
        modal.style.display = 'none';
        form.reset();
    }
};
