from flask import Blueprint, request, jsonify
from database import db
from models import Property

property_bp = Blueprint('property', __name__)

# 添加物业
@property_bp.route('/properties', methods=['POST'])
def add_property():
    data = request.get_json()
    new_property = Property(
        name=data['name'],
        address=data['address'],
        contact=data['contact'],
        status=data['status'],
        remark=data.get('remark')
    )
    db.session.add(new_property)
    db.session.commit()
    return jsonify(new_property.to_dict()), 201


@property_bp.route('/properties', methods=['GET'])
def get_properties():
    properties = Property.query.all()
    return jsonify([prop.to_dict() for prop in properties])


@property_bp.route('/properties/<int:id>', methods=['GET'])
def get_property(id):
    property = Property.query.get(id)
    if property:
        return jsonify(property.to_dict())
    return jsonify({"message": "Property not found"}), 404


@property_bp.route('/properties/<int:id>', methods=['PUT'])
def update_property(id):
    data = request.get_json()
    property = Property.query.get(id)
    if not property:
        return jsonify({"message": "Property not found"}), 404
    property.name = data['name']
    property.address = data['address']
    property.contact = data['contact']
    property.status = data['status']
    property.remark = data.get('remark')
    db.session.commit()
    return jsonify(property.to_dict())


@property_bp.route('/properties/<int:id>', methods=['DELETE'])
def delete_property(id):
    property = Property.query.get(id)
    if not property:
        return jsonify({"message": "Property not found"}), 404
    db.session.delete(property)
    db.session.commit()
    return jsonify({"message": "Property deleted"}), 200


property_join_data = [
    {
        'id': 1,
        'company_name': '绿城物业管理有限公司',
        'contact_person': '王经理',
        'phone': '13800138001',
        'email': 'wang@greencity.com',
        'address': '杭州市西湖区文三路123号',
        'property_count': 15,
        'experience_years': 8,
        'status': '待审核',
        'apply_date': '2024-01-15',
        'description': '专业的物业管理公司，拥有丰富的住宅小区管理经验'
    },
    {
        'id': 2,
        'company_name': '万科物业服务股份有限公司',
        'contact_person': '李总',
        'phone': '13900139002',
        'email': 'li@vanke.com',
        'address': '深圳市南山区科技园南区万科大厦',
        'property_count': 50,
        'experience_years': 15,
        'status': '已通过',
        'apply_date': '2024-01-10',
        'description': '国内领先的物业服务企业，服务品质优秀'
    }
]

@property_bp.route('/api/property_join', methods=['GET'])
def get_property_join():
    """获取物业加盟申请列表"""
    return jsonify({
        'success': True,
        'data': property_join_data,
        'property_join': property_join_data
    })

@property_bp.route('/api/property_join', methods=['POST'])
def add_property_join():
    """添加物业加盟申请"""
    data = request.get_json()
    new_application = {
        'id': len(property_join_data) + 1,
        'company_name': data.get('company_name'),
        'contact_person': data.get('contact_person'),
        'phone': data.get('phone'),
        'email': data.get('email'),
        'address': data.get('address'),
        'property_count': data.get('property_count', 0),
        'experience_years': data.get('experience_years', 0),
        'status': '待审核',
        'apply_date': data.get('apply_date'),
        'description': data.get('description', '')
    }
    property_join_data.append(new_application)
    return jsonify({
        'success': True,
        'data': new_application
    }), 201

@property_bp.route('/api/property', methods=['GET'])
def get_properties_api():
    """获取物业列表 - API格式"""
    properties = Property.query.all()
    properties_data = [prop.to_dict() for prop in properties]
    return jsonify({
        'success': True,
        'data': properties_data,
        'property': properties_data  
    })

@property_bp.route('/api/property', methods=['POST'])
def add_property_api():
    """添加物业 - API格式"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        name = data.get('name', '').strip()
        address = data.get('address', '').strip()
        contact = data.get('contact', '').strip()

        if not name:
            return jsonify({'success': False, 'msg': '物业名称不能为空'}), 400
        if not address:
            return jsonify({'success': False, 'msg': '物业地址不能为空'}), 400
        if not contact:
            return jsonify({'success': False, 'msg': '联系方式不能为空'}), 400

        new_property = Property(
            name=name,
            address=address,
            contact=contact,
            status=data.get('status', '正常'),
            remark=data.get('remark', '')
        )
        db.session.add(new_property)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '物业添加成功',
            'data': new_property.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'添加失败: {str(e)}'}), 500


@property_bp.route('/api/property_join/<int:join_id>/approve', methods=['POST'])
def approve_property_join(join_id):
    """审批通过物业加盟申请"""
    for item in property_join_data:
        if item['id'] == join_id:
            item['status'] = '已通过'
            return jsonify({
                'success': True,
                'msg': '审批通过',
                'data': item
            })
    return jsonify({'success': False, 'msg': '申请不存在'}), 404

@property_bp.route('/api/property_join/<int:join_id>/reject', methods=['POST'])
def reject_property_join(join_id):
    """拒绝物业加盟申请"""
    for item in property_join_data:
        if item['id'] == join_id:
            item['status'] = '已拒绝'
            return jsonify({
                'success': True,
                'msg': '已拒绝申请',
                'data': item
            })
    return jsonify({'success': False, 'msg': '申请不存在'}), 404

@property_bp.route('/api/property_join/<int:join_id>', methods=['DELETE'])
def delete_property_join(join_id):
    """删除物业加盟申请"""
    global property_join_data
    property_join_data = [item for item in property_join_data if item['id'] != join_id]
    return jsonify({
        'success': True,
        'msg': '删除成功'
    })
