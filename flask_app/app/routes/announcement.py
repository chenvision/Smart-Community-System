from flask import Blueprint, request, jsonify
from extensions import db
from app.models import Announcement

ann_bp = Blueprint('announcement', __name__)

# 公告列表
@ann_bp.route('/', methods=['GET'])
def list_announcements():
    anns = Announcement.query.order_by(Announcement.created_at.desc()).all()
    return jsonify({'announcements': [a.to_dict() for a in anns]})

# 发布公告
@ann_bp.route('/', methods=['POST'])
def create_announcement():
    data = request.json
    ann = Announcement(
        title=data['title'],
        content=data['content']
    )
    db.session.add(ann)
    db.session.commit()
    return jsonify({'success': True, 'announcement': ann.to_dict()})

# 公告详情
@ann_bp.route('/<int:ann_id>', methods=['GET'])
def get_announcement(ann_id):
    ann = Announcement.query.get_or_404(ann_id)
    return jsonify({'announcement': ann.to_dict()})

# 更新公告
@ann_bp.route('/<int:ann_id>', methods=['PUT'])
def update_announcement(ann_id):
    data = request.json
    ann = Announcement.query.get_or_404(ann_id)
    for key in ['title', 'content']:
        if key in data:
            setattr(ann, key, data[key])
    db.session.commit()
    return jsonify({'success': True, 'announcement': ann.to_dict()})

# 删除公告
@ann_bp.route('/<int:ann_id>', methods=['DELETE'])
def delete_announcement(ann_id):
    ann = Announcement.query.get_or_404(ann_id)
    db.session.delete(ann)
    db.session.commit()
    return jsonify({'success': True, 'msg': '删除成功'})
