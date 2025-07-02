from flask import Blueprint, request, jsonify, make_response
from database import db
from datetime import datetime, timedelta
import random
import json

statistics_bp = Blueprint('statistics', __name__)

@statistics_bp.route('/api/statistics/dashboard', methods=['GET'])
def get_dashboard_stats():
    """获取仪表板统计数据"""
    return jsonify({
        'success': True,
        'data': {
            'total_users': 1250,
            'total_employees': 45,
            'total_properties': 8,
            'total_repairs': 156,
            'pending_repairs': 12,
            'completed_repairs': 144,
            'total_announcements': 28,
            'active_activities': 5,
            'monthly_revenue': 285000,
            'satisfaction_rate': 94.5
        }
    })

@statistics_bp.route('/api/statistics/charts', methods=['GET'])
def get_chart_data():
    """获取图表数据"""

    months = ['1月', '2月', '3月', '4月', '5月', '6月']
    repair_data = [random.randint(10, 30) for _ in months]
    revenue_data = [random.randint(20000, 35000) for _ in months]
    user_growth = [random.randint(50, 150) for _ in months]
    
    return jsonify({
        'success': True,
        'data': {
            'repair_trend': {
                'months': months,
                'data': repair_data
            },
            'revenue_trend': {
                'months': months,
                'data': revenue_data
            },
            'user_growth': {
                'months': months,
                'data': user_growth
            },
            'property_distribution': [
                {'name': '阳光小区', 'value': 35},
                {'name': '绿园小区', 'value': 25},
                {'name': '花园小区', 'value': 20},
                {'name': '其他', 'value': 20}
            ],
            'repair_status': [
                {'name': '已完成', 'value': 144},
                {'name': '进行中', 'value': 8},
                {'name': '待处理', 'value': 4}
            ]
        }
    })

@statistics_bp.route('/api/statistics/reports', methods=['GET'])
def get_reports():
    """获取报表数据"""
    report_type = request.args.get('type', 'monthly')
    
    if report_type == 'monthly':
        return jsonify({
            'success': True,
            'data': {
                'title': '月度运营报告',
                'period': '2024年1月',
                'summary': {
                    'total_revenue': 285000,
                    'total_costs': 180000,
                    'profit': 105000,
                    'profit_margin': 36.8
                },
                'details': [
                    {'category': '物业费收入', 'amount': 220000},
                    {'category': '维修服务费', 'amount': 45000},
                    {'category': '其他收入', 'amount': 20000},
                    {'category': '人工成本', 'amount': -120000},
                    {'category': '维修材料', 'amount': -35000},
                    {'category': '其他支出', 'amount': -25000}
                ]
            }
        })
    
    return jsonify({
        'success': True,
        'data': {
            'title': '年度运营报告',
            'period': '2024年',
            'summary': {
                'total_revenue': 3420000,
                'total_costs': 2160000,
                'profit': 1260000,
                'profit_margin': 36.8
            }
        }
    })

