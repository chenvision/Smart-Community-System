// 审批管理前端
function loadApprovals() {
    apiRequest('/approvals').then(res => {
        if (res.success) {
            document.getElementById('approvalTable').querySelector('tbody').innerHTML = res.approvals.map(a =>
                `<tr>
                    <td>${a.id}</td>
                    <td>${a.type}</td>
                    <td>${a.applicant}</td>
                    <td>${a.status}</td>
                    <td>
                        <button class="module-btn" onclick="showApprovalProgress(${a.id})">进度</button>
                        <button class="module-btn" onclick="editApproval(${a.id}, '${a.type.replace(/'/g, '\'')}', '${a.applicant.replace(/'/g, '\'')}', '${a.detail ? a.detail.replace(/'/g, '\'') : ''}', '${a.status}')">编辑</button>
                        <button class="module-btn" onclick="deleteApproval(${a.id})">删除</button>
                    </td>
                </tr>`
            ).join('');
        }
    });
}

window.showApprovalProgress = function(aid) {
    apiRequest(`/approvals/${aid}/progress`).then(res => {
        if (res.success) {
            const steps = res.nodes.map(n => {
                let color = n.status === '通过' ? '#52c41a' : n.status === '待处理' ? '#faad14' : n.status === '驳回' ? '#f5222d' : '#ccc';
                return `<div style="display:inline-block;margin-right:24px;">
                    <div style="width:20px;height:20px;border-radius:50%;background:${color};display:inline-block;text-align:center;line-height:20px;color:#fff;">${n.node_order}</div>
                    <div style="text-align:center;font-size:12px;">${n.node_name}<br><span style='color:#888;'>${n.approver}</span><br><span style='color:#888;'>${n.status}</span></div>
                </div>`;
            }).join('<span style="display:inline-block;width:32px;height:2px;background:#ccc;vertical-align:10px;"></span>');
            document.getElementById('apprMsg').innerHTML = `<div style='background:#fff;padding:16px 24px;border:1px solid #eee;border-radius:8px;box-shadow:0 2px 8px #eee;margin-bottom:18px;'>
                <b>审批进度</b><br>${steps}
                <br><button class='module-btn' onclick='document.getElementById("apprMsg").innerHTML="";'>关闭</button>
            </div>`;
        }
    });
}

// 新增审批时支持多级节点配置
if (document.getElementById('approvalForm')) {
    // 动态添加节点
    let nodes = [{node_name:'部门审批', approver:''}, {node_name:'人事审批', approver:''}];
    const nodeList = document.createElement('div');
    nodeList.id = 'approvalNodes';
    function renderNodes() {
        nodeList.innerHTML = nodes.map((n,i)=>
            `<div style='margin-bottom:8px;'>
                <input placeholder='节点名称' value='${n.node_name}' onchange='this.parentNode.parentNode.nodes[${i}].node_name=this.value'>
                <input placeholder='审批人' value='${n.approver}' onchange='this.parentNode.parentNode.nodes[${i}].approver=this.value'>
                <button type='button' onclick='this.parentNode.parentNode.nodes.splice(${i},1);this.parentNode.parentNode.renderNodes()'>删除</button>
            </div>`
        ).join('') + `<button type='button' onclick='this.parentNode.parentNode.nodes.push({node_name:"",approver:""});this.parentNode.parentNode.renderNodes()'>添加节点</button>`;
    }
    nodeList.nodes = nodes;
    nodeList.renderNodes = renderNodes;
    renderNodes();
    document.getElementById('approvalForm').appendChild(nodeList);
    document.getElementById('approvalForm').onsubmit = function (e) {
        e.preventDefault();
        const type = this.querySelector('[name="type"]').value;
        const applicant = this.querySelector('[name="applicant"]').value;
        const detail = '';
        apiRequest('/approvals', 'POST', { type, applicant, detail, nodes: nodes }).then(res => {
            document.getElementById('apprMsg').innerText = res.msg;
            if (res.success) {
                this.reset();
                loadApprovals();
            }
        });
    }
}

// 页面初始化
window.addEventListener('DOMContentLoaded', function() {
    loadApprovals();
});

window.editApproval = function(id, type, applicant, detail, status) {
    document.getElementById('apprMsg').innerHTML = `<div style='background:#fff;padding:16px;border:1px solid #ccc;'>
        <h4>编辑审批</h4>
        <label>类型：<input type='text' id='edit_appr_type' value='${type}'></label><br>
        <label>申请人：<input type='text' id='edit_appr_applicant' value='${applicant}'></label><br>
        <label>详情：<textarea id='edit_appr_detail'>${detail}</textarea></label><br>
        <label>状态：<input type='text' id='edit_appr_status' value='${status}'></label><br>
        <button onclick='saveApproval(${id})'>保存</button>
        <button onclick='loadApprovals()'>取消</button>
    </div>`;
}
window.saveApproval = function(id) {
    const type = document.getElementById('edit_appr_type').value;
    const applicant = document.getElementById('edit_appr_applicant').value;
    const detail = document.getElementById('edit_appr_detail').value;
    const status = document.getElementById('edit_appr_status').value;
    apiRequest(`/approvals/${id}`, 'PUT', { type, applicant, detail, status }).then(res => {
        alert(res.msg);
        document.getElementById('apprMsg').innerHTML = '';
        loadApprovals();
    });
}
window.deleteApproval = function(id) {
    if (confirm('确定要删除该审批吗？')) {
        apiRequest(`/approvals/${id}`, 'DELETE').then(res => {
            alert(res.msg);
            loadApprovals();
        });
    }
}
if (document.getElementById('approvalForm')) {
    document.getElementById('approvalForm').onsubmit = function (e) {
        e.preventDefault();
        const type = document.getElementById('appr_type').value;
        const applicant = document.getElementById('appr_applicant').value;
        const detail = document.getElementById('appr_detail').value;
        apiRequest('/approvals', 'POST', { type, applicant, detail }).then(res => {
            document.getElementById('apprMsg').innerText = res.msg;
            if (res.success) {
                document.getElementById('approvalForm').reset();
                loadApprovals();
            }
        });
    }
}
if (document.getElementById('approvalList')) loadApprovals();
