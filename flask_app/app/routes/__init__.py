"""
Routes Package
路由包初始化文件
"""

# 导入所有蓝图
from .auth import auth_bp
from .employee import employee_bp
from .repair import repair_bp
from .property import property_bp
from .activity import activity_bp
from .announcement import announcement_bp
from .salary import salary_bp
from .performance import performance_bp
from .approval import approval_bp
from .upload import upload_bp

__all__ = [
    'auth_bp',
    'employee_bp', 
    'repair_bp',
    'property_bp',
    'activity_bp',
    'announcement_bp',
    'salary_bp',
    'performance_bp',
    'approval_bp',
    'upload_bp'
]
