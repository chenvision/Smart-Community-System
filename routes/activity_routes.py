from flask import Blueprint, request, jsonify
from database import db
from models import Activity

activity_bp = Blueprint('activity', __name__)

@activity_bp.route('/api/activities', methods=['GET'])
def get_activities():
    activities = Activity.query.all()
    # 为每个活动添加参与人数
    activities_with_participants = []
    for act in activities:
        act_dict = act.to_dict()
        # 获取该活动的报名人数
        signups = activity_signups.get(act.id, [])
        act_dict['participants'] = len(signups)
        activities_with_participants.append(act_dict)

    return jsonify({
        'success': True,
        'activities': activities_with_participants
    })

@activity_bp.route('/api/activity', methods=['GET'])
def get_activity_list():
    # 兼容前端可能使用的不同路径
    activities = Activity.query.all()
    # 为每个活动添加参与人数
    activities_with_participants = []
    for act in activities:
        act_dict = act.to_dict()
        # 获取该活动的报名人数
        signups = activity_signups.get(act.id, [])
        act_dict['participants'] = len(signups)
        activities_with_participants.append(act_dict)

    return jsonify({
        'success': True,
        'activity': activities_with_participants
    })

@activity_bp.route('/api/activities', methods=['POST'])
def add_activity():
    data = request.get_json()
    new_activity = Activity(
        title=data['title'],
        description=data.get('description', ''),
        date=data['date'],
        location=data.get('location', ''),
        organizer=data['organizer'],
        status=data.get('status', '计划中')
    )
    db.session.add(new_activity)
    db.session.commit()
    return jsonify({
        'success': True,
        'activity': new_activity.to_dict()
    }), 201

@activity_bp.route('/api/activities/<int:activity_id>', methods=['PUT'])
def update_activity(activity_id):
    activity = Activity.query.get_or_404(activity_id)
    data = request.get_json()
    
    activity.title = data.get('title', activity.title)
    activity.description = data.get('description', activity.description)
    activity.date = data.get('date', activity.date)
    activity.location = data.get('location', activity.location)
    activity.organizer = data.get('organizer', activity.organizer)
    activity.status = data.get('status', activity.status)
    
    db.session.commit()
    return jsonify({
        'success': True,
        'activity': activity.to_dict()
    })

@activity_bp.route('/api/activities/<int:activity_id>', methods=['DELETE'])
def delete_activity(activity_id):
    activity = Activity.query.get_or_404(activity_id)
    db.session.delete(activity)
    db.session.commit()
    return jsonify({'success': True, 'msg': '活动删除成功'})

# 兼容前端iframe页面的路径
@activity_bp.route('/activities', methods=['GET'])
def get_activities_simple():
    """获取活动列表 - 简单路径"""
    activities = Activity.query.all()
    activities_data = [act.to_dict() for act in activities]
    return jsonify({
        'success': True,
        'data': activities_data,
        'activities': activities_data  # 兼容前端字段
    })

