from flask import Blueprint, request, jsonify
from database import db
from models import Announcement
from datetime import datetime

announcement_bp = Blueprint('announcement', __name__)

@announcement_bp.route('/api/announcements', methods=['GET'])
def get_announcements():
    announcements = Announcement.query.all()
    return jsonify({
        'success': True,
        'announcements': [ann.to_dict() for ann in announcements]
    })

@announcement_bp.route('/api/announcements', methods=['POST'])
def add_announcement():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        title = data.get('title', '').strip()
        content = data.get('content', '').strip()

        if not title:
            return jsonify({'success': False, 'msg': '标题不能为空'}), 400
        if not content:
            return jsonify({'success': False, 'msg': '内容不能为空'}), 400

        new_announcement = Announcement(
            title=title,
            content=content,
            author=data.get('author', '管理员'),  # 默认作者
            created_at=datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            status=data.get('status', '发布')
        )
        db.session.add(new_announcement)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '公告发布成功',
            'announcement': new_announcement.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'发布失败: {str(e)}'}), 500

@announcement_bp.route('/api/announcements/<int:announcement_id>', methods=['PUT'])
def update_announcement(announcement_id):
    announcement = Announcement.query.get_or_404(announcement_id)
    data = request.get_json()
    
    announcement.title = data.get('title', announcement.title)
    announcement.content = data.get('content', announcement.content)
    announcement.status = data.get('status', announcement.status)
    
    db.session.commit()
    return jsonify({
        'success': True,
        'announcement': announcement.to_dict()
    })

@announcement_bp.route('/api/announcements/<int:announcement_id>', methods=['DELETE'])
def delete_announcement(announcement_id):
    announcement = Announcement.query.get_or_404(announcement_id)
    db.session.delete(announcement)
    db.session.commit()
    return jsonify({'success': True, 'msg': '公告删除成功'})
