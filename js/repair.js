// 报修列表与提交、编辑、删除
const user = JSON.parse(localStorage.getItem('user') || '{}');
if (document.getElementById('repairList')) {
    function loadRepairs() {
        apiRequest('/repairs').then(res => {
            if (res.success) {
                document.getElementById('repairList').innerHTML = res.repairs.map(r =>
                    `<div style='margin-bottom:16px;'>
                        <b>用户ID:</b> ${r.user_id} <br><b>描述:</b> ${r.description} <br><b>状态:</b> ${r.status} <br><small>${r.created_at}</small><br>
                        <button onclick="editRepair(${r.id}, '${r.description.replace(/'/g, '\'')}', '${r.status}')">编辑</button>
                        <button onclick="deleteRepair(${r.id})">删除</button>
                    </div>`
                ).join('<hr>');
            }
        });
    }
    window.editRepair = function(id, description, status) {
        document.getElementById('editRepairModal').style.display = 'block';
        document.getElementById('editRepairModal').innerHTML = `
            <div style='background:#fff;padding:16px;border:1px solid #ccc;'>
                <h4>编辑报修</h4>
                <label>描述：<textarea id='edit_repair_desc'>${description}</textarea></label><br>
                <label>状态：<input type='text' id='edit_repair_status' value='${status}'></label><br>
                <button onclick='saveRepair(${id})'>保存</button>
                <button onclick="closeRepairModal()">取消</button>
            </div>`;
    }
    window.saveRepair = function(id) {
        const description = document.getElementById('edit_repair_desc').value;
        const status = document.getElementById('edit_repair_status').value;
        apiRequest(`/repairs/${id}`, 'PUT', { description, status }).then(res => {
            alert(res.msg);
            closeRepairModal();
            loadRepairs();
        });
    }
    window.closeRepairModal = function() {
        document.getElementById('editRepairModal').style.display = 'none';
        document.getElementById('editRepairModal').innerHTML = '';
    }
    window.deleteRepair = function(id) {
        if (confirm('确定要删除该报修吗？')) {
            apiRequest(`/repairs/${id}`, 'DELETE').then(res => {
                alert(res.msg);
                loadRepairs();
            });
        }
    }
    loadRepairs();
}
if (document.getElementById('repairForm')) {
    document.getElementById('repairForm').onsubmit = function (e) {
        e.preventDefault();
        const description = document.getElementById('repair_desc').value;
        if (!user.id) {
            alert('请先登录');
            window.location.href = 'login.html';
            return;
        }
        apiRequest('/repairs', 'POST', { user_id: user.id, description }).then(res => {
            document.getElementById('repairMsg').innerText = res.msg;
            if (res.success) {
                document.getElementById('repairForm').reset();
                setTimeout(() => location.reload(), 500);
            }
        });
    }
}
