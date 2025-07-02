// 统计分析前端交互
function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }

window.onload = function() {
    $('#statSearchBtn').onclick = function() {
        const type = $('#statType').value;
        const group_by = $('#statGroup').value;
        const start = $('#statStart').value;
        const end = $('#statEnd').value;
        fetch('http://localhost:5000/api/statistics/flexible', {
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({
                table: type,
                group_by,
                agg: 'count',
                field: 'id',
                start, end
            })
        }).then(r=>r.json()).then(res=>{
            if(res.success) {
                renderStatChart(res.data, group_by);
            } else {
                $('#statMsg').innerText = res.msg||'统计失败';
            }
        });
    };
};
function renderStatChart(data, group_by) {
    const chartDom = document.getElementById('statChart');
    const myChart = echarts.init(chartDom);
    const option = {
        xAxis: { type: 'category', data: data.map(d=>d[group_by]) },
        yAxis: { type: 'value' },
        series: [{ data: data.map(d=>d.value), type: 'bar' }]
    };
    myChart.setOption(option);
}
