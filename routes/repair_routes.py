from flask import Blueprint, request, jsonify
from database import db
from models import Repair

repair_bp = Blueprint('repair', __name__)

# 添加报修
@repair_bp.route('/repairs', methods=['POST'])
def add_repair():
    data = request.get_json()
    new_repair = Repair(
        property_id=data['property_id'],
        description=data['description'],
        status=data['status'],
        created_at=data['created_at'],
    )
    db.session.add(new_repair)
    db.session.commit()
    return jsonify(new_repair.to_dict()), 201

# 获取所有报修
@repair_bp.route('/repairs', methods=['GET'])
def get_repairs():
    repairs = Repair.query.all()
    return jsonify([repair.to_dict() for repair in repairs])

@repair_bp.route('/api/repair', methods=['GET'])
def get_repairs_api():
    """获取报修列表 - API格式"""
    repairs = Repair.query.all()
    return jsonify({
        'success': True,
        'data': [repair.to_dict() for repair in repairs],
        'repairs': [repair.to_dict() for repair in repairs]
    })

@repair_bp.route('/api/repairs', methods=['GET'])
def get_repairs_api_plural():
    """获取报修列表 - API格式（复数形式）"""
    try:

        user_id = request.args.get('user_id')

        if user_id:

            repairs = Repair.query.filter_by(user_id=int(user_id)).all()
        else:

            repairs = Repair.query.all()

        return jsonify({
            'success': True,
            'data': [repair.to_dict() for repair in repairs],
            'repairs': [repair.to_dict() for repair in repairs]
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'msg': f'查询失败: {str(e)}',
            'data': []
        }), 500

@repair_bp.route('/api/repair', methods=['POST'])
def add_repair_api():
    """添加报修 - API格式"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        description = data.get('description', '').strip()
        if not description:
            return jsonify({'success': False, 'msg': '报修描述不能为空'}), 400

        from datetime import datetime
        new_repair = Repair(
            user_id=data.get('user_id'), 
            property_id=data.get('property_id', 1),  
            description=description,
            status=data.get('status', '待处理'),
            created_at=datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        )
        db.session.add(new_repair)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '报修提交成功',
            'repair': new_repair.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'提交失败: {str(e)}'}), 500

@repair_bp.route('/api/repairs', methods=['POST'])
def add_repair_api_plural():
    """添加报修 - API格式（复数形式）"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        description = data.get('description', '').strip()
        if not description:
            return jsonify({'success': False, 'msg': '报修描述不能为空'}), 400

        from datetime import datetime
        new_repair = Repair(
            user_id=data.get('user_id'),  
            property_id=data.get('property_id', 1),  
            description=description,
            status=data.get('status', '待处理'),
            created_at=datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        )
        db.session.add(new_repair)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '报修提交成功',
            'repair': new_repair.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'提交失败: {str(e)}'}), 500


@repair_bp.route('/repairs/<int:id>', methods=['GET'])
def get_repair(id):
    repair = Repair.query.get(id)
    if repair:
        return jsonify(repair.to_dict())
    return jsonify({"message": "Repair not found"}), 404

@repair_bp.route('/repairs/<int:id>', methods=['PUT'])
def update_repair(id):
    data = request.get_json()
    repair = Repair.query.get(id)
    if not repair:
        return jsonify({"message": "Repair not found"}), 404
    repair.property_id = data['property_id']
    repair.description = data['description']
    repair.status = data['status']
    repair.created_at = data['created_at']
    db.session.commit()
    return jsonify(repair.to_dict())


@repair_bp.route('/repairs/<int:id>', methods=['DELETE'])
def delete_repair(id):
    repair = Repair.query.get(id)
    if not repair:
        return jsonify({"message": "Repair not found"}), 404
    db.session.delete(repair)
    db.session.commit()
    return jsonify({"message": "Repair deleted"}), 200
