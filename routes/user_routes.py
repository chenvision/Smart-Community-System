from flask import Blueprint, request, jsonify
from database import db
from models import User

user_bp = Blueprint('user', __name__)

@user_bp.route('/api/user/profile', methods=['GET'])
def get_user_profile():
    """获取用户个人信息"""
    try:

        user_id = request.args.get('user_id')
        token = request.headers.get('Authorization') or request.args.get('token')
        

        if not user_id and not token:
            return jsonify({
                'success': False,
                'msg': '请先登录'
            }), 401
        

        user = None
        if token:
            user = User.query.filter_by(token=token).first()
        elif user_id:
            user = User.query.get(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'msg': '用户不存在'
            }), 404
        
        return jsonify({
            'success': True,
            'data': {
                'id': user.id,
                'username': user.username,
                'nickname': user.username, 
                'role': user.role,
                'wechat_bound': False,  
                'phone': '',  
                'email': '',  
                'avatar': '', 
                'created_at': '2024-01-01'  
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'msg': f'获取用户信息失败: {str(e)}'
        }), 500

@user_bp.route('/api/user/profile', methods=['POST'])
def update_user_profile():
    """更新用户个人信息"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'msg': '请求数据为空'
            }), 400
      
        user_id = data.get('user_id') or request.args.get('user_id')
        token = request.headers.get('Authorization') or data.get('token')
        
        if not user_id and not token:
            return jsonify({
                'success': False,
                'msg': '请先登录'
            }), 401
        
      
        user = None
        if token:
            user = User.query.filter_by(token=token).first()
        elif user_id:
            user = User.query.get(user_id)
        
        if not user:
            return jsonify({
                'success': False,
                'msg': '用户不存在'
            }), 404
        
      
        if 'username' in data and data['username'].strip():
           
            existing_user = User.query.filter_by(username=data['username']).first()
            if existing_user and existing_user.id != user.id:
                return jsonify({
                    'success': False,
                    'msg': '用户名已被使用'
                }), 400
            
            user.username = data['username'].strip()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'msg': '个人信息更新成功',
            'data': {
                'id': user.id,
                'username': user.username,
                'nickname': user.username,
                'role': user.role
            }
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'msg': f'更新失败: {str(e)}'
        }), 500

@user_bp.route('/api/user/bind_wechat', methods=['POST'])
def bind_wechat():
    """绑定微信（模拟功能）"""
    try:
        data = request.get_json()
        user_id = data.get('user_id') or request.args.get('user_id')
        
        if not user_id:
            return jsonify({
                'success': False,
                'msg': '请先登录'
            }), 401
        
       
        return jsonify({
            'success': True,
            'msg': '微信绑定成功',
            'wechat_bound': True
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'msg': f'绑定失败: {str(e)}'
        }), 500

@user_bp.route('/api/user/unbind_wechat', methods=['POST'])
def unbind_wechat():
    """解绑微信（模拟功能）"""
    try:
        data = request.get_json()
        user_id = data.get('user_id') or request.args.get('user_id')
        
        if not user_id:
            return jsonify({
                'success': False,
                'msg': '请先登录'
            }), 401
        
       
        return jsonify({
            'success': True,
            'msg': '微信解绑成功',
            'wechat_bound': False
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'msg': f'解绑失败: {str(e)}'
        }), 500

@user_bp.route('/api/user/avatar', methods=['POST'])
def upload_avatar():
    """上传头像（模拟功能）"""
    try:
       
        return jsonify({
            'success': True,
            'msg': '头像上传成功',
            'avatar_url': '/static/images/default_avatar.png'
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'msg': f'上传失败: {str(e)}'
        }), 500
