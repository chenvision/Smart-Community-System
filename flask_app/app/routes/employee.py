"""
Employee Routes
员工管理相关路由
"""

from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from sqlalchemy import or_
from app.models import Employee, User
from app.utils import (
    validate_json_data, format_response, handle_database_error,
    jwt_required_with_user, admin_required, paginate_query, get_request_params
)
from extensions import db

employee_bp = Blueprint('employee', __name__)


@employee_bp.route('/', methods=['GET'])
@jwt_required()
def get_employees():
    """获取员工列表"""
    params = get_request_params()
    
    # 构建查询
    query = Employee.query
    
    # 搜索功能
    if params['search']:
        search_term = f"%{params['search']}%"
        query = query.filter(or_(
            Employee.name.like(search_term),
            Employee.employee_id.like(search_term),
            Employee.department.like(search_term),
            Employee.position.like(search_term)
        ))
    
    # 排序
    if hasattr(Employee, params['sort_by']):
        sort_column = getattr(Employee, params['sort_by'])
        if params['sort_order'] == 'desc':
            query = query.order_by(sort_column.desc())
        else:
            query = query.order_by(sort_column.asc())
    
    # 分页
    result = paginate_query(query, params['page'], params['per_page'])
    
    return format_response(data=result)


@employee_bp.route('/<int:employee_id>', methods=['GET'])
@jwt_required()
def get_employee(employee_id):
    """获取单个员工信息"""
    employee = Employee.query.get_or_404(employee_id)
    
    return format_response(data=employee.to_dict())


@employee_bp.route('/', methods=['POST'])
@admin_required()
@validate_json_data(
    required_fields=['user_id', 'employee_id', 'name'],
    optional_fields=['department', 'position', 'phone', 'hire_date', 'salary', 'status']
)
@handle_database_error
def create_employee():
    """创建员工"""
    data = request.get_json()
    
    # 检查用户是否存在
    user = User.query.get(data['user_id'])
    if not user:
        return format_response(message='User not found', status_code=404)
    
    # 检查员工ID是否已存在
    if Employee.query.filter_by(employee_id=data['employee_id']).first():
        return format_response(message='Employee ID already exists', status_code=400)
    
    # 检查用户是否已有员工记录
    if Employee.query.filter_by(user_id=data['user_id']).first():
        return format_response(message='User already has an employee record', status_code=400)
    
    # 创建员工
    employee = Employee(
        user_id=data['user_id'],
        employee_id=data['employee_id'],
        name=data['name'],
        department=data.get('department'),
        position=data.get('position'),
        phone=data.get('phone'),
        salary=data.get('salary'),
        status=data.get('status', 'active')
    )
    
    # 处理入职日期
    if 'hire_date' in data:
        from datetime import datetime
        try:
            employee.hire_date = datetime.strptime(data['hire_date'], '%Y-%m-%d').date()
        except ValueError:
            return format_response(message='Invalid hire_date format. Use YYYY-MM-DD', status_code=400)
    
    db.session.add(employee)
    db.session.commit()
    
    return format_response(
        data=employee.to_dict(),
        message='Employee created successfully',
        status_code=201
    )


@employee_bp.route('/<int:employee_id>', methods=['PUT'])
@admin_required()
@validate_json_data(
    optional_fields=['name', 'department', 'position', 'phone', 'hire_date', 'salary', 'status']
)
@handle_database_error
def update_employee(employee_id):
    """更新员工信息"""
    employee = Employee.query.get_or_404(employee_id)
    data = request.get_json()
    
    # 更新字段
    for field in ['name', 'department', 'position', 'phone', 'salary', 'status']:
        if field in data:
            setattr(employee, field, data[field])
    
    # 处理入职日期
    if 'hire_date' in data:
        from datetime import datetime
        try:
            employee.hire_date = datetime.strptime(data['hire_date'], '%Y-%m-%d').date()
        except ValueError:
            return format_response(message='Invalid hire_date format. Use YYYY-MM-DD', status_code=400)
    
    db.session.commit()
    
    return format_response(
        data=employee.to_dict(),
        message='Employee updated successfully'
    )


@employee_bp.route('/<int:employee_id>', methods=['DELETE'])
@admin_required()
@handle_database_error
def delete_employee(employee_id):
    """删除员工"""
    employee = Employee.query.get_or_404(employee_id)
    
    db.session.delete(employee)
    db.session.commit()
    
    return format_response(message='Employee deleted successfully')


@employee_bp.route('/departments', methods=['GET'])
@jwt_required()
def get_departments():
    """获取所有部门列表"""
    departments = db.session.query(Employee.department).distinct().filter(
        Employee.department.isnot(None)
    ).all()
    
    department_list = [dept[0] for dept in departments if dept[0]]
    
    return format_response(data=department_list)


@employee_bp.route('/positions', methods=['GET'])
@jwt_required()
def get_positions():
    """获取所有职位列表"""
    positions = db.session.query(Employee.position).distinct().filter(
        Employee.position.isnot(None)
    ).all()
    
    position_list = [pos[0] for pos in positions if pos[0]]
    
    return format_response(data=position_list)


@employee_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_employee_stats():
    """获取员工统计信息"""
    total_employees = Employee.query.count()
    active_employees = Employee.query.filter_by(status='active').count()
    inactive_employees = Employee.query.filter_by(status='inactive').count()
    
    # 按部门统计
    department_stats = db.session.query(
        Employee.department,
        db.func.count(Employee.id)
    ).filter(
        Employee.department.isnot(None)
    ).group_by(Employee.department).all()
    
    return format_response(data={
        'total_employees': total_employees,
        'active_employees': active_employees,
        'inactive_employees': inactive_employees,
        'department_stats': [
            {'department': dept, 'count': count}
            for dept, count in department_stats
        ]
    })
