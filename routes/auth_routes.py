from flask import Blueprint, request, jsonify
from database import db
from models import User
import hashlib
import uuid

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'success': False, 'msg': '用户名和密码不能为空'})
    
    # 查找用户
    user = User.query.filter_by(username=username).first()
    
    # 简单密码验证（实际项目中应使用加密）
    if user and user.password == password:
        # 生成token
        token = str(uuid.uuid4())
        user.token = token
        db.session.commit()
        
        return jsonify({
            'success': True,
            'id': user.id,
            'username': user.username,
            'role': user.role,
            'token': token,
            'msg': '登录成功'
        })
    else:
        return jsonify({'success': False, 'msg': '用户名或密码错误'})

@auth_bp.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'user')
    
    if not username or not password:
        return jsonify({'success': False, 'msg': '用户名和密码不能为空'})
    
    # 检查用户是否已存在
    existing_user = User.query.filter_by(username=username).first()
    if existing_user:
        return jsonify({'success': False, 'msg': '用户名已存在'})
    
    # 创建新用户
    new_user = User(
        username=username,
        password=password,  # 实际项目中应加密
        role=role
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'success': True, 'msg': '注册成功'})

@auth_bp.route('/api/logout', methods=['POST'])
def logout():
    # 简单的登出处理
    return jsonify({'success': True, 'msg': '登出成功'})

@auth_bp.route('/api/change_password', methods=['POST'])
def change_password():
    """修改密码"""
    data = request.get_json()
    username = data.get('username')
    old_password = data.get('old_password')
    new_password = data.get('new_password')

    if not username or not old_password or not new_password:
        return jsonify({
            'success': False,
            'msg': '参数不完整'
        }), 400

    # 查找用户
    user = User.query.filter_by(username=username).first()

    if user and user.password == old_password:
        user.password = new_password
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '密码修改成功'
        })
    else:
        return jsonify({
            'success': False,
            'msg': '原密码错误'
        }), 400