@statistics_bp.route('/api/statistics/export', methods=['POST'])
def export_data():
    """导出统计数据"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        export_type = data.get('type', 'excel')
        category = data.get('category', 'repair')
        date_range = data.get('date_range', datetime.now().strftime('%Y-%m'))


        category_names = {
            'repair': '报修统计',
            'attendance': '考勤统计',
            'salary': '工资统计',
            'employee': '员工统计'
        }

        category_name = category_names.get(category, '数据统计')
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f'{category_name}_{date_range}_{timestamp}.{export_type}'


        export_data_content = generate_export_data(category, date_range)

        return jsonify({
            'success': True,
            'data': {
                'download_url': f'/api/download/{filename}',
                'filename': filename,
                'size': f'{len(str(export_data_content)) / 1024:.1f}KB',
                'records': len(export_data_content.get('records', [])),
                'export_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            },
            'msg': '数据导出成功'
        })

    except Exception as e:
        return jsonify({'success': False, 'msg': f'导出失败: {str(e)}'}), 500

def generate_export_data(category, date_range):
    """生成导出数据"""
    records = []

    if category == 'repair':
     
        for i in range(30):
            date = (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d')
            records.append({
                'date': date,
                'total_repairs': random.randint(1, 8),
                'pending': random.randint(0, 3),
                'in_progress': random.randint(0, 2),
                'completed': random.randint(3, 6)
            })
    elif category == 'attendance':

        for i in range(30):
            date = (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d')
            records.append({
                'date': date,
                'total_employees': random.randint(40, 45),
                'present': random.randint(35, 42),
                'late': random.randint(1, 3),
                'absent': random.randint(0, 2)
            })
    elif category == 'salary':

        for i in range(12):
            month = (datetime.now() - timedelta(days=i*30)).strftime('%Y-%m')
            records.append({
                'month': month,
                'total_salary': random.randint(200000, 300000),
                'employee_count': random.randint(40, 45),
                'average_salary': random.randint(4500, 6500)
            })
    elif category == 'employee':

        departments = ['管理部', '技术部', '客服部', '维修部']
        for dept in departments:
            records.append({
                'department': dept,
                'employee_count': random.randint(8, 15),
                'avg_performance': random.randint(75, 95),
                'avg_salary': random.randint(4000, 8000)
            })

    return {
        'category': category,
        'date_range': date_range,
        'records': records,
        'summary': {
            'total_records': len(records),
            'export_time': datetime.now().isoformat()
        }
    }

@statistics_bp.route('/api/statistics/flexible', methods=['POST'])
def flexible_statistics():
    """灵活统计分析"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'msg': '请求数据为空'}), 400

        analysis_type = data.get('type', 'trend')
        date_range = data.get('date_range', '30')
        metrics = data.get('metrics', ['repairs', 'revenue'])
        category = data.get('category', 'repair')
        start_date = data.get('start_date')
        end_date = data.get('end_date')


        if analysis_type == 'trend':
     
            days = int(date_range) if date_range.isdigit() else 30

      
            if start_date and end_date:
                start = datetime.strptime(start_date, '%Y-%m-%d')
                end = datetime.strptime(end_date, '%Y-%m-%d')
                days = (end - start).days + 1
                dates = [(start + timedelta(days=i)).strftime('%m-%d') for i in range(days)]
            else:
                dates = [(datetime.now() - timedelta(days=i)).strftime('%m-%d') for i in range(days, 0, -1)]

            result_data = {
                'dates': dates,
                'series': []
            }


            for metric in metrics:
                if metric == 'repairs' or category == 'repair':
                    result_data['series'].append({
                        'name': '报修数量',
                        'data': [random.randint(1, 8) for _ in dates]
                    })
                elif metric == 'revenue' or category == 'salary':
                    result_data['series'].append({
                        'name': '工资支出',
                        'data': [random.randint(8000, 15000) for _ in dates]
                    })
                elif metric == 'users' or category == 'attendance':
                    result_data['series'].append({
                        'name': '考勤人数',
                        'data': [random.randint(20, 45) for _ in dates]
                    })
                elif category == 'employee':
                    result_data['series'].append({
                        'name': '员工活跃度',
                        'data': [random.randint(30, 45) for _ in dates]
                    })

        elif analysis_type == 'comparison':
 
            result_data = {
                'categories': ['本月', '上月', '去年同期'],
                'series': []
            }

            for metric in metrics:
                if metric == 'repairs' or category == 'repair':
                    result_data['series'].append({
                        'name': '报修数量',
                        'data': [random.randint(20, 40), random.randint(15, 35), random.randint(10, 30)]
                    })
                elif metric == 'revenue' or category == 'salary':
                    result_data['series'].append({
                        'name': '工资支出',
                        'data': [random.randint(250000, 300000), random.randint(200000, 280000), random.randint(180000, 250000)]
                    })
                elif metric == 'users' or category == 'attendance':
                    result_data['series'].append({
                        'name': '考勤人数',
                        'data': [random.randint(800, 1200), random.randint(700, 1100), random.randint(600, 1000)]
                    })

        elif analysis_type == 'distribution':

            if category == 'repair':
                result_data = {
                    'categories': ['待处理', '处理中', '已完成', '已关闭'],
                    'data': [random.randint(5, 15), random.randint(10, 20), random.randint(50, 100), random.randint(20, 40)]
                }
            elif category == 'attendance':
                result_data = {
                    'categories': ['正常', '迟到', '早退', '缺勤'],
                    'data': [random.randint(80, 95), random.randint(3, 8), random.randint(2, 5), random.randint(1, 3)]
                }
            elif category == 'employee':
                result_data = {
                    'categories': ['管理层', '技术人员', '客服人员', '维修人员'],
                    'data': [random.randint(5, 10), random.randint(15, 25), random.randint(8, 15), random.randint(10, 20)]
                }
            else:
                result_data = {
                    'categories': ['阳光小区', '绿园小区', '花园小区', '其他'],
                    'data': [random.randint(20, 50) for _ in range(4)]
                }
        else:

            dates = [(datetime.now() - timedelta(days=i)).strftime('%m-%d') for i in range(30, 0, -1)]
            result_data = {
                'dates': dates,
                'series': [{
                    'name': '数据统计',
                    'data': [random.randint(10, 50) for _ in dates]
                }]
            }

        return jsonify({
            'success': True,
            'data': result_data,
            'msg': '统计分析完成'
        })

    except Exception as e:
        print(f"统计分析错误: {str(e)}") 
        return jsonify({'success': False, 'msg': f'分析失败: {str(e)}'}), 500

