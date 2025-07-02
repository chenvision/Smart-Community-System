from flask import Blueprint, request, jsonify
from database import db
from models import Approval

approval_bp = Blueprint('approval', __name__)

# 创建审批
@approval_bp.route('/approvals', methods=['POST'])
def create_approval():
    data = request.get_json()
    new_approval = Approval(
        employee_id=data['employee_id'],
        type=data['type'],
        status=data['status'],
        reason=data['reason'],
        date=data['date']
    )
    db.session.add(new_approval)
    db.session.commit()
    return jsonify(new_approval.to_dict()), 201

# 获取所有审批
@approval_bp.route('/approvals', methods=['GET'])
def get_approvals():
    approvals = Approval.query.all()
    return jsonify([approval.to_dict() for approval in approvals])

# 获取单个审批
@approval_bp.route('/approvals/<int:id>', methods=['GET'])
def get_approval(id):
    approval = Approval.query.get(id)
    if approval:
        return jsonify(approval.to_dict())
    return jsonify({"message": "Approval not found"}), 404

# 更新审批状态
@approval_bp.route('/approvals/<int:id>', methods=['PUT'])
def update_approval(id):
    data = request.get_json()
    approval = Approval.query.get(id)
    if not approval:
        return jsonify({"message": "Approval not found"}), 404
    approval.status = data['status']
    db.session.commit()
    return jsonify(approval.to_dict())

# 删除审批
@approval_bp.route('/approvals/<int:id>', methods=['DELETE'])
def delete_approval(id):
    approval = Approval.query.get(id)
    if not approval:
        return jsonify({"message": "Approval not found"}), 404
    db.session.delete(approval)
    db.session.commit()
    return jsonify({"message": "Approval deleted"}), 200

# API格式的审批接口
@approval_bp.route('/api/approval', methods=['GET'])
def get_approvals_api():
    """获取审批列表 - API格式"""
    approvals = Approval.query.all()
    approval_list = [approval.to_dict() for approval in approvals]
    return jsonify({
        'success': True,
        'data': approval_list,
        'approval': approval_list  # 兼容前端期望的字段名
    })

@approval_bp.route('/api/approval', methods=['POST'])
def create_approval_api():
    """创建审批 - API格式"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        from datetime import datetime
        # 兼容前端发送的字段格式
        # 从title中提取type，或直接使用type字段
        approval_type = data.get('type', '请假')
        if 'title' in data and not data.get('type'):
            title = data.get('title', '')
            if '请假' in title:
                approval_type = '请假'
            elif '报销' in title:
                approval_type = '报销'
            elif '加班' in title:
                approval_type = '加班'
            else:
                approval_type = '其他'

        # 从applicant中提取employee_id，或使用默认值
        employee_id = data.get('employee_id', 1)
        if 'applicant' in data and not data.get('employee_id'):
            applicant = data.get('applicant', '')
            # 尝试从申请人字符串中提取ID（如"员工1"）
            import re
            match = re.search(r'员工(\d+)', applicant)
            if match:
                employee_id = int(match.group(1))

        new_approval = Approval(
            employee_id=employee_id,
            type=approval_type,
            status=data.get('status', '待审批'),
            reason=data.get('reason') or data.get('remark', ''),  # 兼容remark字段
            date=data.get('date', datetime.now().strftime('%Y-%m-%d'))
        )
        db.session.add(new_approval)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '审批创建成功',
            'approval': new_approval.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'创建失败: {str(e)}'}), 500

@approval_bp.route('/api/approval/<int:approval_id>', methods=['PUT'])
def update_approval_api(approval_id):
    """更新审批 - API格式"""
    try:
        data = request.get_json()
        approval = Approval.query.get_or_404(approval_id)

        # 更新字段
        if 'type' in data:
            approval.type = data['type']
        if 'status' in data:
            approval.status = data['status']
        if 'reason' in data or 'remark' in data:
            approval.reason = data.get('reason') or data.get('remark', '')

        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '审批更新成功',
            'approval': approval.to_dict()
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'更新失败: {str(e)}'}), 500

@approval_bp.route('/api/approval/<int:approval_id>', methods=['DELETE'])
def delete_approval_api(approval_id):
    """删除审批 - API格式"""
    try:
        approval = Approval.query.get_or_404(approval_id)
        db.session.delete(approval)
        db.session.commit()
        return jsonify({
            'success': True,
            'msg': '审批删除成功'
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'msg': f'删除失败: {str(e)}'}), 500
