// 物业管理前端
function loadProperties() {
    apiRequest('/api/property').then(res => {
        if (res.success) {
            document.querySelector('#propertyTable tbody').innerHTML = res.property.map(p =>
                `<tr>
                    <td>${p.id}</td>
                    <td>${p.name}</td>
                    <td>${p.address}</td>
                    <td>${p.contact}</td>
                    <td>
                        <button onclick="editProperty(${p.id}, '${p.name}', '${p.address}', '${p.contact}', ${p.lng}, ${p.lat}, '${p.status}')">编辑</button>
                        <button onclick="deleteProperty(${p.id})">删除</button>
                    </td>
                </tr>`
            ).join('');
        }
    });
}
window.editProperty = function(id, name, address, lng, lat, status) {
    document.getElementById('propMsg').innerHTML = `<div style='background:#fff;padding:16px;border:1px solid #ccc;'>
        <h4>编辑物业</h4>
        <label>名称：<input type='text' id='edit_prop_name' value='${name}'></label><br>
        <label>地址：<input type='text' id='edit_prop_address' value='${address}'></label><br>
        <label>经度：<input type='number' id='edit_prop_lng' value='${lng}' step='0.000001'></label><br>
        <label>纬度：<input type='number' id='edit_prop_lat' value='${lat}' step='0.000001'></label><br>
        <label>状态：<input type='text' id='edit_prop_status' value='${status}'></label><br>
        <button onclick='saveProperty(${id})'>保存</button>
        <button onclick='closePropertyModal()'>取消</button>
    </div>`;
}
window.saveProperty = function(id) {
    const name = document.getElementById('edit_prop_name').value;
    const address = document.getElementById('edit_prop_address').value;
    const lng = parseFloat(document.getElementById('edit_prop_lng').value);
    const lat = parseFloat(document.getElementById('edit_prop_lat').value);
    const status = document.getElementById('edit_prop_status').value;
    apiRequest(`/api/property/${id}`, 'PUT', { name, address, lng, lat, status }).then(res => {
        alert(res.msg);
        document.getElementById('propMsg').innerHTML = '';
        loadProperties();
    });
}
// 新增/编辑弹窗
window.openPropertyModal = function(data) {
    document.getElementById('propertyModal').style.display = 'block';
    const form = document.getElementById('propertyForm');
    if (form) {
        form.reset();
        if (data) {
            form.elements['id'].value = data.id || '';
            form.elements['name'].value = data.name || '';
            form.elements['address'].value = data.address || '';
            form.elements['contact'].value = data.contact || '';
        } else {
            form.elements['id'].value = '';
        }
    }
};
window.closePropertyModal = function() {
    document.getElementById('propertyModal').style.display = 'none';
};

// 编辑按钮调用示例（如表格操作列）
window.editProperty = function(id, name, address, contact) {
    openPropertyModal({ id, name, address, contact });
};

// 删除按钮
window.deleteProperty = function(id) {
    if (confirm('确定要删除该物业吗？')) {
        apiRequest(`/api/property/${id}`, 'DELETE').then(res => {
            alert(res.msg);
            loadProperties();
        });
    }
};

// 表单提交：支持新增和编辑
const propertyForm = document.getElementById('propertyForm');
if (propertyForm) {
    propertyForm.onsubmit = function(e) {
        e.preventDefault();
        const form = e.target;
        const id = form.elements['id'].value;
        const name = form.elements['name'].value;
        const address = form.elements['address'].value;
        const contact = form.elements['contact'].value;
        const payload = { name, address, contact };
        if (id) {
            // 编辑
            apiRequest(`/api/property/${id}`, 'PUT', payload).then(res => {
                alert(res.msg);
                if (res.success) {
                    closePropertyModal();
                    loadProperties();
                }
            });
        } else {
            // 新增
            apiRequest('/api/property', 'POST', payload).then(res => {
                alert(res.msg);
                if (res.success) {
                    closePropertyModal();
                    loadProperties();
                }
            });
        }
    }
}

window.deleteProperty = function(id) {
    if (confirm('确定要删除该物业吗？')) {
        apiRequest(`/api/property/${id}`, 'DELETE').then(res => {
            alert(res.msg);
            loadProperties();
        });
    }
}

if (document.getElementById('propertyList')) loadProperties();

window.locateProperty = function(lng, lat) {
    if(window.map && typeof window.map.setCenter === 'function') {
        window.map.setCenter([lng, lat]);
        alert('已定位到该物业');
    } else {
        alert('地图未初始化');
    }
};
document.getElementById('refreshPropertyBtn') && (document.getElementById('refreshPropertyBtn').onclick = loadProperties);
