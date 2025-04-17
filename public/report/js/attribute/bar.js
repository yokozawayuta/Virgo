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

$(function () {
    var chart = $('#chart'), dataX = chart.attr('data-x').split(','), dataUrl = chart.attr('data-url'), dataIds = chart.attr('data-ids').split(',');
    var totalSum = chart.attr('total');
    var title = "";
    if (totalSum > 1000) {
        total = totalSum / 1000;
        title = "<strong>売上指数(合計" + fmoney(total, 2) + "百万円)</strong>";
    }
    else {
        total = totalSum;
        title = "<strong>売上指数(合計" + fmoney(total, 2) + "千円)</strong>";
    }

    var obj = eval('(' + chart.attr('data-y') + ')');

    chart.highcharts({
        chart: {
            plotBackgroundColor: '#d3f6f9',
            type: 'bar',
            events: {
                load: function () {
                    this.renderer.image(baseImageUrl + '/images/icon/chart-icon.png?v2018041914', this.chartWidth / 2 - 92, this.chartHeight / 2 - 26, 184, 53)
                        .attr({
                            zIndex: 7
                        })
                        .add();
                }
            },
            marginTop:30

        },
        legend: {
            enabled: false
        },
        title: {
            text: title
        },
        xAxis: {
            labels: {
                step: 1,
                formatter: function() {
                    var labelVal = this.value;
                    var showVal = '';
                    if (labelVal.length > 14) {
                        var loopCount = Math.ceil(labelVal.length / 14);
                        for (var i = 0; i < loopCount; i ++) {
                            if (i == loopCount - 1) {
                                showVal += labelVal.substring(i * 14, labelVal.length);
                            } else {
                                showVal += labelVal.substring(i * 14, i * 14 + 14) + '<br/>';
                            }
                        }
                    } else {
                        showVal = labelVal;
                    }
                    return showVal;
                }
            },
            categories: dataX
        },
        yAxis: {
            minTickInterval: chart.attr('minTickInterval'),
            labels: {
                formatter: function() {
                    var yLabelVal = this.value;
                    if (yLabelVal < 1000) {
                        yLabelVal += "千円";
                    } else {
                        yLabelVal = yLabelVal / 1000 + "百万円";
                    }
                    var showVal = '';
                    if (yLabelVal.length > 6) {
                        var loopCount = Math.ceil(yLabelVal.length / 6);
                        for (var i = 0; i < loopCount; i ++) {
                            if (i == loopCount - 1) {
                                showVal += yLabelVal.substring(i * 6, yLabelVal.length);
                            } else {
                                showVal += yLabelVal.substring(i * 6, i * 6 + 6) + '<br/>';
                            }
                        }
                    } else {
                        showVal = yLabelVal;
                    }
                    return showVal;
                }
            },
            min: 0,
            title: {
                text: null
            }
        },
        plotOptions: {
            series: {
                cursor: 'pointer',
                minPointLength: 3,
                events: {
                    click: function (e) {
                         location.href=dataUrl + '?dataId=' + dataIds[e.point.x] + '&showCategory=' + chart.attr('showCategory');
                    }
                }
            },
            bar: {
                dataLabels: {
                    enabled: true,
                    formatter: function () {
                        if (totalSum>0) {
                            return Math.round(this.y*10000/totalSum)/100 + '%';
                        }
                    },
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [
            {
                name: '売上指数（千円）',
                data: obj
            }
        ],
        tooltip: {
            formatter: function () {
                if (this.y > 1000) {
                    return this.x + ',' + fmoney(this.y / 1000, 2) + "百万円";
                }
                else {
                    return this.x + ',' + fmoney(this.y, 2) + "千円";
                }
            }
        }

    });
});

