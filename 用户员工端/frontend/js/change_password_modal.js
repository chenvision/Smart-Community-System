// 修改密码弹窗 React 组件
const { useState } = React;
const { Modal, Input, message } = antd;

function ChangePasswordModal({visible, onClose}) {
    const [oldPwd, setOldPwd] = useState('');
    const [newPwd, setNewPwd] = useState('');
    const [loading, setLoading] = useState(false);
    function handleOk() {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem('user')||'{}');
        fetch('http://localhost:5000/api/change_password', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({user_id:user.id, old_password:oldPwd, new_password:newPwd})
        }).then(r=>r.json()).then(res=>{
            setLoading(false);
            if(res.success){
                message.success('密码修改成功，请重新登录！');
                onClose();
                setTimeout(()=>{
                    localStorage.removeItem('user');
                    window.location.href = '/login.html';
                }, 1200);
            }else{
                message.error(res.msg||'修改失败');
            }
        }).catch(()=>{
            setLoading(false);
            message.error('网络异常');
        });
    }
    return React.createElement(Modal, {
        title: '修改密码',
        visible,
        onCancel: onClose,
        onOk: handleOk,
        confirmLoading: loading,
        okText: '提交',
        cancelText: '取消'
    },
        React.createElement('div', null,
            React.createElement(Input.Password, {
                placeholder: '请输入旧密码',
                value: oldPwd,
                onChange: e=>setOldPwd(e.target.value),
                style:{marginBottom:16}
            }),
            React.createElement(Input.Password, {
                placeholder: '请输入新密码',
                value: newPwd,
                onChange: e=>setNewPwd(e.target.value)
            })
        )
    );
}
window.ChangePasswordModal = ChangePasswordModal;
