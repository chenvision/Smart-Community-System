from flask import Blueprint, request, jsonify
from database import db
from datetime import datetime

performance_bp = Blueprint('performance', __name__)


performance_data = [
    {
        'id': 1,
        'employee_id': 1,
        'employee_name': '张三',
        'period': '2024年第一季度',
        'month': '2024-03',  
        'score': 85,
        'rating': '良好',
        'remark': '需要提高沟通技巧',  
        'detail': '需要提高沟通技巧',  
        'goals': '完成项目管理任务',
        'achievements': '成功完成3个项目',
        'improvements': '需要提高沟通技巧',
        'reviewer': '王经理',
        'review_date': '2024-04-01'
    },
    {
        'id': 2,
        'employee_id': 2,
        'employee_name': '李四',
        'period': '2024年第一季度',
        'month': '2024-03', 
        'score': 92,
        'rating': '优秀',
        'remark': '继续保持',  
        'detail': '继续保持',  
        'goals': '维修服务质量提升',
        'achievements': '客户满意度达到95%',
        'improvements': '继续保持',
        'reviewer': '王经理',
        'review_date': '2024-04-01'
    }
]

@performance_bp.route('/api/performance', methods=['GET'])
def get_performance():
    """获取绩效评估记录"""
    return jsonify({
        'success': True,
        'data': performance_data,
        'performance': performance_data  
    })

@performance_bp.route('/api/performance', methods=['POST'])
def add_performance():
    """添加绩效评估"""
    data = request.get_json()
    new_record = {
        'id': len(performance_data) + 1,
        'employee_id': data.get('employee_id'),
        'employee_name': data.get('employee_name', f'员工{data.get("employee_id", "")}'),
        'period': data.get('period') or data.get('month'), 
        'month': data.get('month') or data.get('period'),   
        'score': data.get('score'),
        'rating': data.get('rating'),
        'remark': data.get('remark'),  
        'detail': data.get('remark') or data.get('detail'),  
        'goals': data.get('goals'),
        'achievements': data.get('achievements'),
        'improvements': data.get('improvements'),
        'reviewer': data.get('reviewer', '管理员'),
        'review_date': data.get('review_date', datetime.now().strftime('%Y-%m-%d'))
    }
    performance_data.append(new_record)
    return jsonify({
        'success': True,
        'msg': '绩效记录添加成功',
        'data': new_record
    }), 201

@performance_bp.route('/api/performance/<int:record_id>', methods=['PUT'])
def update_performance(record_id):
    """更新绩效评估"""
    data = request.get_json()
    for record in performance_data:
        if record['id'] == record_id:
            
            if 'employee_id' in data:
                record['employee_id'] = data['employee_id']
            if 'month' in data or 'period' in data:
                record['period'] = data.get('period') or data.get('month')
                record['month'] = data.get('month') or data.get('period')
            if 'score' in data:
                record['score'] = data['score']
            if 'remark' in data:
                record['remark'] = data['remark']
                record['detail'] = data['remark']  
            if 'rating' in data:
                record['rating'] = data['rating']

            return jsonify({
                'success': True,
                'msg': '绩效记录更新成功',
                'data': record
            })
    return jsonify({'success': False, 'msg': '记录未找到'}), 404

@performance_bp.route('/api/performance/<int:record_id>', methods=['DELETE'])
def delete_performance(record_id):
    """删除绩效评估"""
    global performance_data
    performance_data = [r for r in performance_data if r['id'] != record_id]
    return jsonify({'success': True, 'msg': '删除成功'})
