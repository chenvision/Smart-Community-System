from flask import Blueprint, request, jsonify
from database import db

map_bp = Blueprint('map', __name__)

map_data = {
    'properties': [
        {
            'id': 1,
            'name': '阳光小区',
            'lat': 39.9042,
            'lng': 116.4074,
            'address': '北京市朝阳区阳光路1号',
            'status': '正常',
            'units': 120,
            'occupied': 115
        },
        {
            'id': 2,
            'name': '绿园小区',
            'lat': 39.9142,
            'lng': 116.4174,
            'address': '北京市海淀区绿园路2号',
            'status': '正常',
            'units': 80,
            'occupied': 75
        }
    ],
    'repairs': [
        {
            'id': 1,
            'property_id': 1,
            'lat': 39.9042,
            'lng': 116.4074,
            'type': '水管维修',
            'status': '进行中',
            'priority': 'high'
        },
        {
            'id': 2,
            'property_id': 2,
            'lat': 39.9142,
            'lng': 116.4174,
            'type': '电梯维修',
            'status': '待处理',
            'priority': 'medium'
        }
    ],
    'employees': [
        {
            'id': 1,
            'name': '张三',
            'lat': 39.9052,
            'lng': 116.4084,
            'status': '在线',
            'current_task': '巡检阳光小区'
        },
        {
            'id': 2,
            'name': '李四',
            'lat': 39.9152,
            'lng': 116.4184,
            'status': '在线',
            'current_task': '维修绿园小区电梯'
        }
    ]
}

@map_bp.route('/api/map/properties', methods=['GET'])
def get_map_properties():
    """获取地图上的物业位置"""
    return jsonify({
        'success': True,
        'data': map_data['properties']
    })

@map_bp.route('/api/map/repairs', methods=['GET'])
def get_map_repairs():
    """获取地图上的维修点位"""
    return jsonify({
        'success': True,
        'data': map_data['repairs']
    })

@map_bp.route('/api/map/employees', methods=['GET'])
def get_map_employees():
    """获取地图上的员工位置"""
    return jsonify({
        'success': True,
        'data': map_data['employees']
    })

@map_bp.route('/api/map/all', methods=['GET'])
def get_map_all():
    """获取地图上的所有数据"""
    return jsonify({
        'success': True,
        'data': map_data
    })

@map_bp.route('/api/map/update_location', methods=['POST'])
def update_location():
    """更新位置信息"""
    data = request.get_json()
    location_type = data.get('type')  
    location_id = data.get('id')
    lat = data.get('lat')
    lng = data.get('lng')
    
    if location_type in map_data:
        for item in map_data[location_type + 's']:
            if item['id'] == location_id:
                item['lat'] = lat
                item['lng'] = lng
                return jsonify({
                    'success': True,
                    'data': item,
                    'msg': '位置更新成功'
                })
    
    return jsonify({
        'success': False,
        'msg': '位置信息未找到'
    }), 404
