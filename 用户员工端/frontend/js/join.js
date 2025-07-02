// 物业加盟前端交互
function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }

function loadJoins() {
    fetch('http://localhost:5000/api/property_join')
        .then(r => r.json())
        .then(res => {
            const tbody = $('#joinTable tbody');
            tbody.innerHTML = '';
            if (Array.isArray(res.property_join) && res.property_join.length) {
                res.property_join.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row.id||''}</td>
                        <td>${row.property_name||''}</td>
                        <td>${row.contact||''}</td>
                        <td>${row.phone||''}</td>
                        <td>${row.status||''}</td>
                        <td>
                            <button class="module-btn" onclick="approveJoin(event, ${row.id})">通过</button>
                            <button class="module-btn" onclick="rejectJoin(event, ${row.id})">退回</button>
                            <button class="module-btn" onclick="deleteJoin(${row.id})">删除</button>
                        </td>`;
                    tbody.appendChild(tr);
                });
            } else {
                tbody.innerHTML = '<tr><td colspan="6">暂无数据</td></tr>';
            }
        });
}
window.approveJoin = function(e, id) {
    if(e) e.preventDefault();
    console.log('POST approve', id);
    fetch(`http://localhost:5000/api/property_join/${id}/approve`, {method:'POST'})
        .then(r=>r.json()).then(res=>{alert(res.msg);loadJoins();});
};
window.rejectJoin = function(e, id) {
    if(e) e.preventDefault();
    console.log('POST reject', id);
    fetch(`http://localhost:5000/api/property_join/${id}/reject`, {method:'POST'})
        .then(r=>r.json()).then(res=>{alert(res.msg);loadJoins();});
};
window.deleteJoin = function(id) {
    if(!confirm('确定要删除该加盟申请吗？')) return;
    fetch(`http://localhost:5000/api/property_join/${id}`, {method:'DELETE'})
        .then(r=>r.json()).then(res=>{loadJoins();});
};
window.openJoinModal = function() {
    document.getElementById('joinModal').style.display = 'block';
}
window.closeJoinModal = function() {
    document.getElementById('joinModal').style.display = 'none';
}
// 表单提交处理
const joinForm = document.getElementById('joinForm');
if (joinForm) {
    joinForm.onsubmit = function(e) {
        e.preventDefault();
        const formData = new FormData(joinForm);
        const data = {
            property_name: formData.get('property_name'),
            contact: formData.get('contact'),
            phone: formData.get('phone'),
            status: formData.get('status')
        };
        fetch('http://localhost:5000/api/property_join', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(r => r.json())
        .then(res => {
            alert(res.msg);
            if (res.success) {
                closeJoinModal();
                loadJoins();
            }
        });
    }
}
window.onload = loadJoins;
