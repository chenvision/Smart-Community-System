const API_BASE = 'http://localhost:5000';

function apiRequest(url, method = 'GET', data = null) {
    // 标准化URL处理
    let fullUrl = url;

    if (!url.startsWith('http')) {
        // 确保URL以/开头
        if (!url.startsWith('/')) {
            url = '/' + url;
        }

        // 构建完整URL
        fullUrl = API_BASE + url;
    }

    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
        mode: 'cors', // 启用CORS
    };

    // 添加认证token（如果存在）
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.token) {
        options.headers['Authorization'] = `Bearer ${user.token}`;
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    console.log('API Request:', method, fullUrl, data); // 调试日志

    return fetch(fullUrl, options)
        .then(res => {
            console.log('API Response status:', res.status); // 调试日志
            return res.json();
        })
        .catch(err => {
            console.error('API Error:', err);
            return { success: false, error: err.message };
        });
}
