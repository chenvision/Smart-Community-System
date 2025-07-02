"""
Utility Functions
工具函数模块
"""

import os
import uuid
import json
from datetime import datetime, date
from decimal import Decimal
from functools import wraps
from flask import request, jsonify, current_app
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from werkzeug.utils import secure_filename
from extensions import db


def allowed_file(filename):
    """检查文件扩展名是否允许"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']


def generate_unique_filename(filename):
    """生成唯一的文件名"""
    if filename == '':
        return None
    
    # 获取文件扩展名
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    
    # 生成唯一文件名
    unique_filename = f"{uuid.uuid4().hex}.{ext}" if ext else uuid.uuid4().hex
    
    return unique_filename


def save_uploaded_file(file, subfolder=''):
    """保存上传的文件"""
    if file and allowed_file(file.filename):
        # 生成安全的文件名
        original_filename = secure_filename(file.filename)
        unique_filename = generate_unique_filename(original_filename)
        
        # 创建保存路径
        upload_folder = current_app.config['UPLOAD_FOLDER']
        if subfolder:
            upload_folder = os.path.join(upload_folder, subfolder)
            os.makedirs(upload_folder, exist_ok=True)
        
        file_path = os.path.join(upload_folder, unique_filename)
        
        # 保存文件
        file.save(file_path)
        
        return {
            'filename': unique_filename,
            'original_filename': original_filename,
            'file_path': file_path,
            'relative_path': os.path.relpath(file_path, current_app.config['UPLOAD_FOLDER'])
        }
    
    return None


def delete_file(file_path):
    """删除文件"""
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            return True
    except Exception as e:
        current_app.logger.error(f"Error deleting file {file_path}: {str(e)}")
    return False


def json_serializer(obj):
    """JSON序列化器，处理特殊类型"""
    if isinstance(obj, datetime):
        return obj.isoformat()
    elif isinstance(obj, date):
        return obj.isoformat()
    elif isinstance(obj, Decimal):
        return float(obj)
    raise TypeError(f"Object of type {type(obj)} is not JSON serializable")


def paginate_query(query, page=1, per_page=20):
    """分页查询"""
    try:
        page = int(page) if page else 1
        per_page = int(per_page) if per_page else 20
        per_page = min(per_page, 100)  # 限制每页最大数量
        
        pagination = query.paginate(
            page=page,
            per_page=per_page,
            error_out=False
        )
        
        return {
            'items': [item.to_dict() for item in pagination.items],
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': pagination.page,
            'per_page': pagination.per_page,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev,
            'next_page': pagination.next_num if pagination.has_next else None,
            'prev_page': pagination.prev_num if pagination.has_prev else None
        }
    except Exception as e:
        current_app.logger.error(f"Pagination error: {str(e)}")
        return {
            'items': [],
            'total': 0,
            'pages': 0,
            'current_page': 1,
            'per_page': per_page,
            'has_next': False,
            'has_prev': False,
            'next_page': None,
            'prev_page': None
        }


def validate_json_data(required_fields=None, optional_fields=None):
    """验证JSON数据装饰器"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                return jsonify({'error': 'Content-Type must be application/json'}), 400
            
            data = request.get_json()
            if not data:
                return jsonify({'error': 'No JSON data provided'}), 400
            
            # 检查必需字段
            if required_fields:
                missing_fields = [field for field in required_fields if field not in data]
                if missing_fields:
                    return jsonify({
                        'error': 'Missing required fields',
                        'missing_fields': missing_fields
                    }), 400
            
            # 过滤允许的字段
            if optional_fields:
                all_fields = (required_fields or []) + optional_fields
                filtered_data = {k: v for k, v in data.items() if k in all_fields}
                request.json = filtered_data
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator


def jwt_required_with_user():
    """JWT认证装饰器，返回当前用户"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            verify_jwt_in_request()
            current_user_id = get_jwt_identity()
            
            from app.models import User
            current_user = User.query.get(current_user_id)
            if not current_user or not current_user.is_active:
                return jsonify({'error': 'User not found or inactive'}), 401
            
            return f(current_user, *args, **kwargs)
        return decorated_function
    return decorator


def admin_required():
    """管理员权限装饰器"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            verify_jwt_in_request()
            current_user_id = get_jwt_identity()
            
            from app.models import User
            current_user = User.query.get(current_user_id)
            if not current_user or not current_user.is_active or not current_user.is_admin:
                return jsonify({'error': 'Admin privileges required'}), 403
            
            return f(current_user, *args, **kwargs)
        return decorated_function
    return decorator


def handle_database_error(f):
    """数据库错误处理装饰器"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except Exception as e:
            db.session.rollback()
            current_app.logger.error(f"Database error in {f.__name__}: {str(e)}")
            return jsonify({'error': 'Database operation failed'}), 500
    return decorated_function


def format_response(data=None, message=None, status_code=200):
    """格式化API响应"""
    response = {}
    
    if data is not None:
        response['data'] = data
    
    if message:
        response['message'] = message
    
    response['success'] = 200 <= status_code < 300
    response['timestamp'] = datetime.utcnow().isoformat()
    
    return jsonify(response), status_code


def get_request_params():
    """获取请求参数"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    search = request.args.get('search', '', type=str)
    sort_by = request.args.get('sort_by', 'id', type=str)
    sort_order = request.args.get('sort_order', 'asc', type=str)
    
    return {
        'page': page,
        'per_page': per_page,
        'search': search,
        'sort_by': sort_by,
        'sort_order': sort_order
    }
