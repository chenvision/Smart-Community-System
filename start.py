import subprocess
import webbrowser
import time

# 初始化数据库
subprocess.run(['python', 'init_db.py'])

# 启动后端服务
subprocess.Popen(['python', 'app.py'])

# 等待服务启动
time.sleep(3)

# 打开三端页面
webbrowser.open('http://localhost:5000/admin.html')
time.sleep(1)
webbrowser.open('http://localhost:5000/employee/index.html')
time.sleep(1)
webbrowser.open('http://localhost:5000/user/index.html')

print("系统已启动")
print("管理员: admin/admin123")
print("员工: employee/emp123") 
print("用户: user/user123")
input("按回车键退出...")
