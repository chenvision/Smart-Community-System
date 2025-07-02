from flask import Blueprint, request, jsonify
from extensions import db
from app.models import Approval, ApprovalNode

approval_bp = Blueprint('approval', __name__)

# 审批流列表
@approval_bp.route('/', methods=['GET'])
def list_approvals():
    apps = Approval.query.order_by(Approval.created_at.desc()).all()
    return jsonify({'approvals': [a.to_dict() for a in apps]})

# 发起审批
@approval_bp.route('/', methods=['POST'])
def create_approval():
    data = request.json
    appv = Approval(
        title=data['title'],
        applicant=data['applicant'],
        type=data['type'],
        created_at=data.get('created_at')
    )
    db.session.add(appv)
    db.session.commit()
    # 可选：根据流程自动生成节点
    return jsonify({'success': True, 'approval': appv.to_dict()})

# 更新审批状态
@approval_bp.route('/<int:appv_id>', methods=['PUT'])
def update_approval(appv_id):
    data = request.json
    appv = Approval.query.get_or_404(appv_id)
    for key in ['status', 'remark']:
        if key in data:
            setattr(appv, key, data[key])
    db.session.commit()
    return jsonify({'success': True, 'approval': appv.to_dict()})

# 删除审批
@approval_bp.route('/<int:appv_id>', methods=['DELETE'])
def delete_approval(appv_id):
    appv = Approval.query.get_or_404(appv_id)
    db.session.delete(appv)
    db.session.commit()
    return jsonify({'success': True, 'msg': '删除成功'})

# 审批节点列表
@approval_bp.route('/<int:appv_id>/nodes', methods=['GET'])
def list_nodes(appv_id):
    nodes = ApprovalNode.query.filter_by(approval_id=appv_id).order_by(ApprovalNode.node_order).all()
    return jsonify({'nodes': [n.to_dict() for n in nodes]})

# 更新节点状态
@approval_bp.route('/nodes/<int:node_id>', methods=['PUT'])
def update_node(node_id):
    data = request.json
    node = ApprovalNode.query.get_or_404(node_id)
    node.status = data.get('status', node.status)
    node.comment = data.get('comment', node.comment)
    db.session.commit()
    return jsonify({'success': True, 'node': node.to_dict()})
