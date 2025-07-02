from flask import Blueprint, request, jsonify
from extensions import db
from app.models import Salary

salary_bp = Blueprint('salary', __name__)

# 工资列表
@salary_bp.route('/', methods=['GET'])
def list_salaries():
    salaries = Salary.query.order_by(Salary.month.desc()).all()
    return jsonify({'salaries': [s.to_dict() for s in salaries]})

# 发放工资
@salary_bp.route('/', methods=['POST'])
def create_salary():
    data = request.json
    sal = Salary(
        employee_id=data['employee_id'],
        month=data['month'],
        amount=data['amount']
    )
    db.session.add(sal)
    db.session.commit()
    return jsonify({'success': True, 'salary': sal.to_dict()})

# 更新工资状态
@salary_bp.route('/<int:sal_id>', methods=['PUT'])
def update_salary(sal_id):
    data = request.json
    sal = Salary.query.get_or_404(sal_id)
    sal.status = data.get('status', sal.status)
    db.session.commit()
    return jsonify({'success': True, 'salary': sal.to_dict()})

# 删除记录
@salary_bp.route('/<int:sal_id>', methods=['DELETE'])
def delete_salary(sal_id):
    sal = Salary.query.get_or_404(sal_id)
    db.session.delete(sal)
    db.session.commit()
    return jsonify({'success': True, 'msg': '删除成功'})
