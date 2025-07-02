from flask import Blueprint, request, jsonify
from extensions import db
from app.models import Property, PropertyJoin

prop_bp = Blueprint('property', __name__)

# 物业列表
@prop_bp.route('/', methods=['GET'])
def list_properties():
    props = Property.query.all()
    return jsonify({'properties': [p.to_dict() for p in props]})

# 新增物业
@prop_bp.route('/', methods=['POST'])
def add_property():
    data = request.json
    prop = Property(
        name=data['name'],
        address=data['address'],
        contact=data['contact'],
        status=data.get('status', '正常'),
        remark=data.get('remark', '')
    )
    db.session.add(prop)
    db.session.commit()
    return jsonify({'success': True, 'property': prop.to_dict()})

# 更新物业
@prop_bp.route('/<int:prop_id>', methods=['PUT'])
def update_property(prop_id):
    data = request.json
    prop = Property.query.get_or_404(prop_id)
    for key in ['name', 'address', 'contact', 'status', 'remark']:
        if key in data:
            setattr(prop, key, data[key])
    db.session.commit()
    return jsonify({'success': True, 'property': prop.to_dict()})

# 删除物业
@prop_bp.route('/<int:prop_id>', methods=['DELETE'])
def delete_property(prop_id):
    prop = Property.query.get_or_404(prop_id)
    db.session.delete(prop)
    db.session.commit()
    return jsonify({'success': True, 'msg': '删除成功'})

# 物业加盟申请列表
@prop_bp.route('/join', methods=['GET'])
def list_property_joins():
    joins = PropertyJoin.query.all()
    return jsonify({'joins': [j.to_dict() for j in joins]})

# 提交加盟申请
@prop_bp.route('/join', methods=['POST'])
def create_property_join():
    data = request.json
    pj = PropertyJoin(
        property_name=data['property_name'],
        contact=data['contact'],
        phone=data['phone']
    )
    db.session.add(pj)
    db.session.commit()
    return jsonify({'success': True, 'join': pj.to_dict()})

# 审核加盟申请
@prop_bp.route('/join/<int:join_id>', methods=['PUT'])
def update_property_join(join_id):
    data = request.json
    pj = PropertyJoin.query.get_or_404(join_id)
    for key in ['status', 'remark']:
        if key in data:
            setattr(pj, key, data[key])
    db.session.commit()
    return jsonify({'success': True, 'join': pj.to_dict()})
