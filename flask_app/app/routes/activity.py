from flask import Blueprint, request, jsonify
from extensions import db
from app.models import Activity

activity_bp = Blueprint('activity', __name__)

# 活动列表
@activity_bp.route('/', methods=['GET'])
def list_activities():
    acts = Activity.query.order_by(Activity.created_at.desc()).all()
    return jsonify({'activities': [a.to_dict() for a in acts]})

# 发布活动
@activity_bp.route('/', methods=['POST'])
def create_activity():
    data = request.json
    act = Activity(
        title=data['title'],
        content=data['content']
    )
    db.session.add(act)
    db.session.commit()
    return jsonify({'success': True, 'activity': act.to_dict()})

# 活动详情
@activity_bp.route('/<int:act_id>', methods=['GET'])
def get_activity(act_id):
    act = Activity.query.get_or_404(act_id)
    return jsonify({'activity': act.to_dict()})

# 更新活动
@activity_bp.route('/<int:act_id>', methods=['PUT'])
def update_activity(act_id):
    data = request.json
    act = Activity.query.get_or_404(act_id)
    for key in ['title', 'content']:
        if key in data:
            setattr(act, key, data[key])
    db.session.commit()
    return jsonify({'success': True, 'activity': act.to_dict()})

# 删除活动
@activity_bp.route('/<int:act_id>', methods=['DELETE'])
def delete_activity(act_id):
    act = Activity.query.get_or_404(act_id)
    db.session.delete(act)
    db.session.commit()
    return jsonify({'success': True, 'msg': '删除成功'})
