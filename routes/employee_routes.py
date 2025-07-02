from flask import Blueprint, request, jsonify
from database import db
from models import Employee

employee_bp = Blueprint('employee', __name__)

# 添加员工
@employee_bp.route('/employees', methods=['POST'])
def add_employee():
    data = request.get_json()
    new_employee = Employee(
        name=data['name'],
        position=data['position'],
        phone=data['phone'],
        join_date=data['join_date'],
        status=data['status']
    )
    db.session.add(new_employee)
    db.session.commit()
    return jsonify(new_employee.to_dict()), 201

# 获取所有员工
@employee_bp.route('/employees', methods=['GET'])
def get_employees():
    employees = Employee.query.all()
    return jsonify([emp.to_dict() for emp in employees])

@employee_bp.route('/api/employees', methods=['GET'])
def get_employees_api():
    """获取员工列表 - API格式"""
    employees = Employee.query.all()
    return jsonify({
        'success': True,
        'employees': [emp.to_dict() for emp in employees]
    })

# 获取单个员工
@employee_bp.route('/employees/<int:id>', methods=['GET'])
def get_employee(id):
    employee = Employee.query.get(id)
    if employee:
        return jsonify(employee.to_dict())
    return jsonify({"message": "Employee not found"}), 404

# 更新员工
@employee_bp.route('/employees/<int:id>', methods=['PUT'])
def update_employee(id):
    data = request.get_json()
    employee = Employee.query.get(id)
    if not employee:
        return jsonify({"message": "Employee not found"}), 404
    employee.name = data['name']
    employee.position = data['position']
    employee.phone = data['phone']
    employee.join_date = data['join_date']
    employee.status = data['status']
    db.session.commit()
    return jsonify(employee.to_dict())

# 删除员工
@employee_bp.route('/employees/<int:id>', methods=['DELETE'])
def delete_employee(id):
    employee = Employee.query.get(id)
    if not employee:
        return jsonify({"message": "Employee not found"}), 404
    db.session.delete(employee)
    db.session.commit()
    return jsonify({"message": "Employee deleted"}), 200
