// 活动列表与发布、报名、评价、编辑、删除
const user = JSON.parse(localStorage.getItem('user') || '{}');
if (document.getElementById('activityList')) {
    function loadActivities() {
        apiRequest('/activities').then(res => {
            if (res.success) {
                document.getElementById('activityList').innerHTML = res.activities.map(a =>
                    `<div style="margin-bottom:20px;">
                        <b>${a.title}</b><br>${a.content}<br><small>${a.created_at}</small><br>
                        <button onclick="signupActivity(${a.id})">我要报名</button>
                        <button onclick="editActivity(${a.id}, '${a.title.replace(/'/g, '\'')}', '${a.content.replace(/'/g, '\'')}')">编辑</button>
                        <button onclick="deleteActivity(${a.id})">删除</button>
                        <form onsubmit="return commentActivity(event, ${a.id})">
                            <input type="text" id="comment_${a.id}" placeholder="写下你的评价" required style="width:200px;">
                            <button type="submit">评价</button>
                        </form>
                        <div id="signup_list_${a.id}"></div>
                        <div id="comment_list_${a.id}"></div>
                    </div>`
                ).join('<hr>');
                res.activities.forEach(a => {
                    loadSignups(a.id);
                    loadComments(a.id);
                });
            }
        });
    }
    window.signupActivity = function(aid) {
        if (!user.id) {
            alert('请先登录');
            window.location.href = 'login.html';
            return;
        }
        apiRequest(`/activities/${aid}/signup`, 'POST', { user_id: user.id }).then(res => {
            document.getElementById('signupMsg').innerText = res.msg;
            loadSignups(aid);
        });
    }
    window.commentActivity = function(e, aid) {
        e.preventDefault();
        if (!user.id) {
            alert('请先登录');
            window.location.href = 'login.html';
            return false;
        }
        const comment = document.getElementById(`comment_${aid}`).value;
        apiRequest(`/activities/${aid}/comment`, 'POST', { user_id: user.id, comment }).then(res => {
            document.getElementById('commentMsg').innerText = res.msg;
            document.getElementById(`comment_${aid}`).value = '';
            loadComments(aid);
        });
        return false;
    }
    window.editActivity = function(id, title, content) {
        document.getElementById('editActivityModal').style.display = 'block';
        document.getElementById('editActivityModal').innerHTML = `
            <div style='background:#fff;padding:16px;border:1px solid #ccc;'>
                <h4>编辑活动</h4>
                <label>标题：<input type='text' id='edit_act_title' value='${title}'></label><br>
                <label>内容：<textarea id='edit_act_content'>${content}</textarea></label><br>
                <button onclick='saveActivity(${id})'>保存</button>
                <button onclick="closeActivityModal()">取消</button>
            </div>`;
    }
    window.saveActivity = function(id) {
        const title = document.getElementById('edit_act_title').value;
        const content = document.getElementById('edit_act_content').value;
        apiRequest(`/activities/${id}`, 'PUT', { title, content }).then(res => {
            alert(res.msg);
            closeActivityModal();
            loadActivities();
        });
    }
    window.closeActivityModal = function() {
        document.getElementById('editActivityModal').style.display = 'none';
        document.getElementById('editActivityModal').innerHTML = '';
    }
    window.deleteActivity = function(id) {
        if (confirm('确定要删除该活动吗？')) {
            apiRequest(`/activities/${id}`, 'DELETE').then(res => {
                alert(res.msg);
                loadActivities();
            });
        }
    }
    function loadSignups(aid) {
        apiRequest(`/activities/${aid}/signups`).then(res => {
            if (res.success) {
                document.getElementById(`signup_list_${aid}`).innerHTML = '已报名人数：' + res.signups.length;
            }
        });
    }
    function loadComments(aid) {
        apiRequest(`/activities/${aid}/comments`).then(res => {
            if (res.success) {
                document.getElementById(`comment_list_${aid}`).innerHTML =
                    res.comments.map(c => `<div><b>${c.username || '匿名'}</b>: ${c.comment} <small>${c.created_at}</small></div>`).join('');
            }
        });
    }
    loadActivities();
}
if (document.getElementById('addActivityBtn')) {
    document.getElementById('addActivityBtn').onclick = function() {
        document.getElementById('activityModal').style.display = 'block';
    };
}
if (document.getElementById('activityModal')) {
    // 关闭弹窗
    document.querySelectorAll('.module-modal-close').forEach(btn => {
        btn.onclick = function() {
            document.getElementById('activityModal').style.display = 'none';
        };
    });
}
if (document.getElementById('activityForm')) {
    document.getElementById('activityForm').onsubmit = function (e) {
        e.preventDefault();
        const title = document.querySelector('#activityForm [name="title"]').value;
        const content = document.querySelector('#activityForm [name="content"]').value;
        apiRequest('/activities', 'POST', { title, content }).then(res => {
            document.getElementById('actMsg') && (document.getElementById('actMsg').innerText = res.msg);
            if (res.success) {
                document.getElementById('activityForm').reset();
                document.getElementById('activityModal').style.display = 'none';
                setTimeout(() => location.reload(), 500);
            }
        });
    }
}
