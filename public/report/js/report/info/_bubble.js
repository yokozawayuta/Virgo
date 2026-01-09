/**
 * 初始化bubble图的vue实例
 */
function drawBubbleCharts() {
    var chartName = 'bubble';
    var datalist = [];
    var dataAttr = [];
    let name = "#charts-bubble";
    let titletext = "・バブルチャート";
    if (!document.querySelector(name)) {
        return false;
    }
    var bubbleCharts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            titletext: titletext,
            dataLoaded: false,
            chartRendering: false,
        },
        watch: {
            datalist: function () {
                this.render();
            },
            rkNeedRefresh: function () {
                if ($('#toggle-chart-2:checked').length > 0) {
                    if (this.rkNeedRefresh) {
                        this.chartRedraw();
                    }
                }
            }
        },
        computed: {
            //检查表单数据是否符合图表需要的条件
            checkResult: function () {
                let result = {
                    flag: true,
                    msg: '',
                };
                if (!this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['loading'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
            rkNeedRefresh: function () {
                if (window.formApp.rkNeedRefresh == undefined) {
                    return false;
                } else {
                    return window.formApp.rkNeedRefresh;
                }
            },
        },
        methods: {
            //reflow == true 表示强制更新
            render: function (reflow) {
                var reflow = arguments.length < 1 ? false : arguments[0];
                if (reflow && chartNeedRender.call(this)) {
                    // console.time(chartName + '-chart-render');
                    if (this.chart != undefined && !this.chart._disposed) {
                        this.chartRendering = true;
                        this.chart.dispose();
                    }
                    bubbleMounted.call(this);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }

            },
            chartRedraw: function () {
                let _this = this;
                _this.chartRendering = true;
                _this.hasRendered = false;
                setTimeout(function () {
                    $(window).scrollTop(1);
                }, 1100);
            },
            IMGDownload: function (type, $target) {
                if (this.chart != undefined && !this.chart._disposed) {
                    if (!this.isHandlingDownload) {
                        this.isHandlingDownload = true;
                        let _span = $target.parentNode.nextElementSibling;
                        // $($target).html('processing...<i class="fa fa-spinner fa-pulse"></i>');
                        $(_span).toggleClass('visible-switch');
                        //由于框架的export没有回调，使用setTimeout+锁的方式来防止连续重复点击造成多下载并发引起卡顿或者崩溃
                        //在一个下载完成之前不会触发另一个下载事件
                        let that = this;
                        setTimeout(function () {
                            that.chart.exporting.export(type);
                        }, 500, that);
                        setTimeout(function () {
                            that.isHandlingDownload = false;
                            $(_span).toggleClass('visible-switch');
                        }, 2500, that);
                    } else {
                        //暂定是否需要弹窗提示
                        jBottomAlert('画像ダウンロード中、少々お待ちください。', { theme: 'danger', position: 'top' });
                    }
                } else {
                    //暂定是否需要弹窗提示
                    jBottomAlert('グラフ生成中、少々お待ちください。', { theme: 'danger', position: 'top' });
                }

            },
        },
    });
    //添加到window对象中
    window.setCharts(chartName, bubbleCharts);
}



