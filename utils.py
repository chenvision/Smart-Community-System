import datetime

# 获取当前日期
def get_current_date():
    return datetime.datetime.now().strftime('%Y-%m-%d')

# 处理错误响应
def handle_error(message, code=400):
    return jsonify({"error": message}), code
