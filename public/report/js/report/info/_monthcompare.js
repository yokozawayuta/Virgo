/**
 * 初始化monthcompare图的vue实例
 */
function drawMonthcompareCharts(name, titletext, chartName) {
    var datalist = [];
    var dataAttr = [];
    if (arguments.length == 0) {
        var name = "#charts-monthcompare";
    };
    if (arguments.length <= 1) {
        var titletext = '比較期間　成長率（月別）';
    }
    if (arguments.length <= 2) {
        var chartName = "monthcompare";
    }
    if (!document.querySelector(name)) {
        return false;
    }
    var monthcompareCharts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            titletext: titletext,
            dataLoaded: true,
            chartRendering: false,
        },
        computed: {
            needDisplay: function () {
                let page = window.formApp.computedForm.page;
                let flag = page != 2
                if (!flag) {
                    $("input[value=" + chartName + "]").parent().addClass('disabled');
                    $(this.$el).parent().parent().hide();
                } else {
                    if ((!chartClosed.call(this))) {
                        $(this.$el).parent().parent().show();
                    }
                    $("input[value=" + chartName + "]").parent().removeClass('disabled');
                }
                return flag;
            },
            checkResult: function () {
                let result = {
                    flag: true,
                    msg: '',
                };
                if (!this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['loading'];
                } else if (window.infoApp.computedForm.dates.length <= 1) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nogrowth'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
        },
        watch: {
            datalist: function () {
                this.render();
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
                    monthcompareMounted.call(this, chartName);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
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
    window.setCharts(chartName, monthcompareCharts);
}


function drawMonthlineCharts() {
    var chartName = 'monthline';
    var name = "#charts-monthline";
    var titletext = "比較期間　成長率（累計）";
    drawMonthcompareCharts(name, titletext, chartName);
}


//monthcompare圖生成
function monthcompareMounted(chartName) {
    var chartName = arguments.length > 0 ? arguments[0] : '';
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    }
    if (this.datalist.length == 0) {
        return false;
    }
    let titletext = this.titletext;
    let chart = am4core.create(this.$refs.chartdiv_monthcompare, am4charts.XYChart);
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    chart.data = this.datalist;

    //todo下載
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = this.dataAttr.category;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    categoryAxis.renderer.labels.template.fontSize = Math.min(16, Math.max(10, 16 - chart.data.length * 0.3));
    categoryAxis.renderer.labels.template.rotation = -45;
    categoryAxis.title.text = '月別';
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "right";

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    valueAxis.cursorTooltipEnabled = false;
    valueAxis.numberFormatter = new am4core.NumberFormatter();
    valueAxis.numberFormatter.numberFormat = "#'%'";
    valueAxis.cursorTooltipEnabled = false;
    valueAxis.title.text = "成長率(%)";
    valueAxis.title.fontWeight = "bold";
    valueAxis.tooltip.exportable = false;

    //显示 关闭全部 series
    let toggleSeries = chart.series.push(new am4charts.LineSeries());
    toggleSeries.legendName = '全部';
    toggleSeries.dataFields.categoryX = 'void';
    toggleSeries.dataFields.valueY = 'void';

    toggleSeries.events.on('hidden', function () {
        chart.seriesContainer.children.each(function (v) {
            v.hide();
        });
    });
    toggleSeries.events.on('shown', function () {
        chart.seriesContainer.children.each(function (v) {
            v.show();
        });
    });
    let strokeWidth = 1;
    if (this.dataAttr.strokeWidth != undefined) {
        strokeWidth = this.dataAttr.strokeWidth;
    };
    var isMonthLine = chartName == 'monthline';
    var seriesClass = isMonthLine ? am4charts.ColumnSeries : am4charts.LineSeries;
    for (let i in this.dataAttr.values) {
        let series = chart.series.push(new seriesClass());
        let color = am4core.color(this.dataAttr.colors[i]);
        series.stroke = color;
        series.fill = color;
        series.dataFields.valueY = this.dataAttr.values[i];
        series.dataFields.categoryX = this.dataAttr.category;
        if (!isMonthLine) {
            series.legendName = this.dataAttr.legendPre[i] + this.dataAttr.valuesName[i];
        } else {
            series.legendName = this.dataAttr.valuesName[i];
        }
        series.strokeWidth = strokeWidth;
        series.minBulletDistance = 8;
        if (isMonthLine) {
            series.columns.template.maxWidth = 50;
            series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>" + series.legendName + " : {valueY.formatNumber('#.00')}%</div>";
        }


        if (!isMonthLine) {
            series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>" + this.dataAttr.toolPre[i] + this.dataAttr.valuesName[i] + " : {valueY.formatNumber('#.00')}%</div>";
            let bullet = series.bullets.push(new am4core.Circle());
            bullet.radius = 3;
            bullet.strokeWidth = 0;
            series.dummyData = {
                href: window._params.svgs.circle.replace("fill='red'", "fill='" + svgEncode(this.dataAttr.colors[i], false) + "'")
            };
        }

        //设置labelBullet
        if (this.dataAttr.needLabelBullet == true) {
            var valueLabel = series.bullets.push(new am4charts.LabelBullet());
            valueLabel.label.dy = 10;
            valueLabel.label.fontSize = 12;
            //valueLabel.label.fontSize = 12-0.2*fontsizecount;
            valueLabel.label.hideOversized = false;
            valueLabel.label.truncate = false;
            valueLabel.label.text = "{valueY}";
            valueLabel.label.adapter.add('text', function (a, b) {
                return b.dataItem.valueY < 0 ? b.dataItem.valueY : ("+" + b.dataItem.valueY);
            });
            valueLabel.label.adapter.add('fill', function (a, b) {
                return b.dataItem.valueY < 0 ? am4core.color('red') : am4core.color('green');
            })
            valueLabel.adapter.add('dy', function (a, labelBullet, type) {
                return labelBullet.dataItem.valueY > 0 ? -20 : 0;
            });
            valueLabel.label.fill = color;
            valueLabel.label.hideOversized = false;
            valueLabel.label.truncate = false;
        }
        //series.tooltip.exportable = false;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
    }
    //下载时分别隐藏每个series
    chart.exporting.events.on("exportstarted", function (ev) {
        valueAxis.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        valueAxis.tooltip.disabled = false;
    });
    // Cursor
    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "panX";
    //Legend
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";
    chart.legend.maxHeight = 100;
    chart.legend.scrollable = true;
    //添加 selectAll 图片
    var marker = chart.legend.markers.template;
    marker.disposeChildren();
    chart.legend.useDefaultMarker = true;
    let toggleImage = marker.createChild(am4core.Image);
    toggleImage.width = 18;
    toggleImage.height = 18;
    toggleImage.verticalCenter = "top";
    toggleImage.horizontalCenter = "left";
    toggleImage.adapter.add("href", function (href, target) {
        if (target.dataItem.index == 0) {
            href = window._params.svgs.selectAll.replace("fill='red'", "fill='%23719acc' ");
        } else if (target.dataItem.dataContext.dummyData && target.dataItem.dataContext.dummyData.href) {
            href = target.dataItem.dataContext.dummyData.href;
        }
        return href;
    });


    //chart.legend.markers.template.disabled = true;
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;
}