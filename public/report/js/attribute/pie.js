function fmoney(s, n) {
    n = n > 0 && n <= 20 ? n : 2;
    s = parseFloat((s + "").replace(/[^\d\.-]/g, "")).toFixed(n) + "";
    var l = s.split(".")[0].split("").reverse(), r = s.split(".")[1];
    t = "";
    for (i = 0; i < l.length; i++) {
        t += l[i] + ((i + 1) % 3 == 0 && (i + 1) != l.length ? "," : "");
    }
    return t.split("").reverse().join("") + "." + r;
}
$(function() {
    var chart = $('#chart'), dataX = chart.attr('data-x').split(','), dataY = chart
            .attr('data-y').split(','), newDataY = [];

    var total = chart.attr('total');
    var title = "";
    if (total > 1000) {
        total = total / 1000;
        title = "<strong>売上指数(合計" + fmoney(total, 2) + "百万円)</strong>"
    }
    else {
        title = "<strong>売上指数(合計" + fmoney(total, 2) + "千円)</strong>"
    }

    for (var i = 0, len = dataY.length; i < len; i++) {
        tmp = [];
        tmp.push(dataX[i]);
        tmp.push(parseInt(dataY[i], 10));
        newDataY.push(tmp);
    }
    chart.highcharts({
        chart: {
            plotBackgroundColor: null,
            plotBorderWidth: 1, //null,
            plotShadow: false,
            events: {
                load: function() {
                    this.renderer.image(baseImageUrl + '/images/icon/chart-icon.png?v2018041914', this.chartWidth / 2 - 92, this.chartHeight / 2 - 26, 184, 53)
                            .attr({
                        zIndex: 7
                    })
                            .add();
                }
            }
        },
        title: {
            text: title
        },
        tooltip: {
            pointFormat: '{series.name}: <b>{point.percentage:.2f}%</b>'
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<b>{point.name}</b>: {point.percentage:.2f} %',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [{
                type: 'pie',
                name: 'シェア',
                data: newDataY
            }]
    });
});
    