var chart;
function showLineChart(dataY, total) {
    var danwei;
    var showtitle;
    var numUnit;
    var totalSum = eval('(' + total + ')');
    var totalMax = 0;
    for(i in totalSum){
        if(totalMax < totalSum[i]){
            totalMax = totalSum[i];
        }
    }
    totalMax = Math.ceil(totalMax/1000);
    danwei = '円';
    showtitle = "売上指数";
    var c = $('#chart'), dataX = c.attr('data-x').split(',');
    chart = new Highcharts.Chart({
        chart: {
            renderTo: 'chart', //图表放置的容器，DIV 
            defaultSeriesType: 'line', //图表类型line(折线图), 
            zoomType: 'x'   //x轴方向可以缩放 
        },
        credits: {
            enabled: false   //右下角不显示LOGO 
        },
        title: {
            text: "折れ線図",//图表标题
            //x : 100,
            y: -100
        },
        subtitle: {
            text: ''  //副标题 
        },
        xAxis: {//x轴 
            categories: dataX, //x轴标签名称 
            gridLineWidth: 0, //设置网格宽度为1 
            lineWidth: 2, //基线宽度 
            labels: {y: 26}  //x轴标签位置：距X轴下方26像素 
        },
         yAxis: [
            {
                labels: {
                    formatter: function () {
                        if (this.value < 1000) {
                            numUnit = "千";
                            return this.value + numUnit + danwei;
                        } else {
                            numUnit = "百万";
                            return this.value / 1000 + numUnit + danwei;
                        }
                    }
                },
                title: {text: '<strong>' + showtitle + '</strong>'}, //标题 
                lineWidth: 1, //基线宽度
                gridLineColor: '#8AB8E6',
                alternateGridColor: {
                    linearGradient: {
                        x1: 0, y1: 1,
                        x2: 1, y2: 1
                    },
                    stops: [
                        [0, '#FAFCFF'],
                        [0.5, '#F5FAFF'],
                        [0.8, '#E0F0FF'],
                        [1, '#D6EBFF']
                    ]
                }
            },
            {
                minTickInterval: totalMax,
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
                title: {text: '<strong>' + showtitle + '</strong>'}, //标题 
                opposite: true ,
            }
        ],
        plotOptions: {
            line: {
                dataLabels: {
                    enabled: false  //在数据点上显示对应的数据值 
                },
                enableMouseTracking: true,
                animation: {
                    duration: 3000,
                    easing: 'linear'
                }
            },
            column :{
                pointWidth: 50,
            }
        },
        legend: {//图例 
            layout: 'horizontal', //图例显示的样式：水平（horizontal）/垂直（vertical） 
            backgroundColor: '#ffc', //图例背景色 
            align: 'center', //图例水平对齐方式 
            verticalAlign: 'top', //图例垂直对齐方式 
            x: 50, //相对X位移 
            y: -10, //相对Y位移 
            floating: true, //设置可浮动
            shadow: true  //设置阴影 
        },
        exporting: {
            enabled: false  //设置导出按钮不可用 
        },
        series: dataY,
        tooltip: {
            formatter: function () {
                if(totalSum[this.x] > 0){
                    percent = Math.round(this.y/(totalSum[this.x])*10000)/100 + '%'
                }
                if (this.y > 1000) {
                    numUnit = "百万";
                    return this.x + '<br/>' + this.series.name + ': ' + fmoney(this.y / 1000, 2) + numUnit + danwei + '<br/>' + percent;
                }
                else {
                    numUnit = "千";
                    return this.x + '<br/>' + this.series.name + ': ' + fmoney(this.y, 2) + numUnit + danwei + '<br/>' + percent;
                }
            }
        }
    });
}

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

function checkAll() {
    var dd = $("input[name='checkId']");
    for (i = 0; i < dd.length; i++) {
        if (!dd[i].disabled) {
            dd[i].checked = $("#chk-all").attr("checked");
        }
    }
}

function checkAllHide(tagId) {
    showLine();
    checks = checkList();
    if (checks.length == 0) {
        $(tagId).attr("checked", true);
    }
    if (checks.length > 10) {
        $(tagId).attr("checked", false);
    }

}

function checkList() {
    var check_list = new Array();
    $("input[name='checkId']").each(function () {
        if (this.checked) {
            check_list.push(this.value);
        }
    });
    return check_list;
}

