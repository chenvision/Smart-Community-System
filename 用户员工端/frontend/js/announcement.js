// 公告列表与发布、编辑、删除
const user = JSON.parse(localStorage.getItem('user') || '{}');
if (document.getElementById('announcementList')) {
    function loadAnnouncements() {
        apiRequest('/announcements').then(res => {
            if (res.success) {
                document.getElementById('announcementList').innerHTML = res.announcements.map(a =>
                    `<div style='margin-bottom:16px;'>
                        <b>${a.title}</b><br>${a.content}<br><small>${a.created_at}</small><br>
                        <button onclick="editAnn(${a.id}, '${a.title.replace(/'/g, '\'')}','${a.content.replace(/'/g, '\'')}')">编辑</button>
                        <button onclick="deleteAnn(${a.id})">删除</button>
                    </div>`
                ).join('<hr>');
            }
        });
    }
    window.editAnn = function(id, title, content) {
        document.getElementById('editAnnModal').style.display = 'block';
        document.getElementById('editAnnModal').innerHTML = `
            <div style='background:#fff;padding:16px;border:1px solid #ccc;'>
                <h4>编辑公告</h4>
                <label>标题：<input type='text' id='edit_ann_title' value='${title}'></label><br>
                <label>内容：<textarea id='edit_ann_content'>${content}</textarea></label><br>
                <button onclick='saveAnn(${id})'>保存</button>
                <button onclick="closeAnnModal()">取消</button>
            </div>`;
    }
    window.saveAnn = function(id) {
        const title = document.getElementById('edit_ann_title').value;
        const content = document.getElementById('edit_ann_content').value;
        apiRequest(`/announcements/${id}`, 'PUT', { title, content }).then(res => {
            alert(res.msg);
            closeAnnModal();
            loadAnnouncements();
        });
    }
    window.closeAnnModal = function() {
        document.getElementById('editAnnModal').style.display = 'none';
        document.getElementById('editAnnModal').innerHTML = '';
    }
    window.deleteAnn = function(id) {
        if (confirm('确定要删除该公告吗？')) {
            apiRequest(`/announcements/${id}`, 'DELETE').then(res => {
                alert(res.msg);
                loadAnnouncements();
            });
        }
    }
    loadAnnouncements();
}
if (document.getElementById('announcementForm')) {
    document.getElementById('announcementForm').onsubmit = function (e) {
        e.preventDefault();
        const title = document.getElementById('ann_title').value;
        const content = document.getElementById('ann_content').value;
        apiRequest('/announcements', 'POST', { title, content }).then(res => {
            document.getElementById('annMsg').innerText = res.msg;
            if (res.success) {
                document.getElementById('announcementForm').reset();
                setTimeout(() => location.reload(), 500);
            }
        });
    }
}
