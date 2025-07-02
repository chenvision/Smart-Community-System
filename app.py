from flask import Flask, send_from_directory
from flask_cors import CORS
from database import db
import os

# 初始化Flask应用
app = Flask(__name__)

# 配置CORS跨域
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# 数据库配置
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'  # 使用SQLite数据库
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False  # 禁用对象修改追踪，减少开销

# 初始化数据库
db.init_app(app)

# 导入并注册蓝图
from routes.employee_routes import employee_bp
from routes.property_routes import property_bp
from routes.repair_routes import repair_bp
from routes.approval_routes import approval_bp
from routes.auth_routes import auth_bp
from routes.announcement_routes import announcement_bp
from routes.activity_routes import activity_bp
from routes.attendance_routes import attendance_bp
from routes.performance_routes import performance_bp
from routes.salary_routes import salary_bp
from routes.statistics_routes import statistics_bp
from routes.map_routes import map_bp
from routes.user_routes import user_bp

# 注册蓝图
app.register_blueprint(employee_bp)
app.register_blueprint(property_bp)
app.register_blueprint(repair_bp)
app.register_blueprint(approval_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(announcement_bp)
app.register_blueprint(activity_bp)
app.register_blueprint(attendance_bp)
app.register_blueprint(performance_bp)
app.register_blueprint(salary_bp)
app.register_blueprint(statistics_bp)
app.register_blueprint(map_bp)
app.register_blueprint(user_bp)

# 添加根路径路由
@app.route('/')
def index():
    """系统首页"""
    return '''
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>智慧社区管理系统 API</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #333; text-align: center; }
            .api-list { margin: 20px 0; }
            .api-item { background: #f8f9fa; padding: 10px; margin: 5px 0; border-radius: 5px; }
            .method { font-weight: bold; color: #007bff; }
            .endpoint { font-family: monospace; background: #e9ecef; padding: 2px 6px; border-radius: 3px; }
            .status { text-align: center; padding: 20px; }
            .online { color: #28a745; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🏡 智慧社区管理系统 API</h1>
            <div class="status">
                <h2 class="online">✅ API服务正在运行</h2>
                <p>服务地址: http://localhost:5000</p>
            </div>

            <h3>📋 可用的API接口</h3>
            <div class="api-list">
                <div class="api-item">
                    <span class="method">POST</span>
                    <span class="endpoint">/api/login</span> - 用户登录
                </div>
                <div class="api-item">
                    <span class="method">POST</span>
                    <span class="endpoint">/api/register</span> - 用户注册
                </div>
                <div class="api-item">
                    <span class="method">GET</span>
                    <span class="endpoint">/employees</span> - 获取员工列表
                </div>
                <div class="api-item">
                    <span class="method">POST</span>
                    <span class="endpoint">/employees</span> - 添加员工
                </div>
                <div class="api-item">
                    <span class="method">GET</span>
                    <span class="endpoint">/properties</span> - 获取物业列表
                </div>
                <div class="api-item">
                    <span class="method">POST</span>
                    <span class="endpoint">/properties</span> - 添加物业
                </div>
                <div class="api-item">
                    <span class="method">GET</span>
                    <span class="endpoint">/api/announcements</span> - 获取公告列表
                </div>
                <div class="api-item">
                    <span class="method">POST</span>
                    <span class="endpoint">/api/announcements</span> - 发布公告
                </div>
                <div class="api-item">
                    <span class="method">GET</span>
                    <span class="endpoint">/api/activities</span> - 获取活动列表
                </div>
                <div class="api-item">
                    <span class="method">POST</span>
                    <span class="endpoint">/api/activities</span> - 创建活动
                </div>
            </div>

            <h3>🔑 测试账号</h3>
            <div class="api-list">
                <div class="api-item">管理员: admin / admin123</div>
                <div class="api-item">员工: employee / emp123</div>
                <div class="api-item">用户: user / user123</div>
            </div>

            <h3>🌐 前端页面</h3>
            <div class="api-list">
                <div class="api-item">
                    <a href="/home" target="_blank">系统首页</a> |
                    <a href="/index.html" target="_blank">.html版本</a>
                </div>
                <div class="api-item">
                    <a href="/test" target="_blank">API测试页面</a> |
                    <a href="/test_frontend.html" target="_blank">.html版本</a>
                </div>
                <div class="api-item">
                    <a href="/admin" target="_blank">管理员端</a> |
                    <a href="/admin.html" target="_blank">.html版本</a>
                </div>
                <div class="api-item">
                    <a href="/employee" target="_blank">员工端</a> |
                    <a href="/employee.html" target="_blank">.html版本</a>
                </div>
                <div class="api-item">
                    <a href="/user" target="_blank">用户端</a> |
                    <a href="/user.html" target="_blank">.html版本</a>
                </div>
            </div>

            <h3>🔐 登录页面</h3>
            <div class="api-list">
                <div class="api-item">
                    <a href="/login.html" target="_blank">通用登录页面</a>
                </div>
                <div class="api-item">
                    <a href="/user/login.html" target="_blank">用户端登录</a>
                </div>
                <div class="api-item">
                    <a href="/employee/login.html" target="_blank">员工端登录</a>
                </div>
                <div class="api-item">
                    <a href="/register.html" target="_blank">用户注册页面</a>
                </div>
            </div>
        </div>
    </body>
    </html>
    '''

# 添加前端页面路由

@app.route('/home')
@app.route('/home.html')
@app.route('/index.html')
def home_page():
    """系统首页"""
    try:
        with open('index.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "系统首页文件未找到", 404

@app.route('/test')
@app.route('/test.html')
@app.route('/test_frontend.html')
def test_page():
    """API测试页面"""
    try:
        with open('test_frontend.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "API测试页面文件未找到", 404

@app.route('/admin')
@app.route('/admin.html')
def admin_page():
    """管理员端"""
    try:
        with open('用户员工端/frontend/admin.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "管理员端页面文件未找到", 404

@app.route('/employee')
@app.route('/employee.html')
@app.route('/employee/index.html')
@app.route('/employee/index')
def employee_page():
    """员工端"""
    try:
        with open('用户员工端/frontend/employee/index.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工端页面文件未找到", 404

@app.route('/user')
@app.route('/user.html')
@app.route('/user/index.html')
@app.route('/user/index')
def user_page():
    """用户端"""
    try:
        with open('用户员工端/frontend/user/index.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户端页面文件未找到", 404


@app.route('/css/<path:filename>')
def css_files(filename):
    """CSS文件服务"""
    return send_from_directory('css', filename)

@app.route('/js/<path:filename>')
def js_files(filename):
    """JavaScript文件服务"""
    return send_from_directory('js', filename)

@app.route('/img/<path:filename>')
def img_files(filename):
    """图片文件服务"""
    return send_from_directory('img', filename)

@app.route('/static/<path:filename>')
def static_files(filename):
    """其他静态文件服务"""
    return send_from_directory('.', filename)


@app.route('/login.html')
@app.route('/login')
def login_page():
    """通用登录页面"""
    try:
        with open('用户员工端/frontend/login.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "登录页面文件未找到", 404

@app.route('/user/login.html')
@app.route('/user/login')
def user_login_page():
    """用户端登录页面"""
    try:
        with open('用户员工端/frontend/user/login.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户登录页面文件未找到", 404

@app.route('/employee/login.html')
@app.route('/employee/login')
def employee_login_page():
    """员工端登录页面"""
    try:
        with open('用户员工端/frontend/employee/login.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工登录页面文件未找到", 404

@app.route('/employee/attendance.html')
@app.route('/employee/attendance')
def employee_attendance_page():
    """员工端考勤页面"""
    try:
        with open('用户员工端/frontend/employee/attendance.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工考勤页面文件未找到", 404

@app.route('/employee/salary.html')
@app.route('/employee/salary')
def employee_salary_page():
    """员工端工资页面"""
    try:
        with open('用户员工端/frontend/employee/salary.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工工资页面文件未找到", 404

@app.route('/employee/performance.html')
@app.route('/employee/performance')
def employee_performance_page():
    """员工端绩效页面"""
    try:
        with open('用户员工端/frontend/employee/performance.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工绩效页面文件未找到", 404

@app.route('/employee/profile.html')
@app.route('/employee/profile')
def employee_profile_page():
    """员工端个人中心页面"""
    try:
        with open('用户员工端/frontend/employee/profile.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工个人中心页面文件未找到", 404

@app.route('/employee/announcements.html')
@app.route('/employee/announcements')
def employee_announcements_page():
    """员工端公告页面"""
    try:
        with open('用户员工端/frontend/employee/announcements.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "员工公告页面文件未找到", 404

@app.route('/worker/login.html')
@app.route('/worker/login')
def worker_login_page():
    """工人端登录页面"""
    try:
        with open('用户员工端/frontend/worker/login.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "工人登录页面文件未找到", 404


@app.route('/register.html')
@app.route('/register')
def register_page():
    """注册页面"""
    try:
        with open('用户员工端/frontend/register.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "注册页面文件未找到", 404

@app.route('/user/register.html')
@app.route('/user/register')
def user_register_page():
    """用户注册页面"""
    try:
        with open('用户员工端/frontend/user/register.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户注册页面文件未找到", 404


@app.route('/user/notice.html')
@app.route('/user/notice')
def user_notice_page():
    """用户端公告页面"""
    try:
        with open('用户员工端/frontend/user/notice.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户公告页面文件未找到", 404

@app.route('/user/repair.html')
@app.route('/user/repair')
def user_repair_page():
    """用户端报修页面"""
    try:
        with open('用户员工端/frontend/user/repair.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户报修页面文件未找到", 404

@app.route('/user/activity.html')
@app.route('/user/activity')
def user_activity_page():
    """用户端活动页面"""
    try:
        with open('用户员工端/frontend/user/activity.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户活动页面文件未找到", 404

@app.route('/user/map.html')
@app.route('/user/map')
def user_map_page():
    """用户端地图页面"""
    try:
        with open('用户员工端/frontend/user/map.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户地图页面文件未找到", 404

@app.route('/user/profile.html')
@app.route('/user/profile')
def user_profile_page():
    """用户端个人中心页面"""
    try:
        with open('用户员工端/frontend/user/profile.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户个人中心页面文件未找到", 404

@app.route('/user/debug.html')
@app.route('/user/debug')
def user_debug_page():
    """用户端调试页面"""
    try:
        with open('用户员工端/frontend/user/debug.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户调试页面文件未找到", 404

@app.route('/user/message.html')
@app.route('/user/message')
def user_message_page():
    """用户端消息页面"""
    try:
        with open('用户员工端/frontend/user/message.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户消息页面文件未找到", 404

@app.route('/user/order_status.html')
@app.route('/user/order_status')
def user_order_status_page():
    """用户端订单状态页面"""
    try:
        with open('用户员工端/frontend/user/order_status.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户订单状态页面文件未找到", 404

@app.route('/user/reset.html')
@app.route('/user/reset')
def user_reset_page():
    """用户端密码重置页面"""
    try:
        with open('用户员工端/frontend/user/reset.html', 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "用户密码重置页面文件未找到", 404


@app.route('/activity.html')
def activity_page():
    """社区活动页面"""
    return send_from_directory('.', 'activity.html')

@app.route('/salary.html')
def salary_page():
    """工资管理页面"""
    return send_from_directory('.', 'salary.html')

@app.route('/property.html')
def property_page():
    """物业管理页面"""
    return send_from_directory('.', 'property.html')

@app.route('/join.html')
def join_page():
    """物业加盟页面"""
    return send_from_directory('.', 'join.html')

@app.route('/stat.html')
def stat_page():
    """统计分析页面"""
    return send_from_directory('.', 'stat.html')

@app.route('/map.html')
def map_page():
    """地图管理页面"""
    return send_from_directory('.', 'map.html')


@app.route('/employee/css/<path:filename>')
def employee_css(filename):
    """员工端CSS文件"""
    return send_from_directory('用户员工端/frontend/css', filename)

@app.route('/employee/js/<path:filename>')
def employee_js(filename):
    """员工端JS文件"""

    try:
        return send_from_directory('用户员工端/frontend/employee/js', filename)
    except:

        return send_from_directory('用户员工端/frontend/js', filename)


@app.route('/user/css/<path:filename>')
def user_css(filename):
    """用户端CSS文件"""
    return send_from_directory('用户员工端/frontend/css', filename)

@app.route('/user/js/<path:filename>')
def user_js(filename):
    """用户端JS文件"""
    return send_from_directory('用户员工端/frontend/js', filename)


if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)