@activity_bp.route('/activities', methods=['POST'])
def add_activity_simple():
    """添加活动 - 简单路径"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        title = data.get('title', '').strip()
        if not title:
            return jsonify({'success': False, 'msg': '活动标题不能为空'}), 400

        from datetime import datetime
        new_activity = Activity(
            title=title,
            description=data.get('description', ''),
            date=data.get('date', datetime.now().strftime('%Y-%m-%d')),
            location=data.get('location', ''),
            organizer=data.get('organizer', '管理员'),
            status=data.get('status', '计划中')
        )
        db.session.add(new_activity)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '活动创建成功',
            'data': new_activity.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'创建失败: {str(e)}'}), 500

# 活动报名相关接口
# 模拟报名数据
activity_signups = {
    1: [
        {'id': 1, 'user_id': 1, 'user_name': '张三', 'signup_time': '2024-07-01 10:00:00'},
        {'id': 2, 'user_id': 2, 'user_name': '李四', 'signup_time': '2024-07-01 11:00:00'}
    ],
    2: [
        {'id': 3, 'user_id': 3, 'user_name': '王五', 'signup_time': '2024-07-01 12:00:00'}
    ],
    3: [],
    4: [
        {'id': 4, 'user_id': 1, 'user_name': '张三', 'signup_time': '2024-07-01 13:00:00'}
    ],
    5: [],
    6: []
}



@activity_bp.route('/activities/<int:activity_id>/signups', methods=['GET'])
def get_activity_signups(activity_id):
    """获取活动报名列表"""
    signups = activity_signups.get(activity_id, [])
    return jsonify({
        'success': True,
        'data': signups,
        'signups': signups
    })



@activity_bp.route('/activities/<int:activity_id>/signup', methods=['POST'])
def signup_activity(activity_id):
    """用户报名活动"""
    try:
        data = request.get_json() or {}
        user_id = data.get('user_id', 1)  # 默认用户ID
        user_name = data.get('user_name', '用户')  # 默认用户名

        # 检查是否已经报名
        signups = activity_signups.get(activity_id, [])
        for signup in signups:
            if signup['user_id'] == user_id:
                return jsonify({
                    'success': False,
                    'msg': '您已经报名过此活动'
                }), 400

        # 添加报名记录
        from datetime import datetime
        new_signup = {
            'id': len(signups) + 1,
            'user_id': user_id,
            'user_name': user_name,
            'signup_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }

        if activity_id not in activity_signups:
            activity_signups[activity_id] = []
        activity_signups[activity_id].append(new_signup)

        return jsonify({
            'success': True,
            'msg': '报名成功',
            'data': new_signup
        }), 201

    except Exception as e:
        return jsonify({'success': False, 'msg': f'报名失败: {str(e)}'}), 500



# 管理员端需要的路由
@activity_bp.route('/activities/<int:activity_id>', methods=['PUT'])
def update_activity_simple(activity_id):
    """编辑活动 - 简单路径"""
    try:
        activity = Activity.query.get_or_404(activity_id)
        data = request.get_json()

        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        # 更新活动信息
        if 'title' in data:
            activity.title = data['title'].strip()
        if 'content' in data:
            activity.description = data['content'].strip()
        if 'description' in data:
            activity.description = data['description'].strip()
        if 'date' in data:
            activity.date = data['date']
        if 'location' in data:
            activity.location = data['location']
        if 'organizer' in data:
            activity.organizer = data['organizer']
        if 'status' in data:
            activity.status = data['status']

        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '活动更新成功',
            'data': activity.to_dict()
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'更新失败: {str(e)}'}), 500

@activity_bp.route('/activities/<int:activity_id>', methods=['DELETE'])
def delete_activity_simple(activity_id):
    """删除活动 - 简单路径"""
    try:
        activity = Activity.query.get_or_404(activity_id)
        db.session.delete(activity)
        db.session.commit()

        # 同时清理相关的报名数据
        if activity_id in activity_signups:
            del activity_signups[activity_id]

        return jsonify({'success': True, 'msg': '活动删除成功'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'删除失败: {str(e)}'}), 500

# 用户端需要的路由
@activity_bp.route('/api/activities/join', methods=['POST'])
def join_activity():
    """用户参加活动"""
    try:
        data = request.get_json() or {}
        activity_id = data.get('activity_id')
        user_id = data.get('user_id', 1)

        if not activity_id:
            return jsonify({
                'success': False,
                'msg': '活动ID不能为空'
            }), 400

        # 检查活动是否存在
        activity = Activity.query.get(activity_id)
        if not activity:
            return jsonify({
                'success': False,
                'msg': '活动不存在'
            }), 404

        # 检查是否已经报名
        signups = activity_signups.get(activity_id, [])
        for signup in signups:
            if signup['user_id'] == user_id:
                return jsonify({
                    'success': False,
                    'msg': '您已经报名过此活动'
                }), 400

        # 添加报名记录
        from datetime import datetime
        new_signup = {
            'id': len(signups) + 1,
            'user_id': user_id,
            'user_name': f'用户{user_id}',
            'signup_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }

        if activity_id not in activity_signups:
            activity_signups[activity_id] = []
        activity_signups[activity_id].append(new_signup)

        return jsonify({
            'success': True,
            'msg': '报名成功',
            'data': new_signup
        }), 201

    except Exception as e:
        return jsonify({'success': False, 'msg': f'报名失败: {str(e)}'}), 500

@activity_bp.route('/api/activities/<int:activity_id>', methods=['GET'])
def get_activity_detail(activity_id):
    """获取活动详情"""
    try:
        activity = Activity.query.get_or_404(activity_id)
        act_dict = activity.to_dict()
        # 获取该活动的报名人数
        signups = activity_signups.get(activity_id, [])
        act_dict['participants'] = len(signups)

        return jsonify({
            'success': True,
            'data': act_dict,
            'activity': act_dict
        })
    except Exception as e:
        return jsonify({'success': False, 'msg': f'获取活动详情失败: {str(e)}'}), 404