//bubble图生成
function bubbleMounted() {
    //chart的銷毀
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    }
    if (this.datalist.length == 0) {
        return false;
    }

    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let titletext = arrcpu + this.titletext;

    var chart = am4core.create(this.$refs.chartdiv_bubble, am4charts.XYChart);
    if (window.formApp.computedForm.page == 2) {
        let tempDatalist = JSON.parse(JSON.stringify(this.datalist));
        for (let i = 0; i < tempDatalist.length; i++) {
            if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                tempDatalist[i].needDel = 0;
            } else {
                tempDatalist[i].needDel = 1;
            }
        }
        for (let i = tempDatalist.length - 1; i >= 0; i--) {
            if (tempDatalist[i].needDel == 1) {
                tempDatalist.splice(i, 1);
            }
        }
        chart.data = tempDatalist;
    } else {
        chart.data = this.datalist;
    }
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    // let export_item = {};
    // if (this.dataAttr.page == 0) {
    //     export_item['name'] = "ジャンル";
    // } else if (this.dataAttr.page == 1) {
    //     export_item['name'] = "メーカー";
    // } else {
    //     export_item['name'] = "商品";
    // }
    // export_item['rk'] = "ランク";
    // export_item['x'] = "シェア";
    // export_item['y'] = "成長率";
    // export_item['total'] = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    // if (this.dataAttr.valuesName[0]) {
    //     export_item['sales0'] = this.dataAttr.valuesName[0] + "売上";
    //     export_item['num0'] = this.dataAttr.valuesName[0] + "販売数";
    // }
    // if (this.dataAttr.valuesName[1]) {
    //     export_item['sales1'] = this.dataAttr.valuesName[1] + "売上";
    //     export_item['num1'] = this.dataAttr.valuesName[1] + "販売数";
    // }
    // chart.exporting.dataFields = export_item;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;
    let compare_arr = [];
    let compare_growth = [];
    //气泡图的边界，防止边界气泡被截断
    var mapFunc = function (v) {
        //console.log(v,key_name);
        if (v['x'] != null)
            compare_arr.push(toPoint(v['x']));
        if (v['y'] != null)
            compare_growth.push(toPoint(v['y']));
    }
    chart.data.map(mapFunc);
    //console.log(compare_growth);
    let max_ratio = (compare_arr.length > 1) ? 120 * Math.max.apply(null, compare_arr) : null;
    let max_growth = (compare_growth.length > 1) ? 100 * Math.max.apply(null, compare_growth) : 100;
    //max_growth=max_growth>0?max_growth:0;
    let min_growth = (compare_growth.length > 1) ? 100 * Math.min.apply(null, compare_growth) : -100;
    let gap = (max_growth - min_growth);
    gap = gap > max_growth ? gap : max_growth;
    gap = gap > Math.abs(min_growth) ? gap : min_growth;
    gap = Math.max(10, gap);
    max_growth += 2 * gap / 7;
    min_growth -= 2 * gap / 7;
    //min_growth=min_growth<0?min_growth:0;
    //console.log(max_growth,min_growth);
    var valueAxisX = chart.xAxes.push(new am4charts.ValueAxis());
    valueAxisX.renderer.ticks.template.disabled = true;
    valueAxisX.renderer.axisFills.template.disabled = true;
    valueAxisX.max = max_ratio;
    valueAxisX.min = 0;
    valueAxisX.title.text = "シェア率(%)";
    valueAxisX.title.fontWeight = "bold";
    valueAxisX.title.align = "right";
    //去掉竖线
    valueAxisX.renderer.grid.template.disabled = true;
    var valueAxisY = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxisY.renderer.ticks.template.disabled = true;
    valueAxisY.renderer.axisFills.template.disabled = true;
    valueAxisY.max = max_growth;
    valueAxisY.min = min_growth;
    valueAxisY.title.text = "成長率(%)";
    valueAxisY.title.fontWeight = "bold"
    //console.log(valueAxisY);

    var series = chart.series.push(new am4charts.LineSeries());
    series.dataFields.valueX = this.dataAttr.x;
    series.dataFields.valueY = this.dataAttr.y;
    series.dataFields.value = this.dataAttr.value;
    //series.dataFields.value = "value";
    series.dataFields.title = this.dataAttr.title;
    series.dataFields.rk = this.dataAttr.rk;
    //todo for-sentence
    series.dataFields.v_sales_0 = this.dataAttr.sales_0;
    series.dataFields.v_sales_1 = this.dataAttr.sales_1;
    series.dataFields.v_num_0 = this.dataAttr.num_0;
    series.dataFields.v_num_1 = this.dataAttr.num_1;
    series.strokeOpacity = 0;
    series.sequencedInterpolation = true;
    series.tooltip.pointerOrientation = "vertical";

    let labelBullet = series.bullets.push(new am4charts.LabelBullet());
    labelBullet.label.text = "{rk}";
    //labelBullet.fill = am4core.color("white");
    //labelBullet.label.dy = -20;

    var bullet = series.bullets.push(new am4core.Circle());
    //bullet.fill = am4core.color("#ff0000");
    if (this.dataAttr.page == 1) {
        bullet.fill = am4core.color("#0d54ac");
        bullet.adapter.add('fill', function (a, b, c) {
            let index = b.dataItem.index;
            let bubble = window.charts.bubble;
            if (bubble.dataAttr.page == 1) {
                switch (getMakerType(chart.data[index].info.makercd)) {
                    case 0:
                        a = am4core.color("#0dff2b");
                        break;
                    case 1:
                        a = am4core.color("#ff4209");
                        break;
                }
            }
            return a;
        })
    } else {
        bullet.propertyFields.fill = "color";
    }

    bullet.strokeOpacity = 0;
    bullet.strokeWidth = 2;
    bullet.fillOpacity = 0.5;
    bullet.stroke = am4core.color("#ffffff");
    bullet.hiddenState.properties.opacity = 0;
    let arrtip = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let arrdegree = parseInt(salesOrNum) == 0 ? "(千円)" : "(個)";
    let toolHtml = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>{info.marketShort}{title}:</div>"
        + "<div>ランク : {rk}</div><div>" + arrtip + ": {value.value.formatNumber('#,###.')}" + arrdegree + "</div>\
    <div>シェア : {valueX.formatNumber('#.00')}%</div>\
    <div>成長率 : {valueY.formatNumber('#.00')}%</div><div>";
    if (salesOrNum == 0) {
        for (var i in this.dataAttr.valuesName) {
            toolHtml += this.dataAttr.valuesName[i] + "売上 : {v_sales_" + i + ".formatNumber('#,###.')}(千円)</div>"
        }
    } else {
        for (var i in this.dataAttr.valuesName) {
            toolHtml += this.dataAttr.valuesName[i] + "販売数 : {v_num_" + i + ".formatNumber('#,###.')}(個)</div>"
        }
    }
    bullet.tooltipHTML = toolHtml;
    /* if(period1==undefined){
        toolHtml +=period0+":{v_sales_0.formatNumber('#,###.')}(千円)</div>";
        bullet.tooltipHTML = toolHtml; 
    }else{
        toolHtml +=period0+":{v_sales_0.formatNumber('#,###.')}(千円)</div><div>"+
        period1+":{v_sales_1.formatNumber('#,###.')}(千円)</div>";
        bullet.tooltipHTML = toolHtml;
    } */
    var outline = chart.plotContainer.createChild(am4core.Circle);
    outline.fillOpacity = 0;
    outline.strokeOpacity = 0.8;
    outline.stroke = am4core.color("#ff0000");
    outline.strokeWidth = 2;
    outline.hide(0);

    var blurFilter = new am4core.BlurFilter();
    outline.filters.push(blurFilter);

    bullet.events.on("over", function (event) {
        var target = event.target;
        outline.radius = target.pixelRadius + 2;
        outline.x = target.pixelX;
        outline.y = target.pixelY;
        outline.show();
    })

    bullet.events.on("out", function (event) {
        outline.hide();
    })

    var hoverState = bullet.states.create("hover");
    hoverState.properties.fillOpacity = 1;
    hoverState.properties.strokeOpacity = 1;

    series.heatRules.push({ target: bullet, min: 2, max: 60, property: "radius" });

    bullet.adapter.add("tooltipY", function (tooltipY, target) {
        return -target.radius;
    })
    //下载处理
    chart.exporting.events.on("exportstarted", function (ev) {
        outline.disabled = true;
        valueAxisX.tooltip.disabled = true;
        valueAxisY.tooltip.disabled = true;
        series.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        outline.disabled = false;
        valueAxisX.tooltip.disabled = false;
        valueAxisY.tooltip.disabled = false;
        series.tooltip.disabled = false;
    });

    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "zoomXY";
    chart.cursor.snapToSeries = series;

    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;

    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    //分配給vue實例
    this.chart = chart;

}