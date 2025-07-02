from flask import Blueprint, request, jsonify
from database import db
from models import Employee
from datetime import datetime, date

attendance_bp = Blueprint('attendance', __name__)

# 模拟考勤数据
attendance_data = [
    {
        'id': 1,
        'employee_id': 1,
        'employee_name': '张三',
        'date': '2024-01-15',
        'check_in': '09:00',
        'check_out': '18:00',
        'status': '正常',
        'work_hours': 8.0
    },
    {
        'id': 2,
        'employee_id': 2,
        'employee_name': '李四',
        'date': '2024-01-15',
        'check_in': '09:15',
        'check_out': '18:30',
        'status': '迟到',
        'work_hours': 8.25
    }
]

@attendance_bp.route('/api/attendance', methods=['GET'])
def get_attendance():
    """获取考勤记录"""
    return jsonify({
        'success': True,
        'data': attendance_data,
        'attendance': attendance_data
    })

@attendance_bp.route('/api/attendance', methods=['POST'])
def add_attendance():
    """添加考勤记录"""
    data = request.get_json()
    new_record = {
        'id': len(attendance_data) + 1,
        'employee_id': data.get('employee_id'),
        'employee_name': data.get('employee_name'),
        'date': data.get('date'),
        'check_in': data.get('check_in'),
        'check_out': data.get('check_out'),
        'status': data.get('status', '正常'),
        'work_hours': data.get('work_hours', 8.0)
    }
    attendance_data.append(new_record)
    return jsonify({
        'success': True,
        'data': new_record
    }), 201

@attendance_bp.route('/api/attendance/<int:record_id>', methods=['PUT'])
def update_attendance(record_id):
    """更新考勤记录"""
    data = request.get_json()
    for record in attendance_data:
        if record['id'] == record_id:
            record.update(data)
            return jsonify({
                'success': True,
                'data': record
            })
    return jsonify({'success': False, 'msg': '记录未找到'}), 404

@attendance_bp.route('/api/attendance/<int:record_id>', methods=['DELETE'])
def delete_attendance(record_id):
    """删除考勤记录"""
    global attendance_data
    attendance_data = [r for r in attendance_data if r['id'] != record_id]
    return jsonify({'success': True, 'msg': '删除成功'})
