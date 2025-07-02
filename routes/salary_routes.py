from flask import Blueprint, request, jsonify
from database import db
from datetime import datetime

salary_bp = Blueprint('salary', __name__)


salary_data = [
    {
        'id': 1,
        'employee_id': 1,
        'employee_name': '张三',
        'month': '2024-01',
        'base_salary': 8000,
        'bonus': 1000,
        'deduction': 200,
        'total': 8800,
        'status': '已发放',
        'pay_date': '2024-01-25'
    },
    {
        'id': 2,
        'employee_id': 2,
        'employee_name': '李四',
        'month': '2024-01',
        'base_salary': 6000,
        'bonus': 800,
        'deduction': 100,
        'total': 6700,
        'status': '已发放',
        'pay_date': '2024-01-25'
    }
]

@salary_bp.route('/api/salary', methods=['GET'])
def get_salary():
    """获取工资记录"""

    compatible_data = []
    for record in salary_data:
        compatible_record = record.copy()
        compatible_record['amount'] = record.get('total', record.get('base_salary', 0))
        compatible_data.append(compatible_record)

    return jsonify({
        'success': True,
        'data': compatible_data,
        'salary': compatible_data  
    })

@salary_bp.route('/api/salary', methods=['POST'])
def add_salary():
    """添加工资记录"""
    data = request.get_json()

    amount = data.get('amount') or data.get('base_salary', 0)

    new_record = {
        'id': len(salary_data) + 1,
        'employee_id': data.get('employee_id'),
        'employee_name': data.get('employee_name'),
        'month': data.get('month'),
        'base_salary': amount,  
        'bonus': data.get('bonus', 0),
        'deduction': data.get('deduction', 0),
        'total': amount + data.get('bonus', 0) - data.get('deduction', 0),
        'amount': amount,  
        'status': data.get('status', '待发放'),
        'pay_date': data.get('pay_date')
    }
    salary_data.append(new_record)
    return jsonify({
        'success': True,
        'data': new_record,
        'msg': '工资记录添加成功'
    }), 201

@salary_bp.route('/api/salary/<int:record_id>', methods=['PUT'])
def update_salary(record_id):
    """更新工资记录"""
    data = request.get_json()
    for record in salary_data:
        if record['id'] == record_id:
 
            if 'amount' in data:
                data['base_salary'] = data['amount']
                data['total'] = data['amount']

            record.update(data)

         
            if 'base_salary' in data or 'bonus' in data or 'deduction' in data or 'amount' in data:
                base_salary = record.get('base_salary', 0)
                bonus = record.get('bonus', 0)
                deduction = record.get('deduction', 0)
                record['total'] = base_salary + bonus - deduction
                record['amount'] = record['total']  

            return jsonify({
                'success': True,
                'data': record,
                'msg': '工资记录更新成功'
            })
    return jsonify({'success': False, 'msg': '记录未找到'}), 404

@salary_bp.route('/api/salary/<int:record_id>', methods=['DELETE'])
def delete_salary(record_id):
    """删除工资记录"""
    global salary_data
    salary_data = [r for r in salary_data if r['id'] != record_id]
    return jsonify({'success': True, 'msg': '删除成功'})
