from app import app
from database import db
from models import User, Employee, Property, Repair, Approval, Announcement, Activity
from datetime import datetime


def init_db():
    with app.app_context():
      
        db.drop_all()
    
        db.create_all()

       
        admin_user = User(username='admin', password='admin123', role='admin')
        employee_user = User(username='employee', password='emp123', role='employee')
        normal_user = User(username='user', password='user123', role='user')

        db.session.add_all([admin_user, employee_user, normal_user])

        
        employee1 = Employee(name='张三', position='物业经理', phone='13800138001', join_date='2023-01-01', status='在职')
        employee2 = Employee(name='李四', position='维修工', phone='13800138002', join_date='2023-02-01', status='在职')

        db.session.add_all([employee1, employee2])

     
        property1 = Property(name='阳光小区', address='北京市朝阳区阳光路1号', contact='王经理', status='正常', remark='高档住宅区')
        property2 = Property(name='绿园小区', address='北京市海淀区绿园路2号', contact='刘经理', status='正常', remark='经济适用房')

        db.session.add_all([property1, property2])

  
        announcement1 = Announcement(
            title='小区停水通知',
            content='因管道维修，明日上午9:00-12:00停水，请提前储水。',
            author='物业管理处',
            created_at=datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            status='发布'
        )

        db.session.add(announcement1)

    
        activity1 = Activity(
            title='社区运动会',
            description='一年一度的社区运动会即将举行，欢迎大家踊跃参加！',
            date='2024-05-01',
            location='小区中心广场',
            organizer='社区委员会',
            status='计划中'
        )

        db.session.add(activity1)

       
        repair1 = Repair(
            user_id=3,  
            property_id=1,
            description='厨房水龙头漏水，需要维修',
            status='待处理',
            created_at=datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        )

        repair2 = Repair(
            user_id=3,  
            property_id=1,
            description='客厅灯泡坏了，需要更换',
            status='处理中',
            created_at=datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        )

        db.session.add_all([repair1, repair2])


        db.session.commit()
        print("数据库初始化完成！已创建测试数据。")

if __name__ == "__main__":
    init_db()
