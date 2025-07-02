// 地图功能：加载后端社区点/物业点并展示在高德地图，支持弹窗
function loadMapPoints() {
    if (!window.map) window.initMap();
    window.map.clearMap();
    let msgArr = [];
    if (document.getElementById('showCommunities').checked) {
        fetch('http://localhost:5000/api/communities')
            .then(r => r.json())
            .then(res => {
                if (res.success) {
                    res.communities.forEach(c => {
                        const marker = new AMap.Marker({
                            position: [c.lng, c.lat],
                            title: c.name,
                            icon: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_b.png'
                        });
                        marker.on('click', function (e) {
                            showMapPopup(e.target.getPosition(), `<b>社区</b><br>名称：${c.name}<br>经纬度：${c.lng},${c.lat}`);
                        });
                        window.map.add(marker);
                    });
                    msgArr.push(`社区点${res.communities.length}个`);
                }
            });
    }
    if (document.getElementById('showProperties').checked) {
        fetch('http://localhost:5000/api/properties')
            .then(r => r.json())
            .then(res => {
                if (res.success) {
                    res.properties.forEach(p => {
                        if (p.lng && p.lat) {
                            const marker = new AMap.Marker({
                                position: [p.lng, p.lat],
                                title: p.name,
                                icon: 'https://webapi.amap.com/theme/v1.3/markers/n/mark_r.png'
                            });
                            marker.on('click', function (e) {
                                showMapPopup(e.target.getPosition(), `<b>物业</b><br>名称：${p.name}<br>地址：${p.address || ''}<br>状态：${p.status}<br>经纬度：${p.lng},${p.lat}`);
                            });
                            window.map.add(marker);
                        }
                    });
                    msgArr.push(`物业点${res.properties.length}个`);
                }
            });
    }
    setTimeout(() => {
        document.getElementById('mapMsg').innerText = msgArr.length ? '已加载' + msgArr.join('，') : '未选择任何点类型';
    }, 800);
}
function showMapPopup(position, html) {
    var popup = document.getElementById('mapPopup');
    popup.innerHTML = html;
    popup.style.display = 'block';
    // 地图容器偏移，简单处理
    var mapRect = document.getElementById('mapContainer').getBoundingClientRect();
    popup.style.left = (position[0] ? window.map.lngLatToContainer(position).x : 100) + mapRect.left + 10 + 'px';
    popup.style.top = (position[1] ? window.map.lngLatToContainer(position).y : 100) + mapRect.top + 10 + 'px';
}
document.addEventListener('click', function(e) {
    if (!e.target.closest('#mapPopup')) {
        document.getElementById('mapPopup').style.display = 'none';
    }
});
window.initMap = function() {
    window.map = new AMap.Map('mapContainer', {
        center: [116.397428, 39.90923],
        zoom: 13
    });
}
// 增加地图点刷新与轨迹功能
window.refreshMapPoints = loadMapPoints;
window.showHistoryTrack = function(worker_id) {
    fetch(`http://localhost:5000/api/map/track/${worker_id}`)
        .then(r=>r.json())
        .then(res=>{
            if(res.success && res.track && window.map) {
                const line = new AMap.Polyline({
                    path: res.track.map(p=>[p.lng,p.lat]),
                    strokeColor: '#1890ff',
                    strokeWeight: 4
                });
                window.map.add(line);
                alert('已加载历史轨迹，共' + res.track.length + '个点');
            } else {
                alert(res.msg||'未获取到轨迹');
            }
        });
};
window.onload = function() {
    window.initMap();
    document.getElementById('refreshMapBtn') && (document.getElementById('refreshMapBtn').onclick = loadMapPoints);
};
