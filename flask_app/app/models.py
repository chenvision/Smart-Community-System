"""
Database Models
数据库模型定义
"""

from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import DECIMAL
from flask_sqlalchemy import SQLAlchemy
from extensions import db
class User(db.Model):
    """用户模型"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 关联关系
    employee = db.relationship('Employee', backref='user', uselist=False)
    
    def set_password(self, password):
        """设置密码"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """验证密码"""
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'is_active': self.is_active,
            'is_admin': self.is_admin,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Employee(db.Model):
    """员工模型"""
    __tablename__ = 'employees'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    employee_id = db.Column(db.String(20), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    department = db.Column(db.String(100))
    position = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    hire_date = db.Column(db.Date)
    salary = db.Column(db.DECIMAL(10, 2))
    status = db.Column(db.String(20), default='active')  # active, inactive, terminated
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'name': self.name,
            'department': self.department,
            'position': self.position,
            'phone': self.phone,
            'hire_date': self.hire_date.isoformat() if self.hire_date else None,
            'salary': float(self.salary) if self.salary else None,
            'status': self.status
        }


class Repair(db.Model):
    """维修记录模型"""
    __tablename__ = 'repairs'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    location = db.Column(db.String(200))
    priority = db.Column(db.String(20), default='medium')  # low, medium, high, urgent
    status = db.Column(db.String(20), default='pending')  # pending, in_progress, completed, cancelled
    reported_by = db.Column(db.Integer, db.ForeignKey('employees.id'))
    assigned_to = db.Column(db.Integer, db.ForeignKey('employees.id'))
    estimated_cost = db.Column(db.DECIMAL(10, 2))
    actual_cost = db.Column(db.DECIMAL(10, 2))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'location': self.location,
            'priority': self.priority,
            'status': self.status,
            'estimated_cost': float(self.estimated_cost) if self.estimated_cost else None,
            'actual_cost': float(self.actual_cost) if self.actual_cost else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }


class Property(db.Model):
    """资产模型"""
    __tablename__ = 'properties'
    
    id = db.Column(db.Integer, primary_key=True)
    asset_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    name = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(100))
    description = db.Column(db.Text)
    location = db.Column(db.String(200))
    purchase_date = db.Column(db.Date)
    purchase_cost = db.Column(db.DECIMAL(10, 2))
    current_value = db.Column(db.DECIMAL(10, 2))
    status = db.Column(db.String(20), default='active')  # active, maintenance, retired, disposed
    assigned_to = db.Column(db.Integer, db.ForeignKey('employees.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'asset_id': self.asset_id,
            'name': self.name,
            'category': self.category,
            'description': self.description,
            'location': self.location,
            'purchase_date': self.purchase_date.isoformat() if self.purchase_date else None,
            'purchase_cost': float(self.purchase_cost) if self.purchase_cost else None,
            'current_value': float(self.current_value) if self.current_value else None,
            'status': self.status
        }


class Activity(db.Model):
    """活动模型"""
    __tablename__ = 'activities'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    activity_type = db.Column(db.String(50))  # meeting, training, event, etc.
    start_time = db.Column(db.DateTime, nullable=False)
    end_time = db.Column(db.DateTime)
    location = db.Column(db.String(200))
    organizer_id = db.Column(db.Integer, db.ForeignKey('employees.id'))
    max_participants = db.Column(db.Integer)
    status = db.Column(db.String(20), default='scheduled')  # scheduled, ongoing, completed, cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'activity_type': self.activity_type,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'location': self.location,
            'max_participants': self.max_participants,
            'status': self.status
        }


class Announcement(db.Model):
    """公告模型"""
    __tablename__ = 'announcements'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    priority = db.Column(db.String(20), default='normal')  # low, normal, high, urgent
    category = db.Column(db.String(50))
    author_id = db.Column(db.Integer, db.ForeignKey('employees.id'))
    is_published = db.Column(db.Boolean, default=False)
    publish_date = db.Column(db.DateTime)
    expire_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'priority': self.priority,
            'category': self.category,
            'is_published': self.is_published,
            'publish_date': self.publish_date.isoformat() if self.publish_date else None,
            'expire_date': self.expire_date.isoformat() if self.expire_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Salary(db.Model):
    """薪资记录模型"""
    __tablename__ = 'salaries'

    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    base_salary = db.Column(db.DECIMAL(10, 2), nullable=False)
    bonus = db.Column(db.DECIMAL(10, 2), default=0)
    deductions = db.Column(db.DECIMAL(10, 2), default=0)
    overtime_pay = db.Column(db.DECIMAL(10, 2), default=0)
    total_salary = db.Column(db.DECIMAL(10, 2), nullable=False)
    pay_period_start = db.Column(db.Date, nullable=False)
    pay_period_end = db.Column(db.Date, nullable=False)
    pay_date = db.Column(db.Date)
    status = db.Column(db.String(20), default='pending')  # pending, paid, cancelled
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'base_salary': float(self.base_salary) if self.base_salary else None,
            'bonus': float(self.bonus) if self.bonus else None,
            'deductions': float(self.deductions) if self.deductions else None,
            'overtime_pay': float(self.overtime_pay) if self.overtime_pay else None,
            'total_salary': float(self.total_salary) if self.total_salary else None,
            'pay_period_start': self.pay_period_start.isoformat() if self.pay_period_start else None,
            'pay_period_end': self.pay_period_end.isoformat() if self.pay_period_end else None,
            'pay_date': self.pay_date.isoformat() if self.pay_date else None,
            'status': self.status,
            'notes': self.notes
        }


class Performance(db.Model):
    """绩效评估模型"""
    __tablename__ = 'performance'

    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    reviewer_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    review_period_start = db.Column(db.Date, nullable=False)
    review_period_end = db.Column(db.Date, nullable=False)
    overall_rating = db.Column(db.Integer)  # 1-5 scale
    goals_achievement = db.Column(db.Integer)  # 1-5 scale
    communication_skills = db.Column(db.Integer)  # 1-5 scale
    teamwork = db.Column(db.Integer)  # 1-5 scale
    technical_skills = db.Column(db.Integer)  # 1-5 scale
    comments = db.Column(db.Text)
    improvement_areas = db.Column(db.Text)
    goals_next_period = db.Column(db.Text)
    status = db.Column(db.String(20), default='draft')  # draft, submitted, approved, final
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'reviewer_id': self.reviewer_id,
            'review_period_start': self.review_period_start.isoformat() if self.review_period_start else None,
            'review_period_end': self.review_period_end.isoformat() if self.review_period_end else None,
            'overall_rating': self.overall_rating,
            'goals_achievement': self.goals_achievement,
            'communication_skills': self.communication_skills,
            'teamwork': self.teamwork,
            'technical_skills': self.technical_skills,
            'comments': self.comments,
            'improvement_areas': self.improvement_areas,
            'goals_next_period': self.goals_next_period,
            'status': self.status
        }


class Approval(db.Model):
    """审批流程模型"""
    __tablename__ = 'approvals'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    approval_type = db.Column(db.String(50), nullable=False)  # leave, expense, purchase, etc.
    requester_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    approver_id = db.Column(db.Integer, db.ForeignKey('employees.id'))
    amount = db.Column(db.DECIMAL(10, 2))
    status = db.Column(db.String(20), default='pending')  # pending, approved, rejected, cancelled
    priority = db.Column(db.String(20), default='normal')  # low, normal, high, urgent
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    reviewed_at = db.Column(db.DateTime)
    comments = db.Column(db.Text)
    attachments = db.Column(db.Text)  # JSON string of file paths
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'approval_type': self.approval_type,
            'requester_id': self.requester_id,
            'approver_id': self.approver_id,
            'amount': float(self.amount) if self.amount else None,
            'status': self.status,
            'priority': self.priority,
            'submitted_at': self.submitted_at.isoformat() if self.submitted_at else None,
            'reviewed_at': self.reviewed_at.isoformat() if self.reviewed_at else None,
            'comments': self.comments,
            'attachments': self.attachments
        }