@statistics_bp.route('/api/download/<filename>', methods=['GET'])
def download_file(filename):
    """下载导出的文件"""
    try:

        if 'repair' in filename or '报修' in filename:
            content = "日期,报修总数,待处理,处理中,已完成\n"
            for i in range(30):
                date = (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d')
                content += f"{date},{random.randint(1,8)},{random.randint(0,3)},{random.randint(0,2)},{random.randint(3,6)}\n"
        elif 'attendance' in filename or '考勤' in filename:
            content = "日期,员工总数,出勤,迟到,缺勤\n"
            for i in range(30):
                date = (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d')
                content += f"{date},{random.randint(40,45)},{random.randint(35,42)},{random.randint(1,3)},{random.randint(0,2)}\n"
        elif 'salary' in filename or '工资' in filename:
            content = "月份,工资总额,员工人数,平均工资\n"
            for i in range(12):
                month = (datetime.now() - timedelta(days=i*30)).strftime('%Y-%m')
                content += f"{month},{random.randint(200000,300000)},{random.randint(40,45)},{random.randint(4500,6500)}\n"
        else:
            content = "部门,员工数量,平均绩效,平均工资\n"
            departments = ['管理部', '技术部', '客服部', '维修部']
            for dept in departments:
                content += f"{dept},{random.randint(8,15)},{random.randint(75,95)},{random.randint(4000,8000)}\n"

        response = make_response(content)
        response.headers['Content-Type'] = 'text/csv; charset=utf-8'
        response.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
        response.headers['Cache-Control'] = 'no-cache'

        return response

    except Exception as e:
        return jsonify({'success': False, 'msg': f'下载失败: {str(e)}'}), 500

@statistics_bp.route('/api/statistics/import', methods=['POST'])
def import_data():
    """导入统计数据"""
    try:

        if 'file' not in request.files:
            return jsonify({'success': False, 'msg': '未找到上传文件'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'success': False, 'msg': '未选择文件'}), 400


        allowed_extensions = {'csv', 'xlsx', 'xls'}
        if not ('.' in file.filename and file.filename.rsplit('.', 1)[1].lower() in allowed_extensions):
            return jsonify({'success': False, 'msg': '不支持的文件格式'}), 400


        filename = file.filename
        file_size = len(file.read())
        file.seek(0)  

     
        return jsonify({
            'success': True,
            'data': {
                'filename': filename,
                'size': f'{file_size / 1024:.1f}KB',
                'records_imported': random.randint(50, 200),
                'import_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            },
            'msg': '数据导入成功'
        })

    except Exception as e:
        return jsonify({'success': False, 'msg': f'导入失败: {str(e)}'}), 500
