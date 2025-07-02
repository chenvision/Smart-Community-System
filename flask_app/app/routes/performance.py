from flask import Blueprint, request, jsonify
from extensions import db
from app.models import Performance

perf_bp = Blueprint('performance', __name__)

# 绩效列表
@perf_bp.route('/', methods=['GET'])
def list_performance():
    records = Performance.query.order_by(Performance.month.desc()).all()
    return jsonify({'performance': [r.to_dict() for r in records]})

# 新增绩效
@perf_bp.route('/', methods=['POST'])
def create_performance():
    data = request.json
    perf = Performance(
        employee_id=data['employee_id'],
        month=data['month'],
        score=data['score'],
        remark=data.get('remark', '')
    )
    db.session.add(perf)
    db.session.commit()
    return jsonify({'success': True, 'performance': perf.to_dict()})

# 更新绩效
@perf_bp.route('/<int:perf_id>', methods=['PUT'])
def update_performance(perf_id):
    data = request.json
    perf = Performance.query.get_or_404(perf_id)
    for key in ['score', 'remark']:
        if key in data:
            setattr(perf, key, data[key])
    db.session.commit()
    return jsonify({'success': True, 'performance': perf.to_dict()})

# 删除绩效记录
@perf_bp.route('/<int:perf_id>', methods=['DELETE'])
def delete_performance(perf_id):
    perf = Performance.query.get_or_404(perf_id)
    db.session.delete(perf)
    db.session.commit()
    return jsonify({'success': True, 'msg': '删除成功'})
