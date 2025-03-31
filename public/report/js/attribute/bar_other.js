function fmoney(s, n) {
    var isFloat = true;
    if (n == 0) {
        isFloat = false;
    }
    n = n > 0 && n <= 20 ? n : 2;
    s = parseFloat((s + "").replace(/[^\d\.-]/g, "")).toFixed(n) + "";
    var l = s.split(".")[0].split("").reverse(), r = s.split(".")[1];
    t = "";
    for (i = 0; i < l.length; i++) {
        t += l[i] + ((i + 1) % 3 == 0 && (i + 1) != l.length ? "," : "");
    }
    if (isFloat) {
        return t.split("").reverse().join("") + "." + r;
    }
    else {
        return t.split("").reverse().join("")
    }
}

$(function () {
    var chart = $('#chart_other'), dataX = chart.attr('data-x').split(','), dataUrl = chart
        .attr('data-url'), dataCids = chart.attr('data-cids').split(',');

    var total = chart.attr('total');
    var title = "<strong>商品ランク入り数(合計" + fmoney(total, 0) + ")</strong>";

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
            }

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
                        ;
                    } else {
                        yLabelVal = yLabelVal / 1000 + "(千)";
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
        //plotOptions: {
        //    series: {
        //        cursor: 'pointer',
        //        events: {
        //            click: function (e) {
        //                window.open(dataUrl + '?cid=' + dataCids[e.point.x]);
        //            }
        //        }
        //    }
        //},
        series: [
            {
                name: '商品ランク入り数',
                data: obj
            }
        ]
    });
});