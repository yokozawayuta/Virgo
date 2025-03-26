/**
 * 初始化monthbar图的vue实例
 */
function drawMonthbarCharts() {
    var chartName = 'monthbar';
    var datalist = [];
    var dataAttr = [];
    let name = "#charts-monthbar";
    let titletext = "・単価　月別（累計）";
    if (!document.querySelector(name)) {
        return false;
    }
    var monthbarCharts = new Vue({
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
                let flag = page != 2;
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
                    monthbarMounted.call(this);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
            },
            IMGDownload: function(type, $target) {
                if (this.chart != undefined && !this.chart._disposed) {
                    if(!this.isHandlingDownload){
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
                    }else{
                        //暂定是否需要弹窗提示
                        jBottomAlert('画像ダウンロード中、少々お待ちください。', { theme: 'danger', position: 'top' });
                    }  
                }else{
                    //暂定是否需要弹窗提示
                    jBottomAlert('グラフ生成中、少々お待ちください。', { theme: 'danger', position: 'top' });
                }
                
            },
        }
    });
    window.setCharts(chartName, monthbarCharts);
}


//monthbar圖生成
function monthbarMounted() {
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

    let chart = am4core.create(this.$refs.chartdiv_monthbar, am4charts.XYChart);
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    chart.data = this.datalist;
    //todo 下載
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    chart.colors.list = this.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = this.dataAttr.category;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    categoryAxis.renderer.labels.template.rotation = -45;
    categoryAxis.renderer.grid.template.disabled = true;
    categoryAxis.title.text = '月別';
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "right";

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    valueAxis.tooltip.exportable = false;
    let arrtext = parseInt(salesOrNum) == 0 ? "売上(千円)" : "販売数(個)";
    let arrlegend = parseInt(salesOrNum) == 0 ? "合計/売上" : "合計/販売数";
    let tooltiptip = parseInt(salesOrNum) == 0 ? "(千円)" : "(個)";
    valueAxis.title.text = arrtext;
    valueAxis.title.fontWeight = "bold"
    //valueAxis.cursorTooltipEnabled = false;

    for (let i in this.dataAttr.values) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.sequencedInterpolation = true;
        if (salesOrNum == 0) {
            series.dataFields.valueY = this.dataAttr.values[i];
        } else {
            series.dataFields.valueY = this.dataAttr.numvalues[i];
        }
        series.dataFields.categoryX = this.dataAttr.category;
        series.tooltipText = "{valueY}" + tooltiptip;
        series.columns.template.strokeWidth = 0;
        series.legendName = this.dataAttr.valuesName[i].replace("待替换", arrlegend);
        series.columns.template.width = am4core.percent(100);
        series.columns.template.maxWidth = 50;
        series.columns.template.column.fillOpacity = 0.8;
        series.name = this.dataAttr.valuesName[i];
        //series.tooltip.exportable = false;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
    }

    let paretoValueAxis;
    for (let i in this.dataAttr.pricevalues) {
        if (paretoValueAxis == undefined) {
            paretoValueAxis = chart.yAxes.push(new am4charts.ValueAxis());
            paretoValueAxis.renderer.opposite = true;
            //paretoValueAxis.min = min_ratio;
            //paretoValueAxis.max = max_ratio;
            paretoValueAxis.strictMinMax = true;
            paretoValueAxis.renderer.grid.template.disabled = true;
            paretoValueAxis.numberFormatter = new am4core.NumberFormatter();
            paretoValueAxis.numberFormatter.numberFormat = "#,###.";
            //paretoValueAxis.cursorTooltipEnabled = false;
            paretoValueAxis.title.text = "単価(円)";
            paretoValueAxis.title.fontWeight = "bold";
            //paretoValueAxis.tooltip.exportable = false;
            //下载时分别隐藏每个series
            chart.exporting.events.on("exportstarted", function (ev) {
                paretoValueAxis.tooltip.disabled = true;
            });
            chart.exporting.events.on("exportfinished", function (ev) {
                paretoValueAxis.tooltip.disabled = false;
            });
        }
        let priceSeries = chart.series.push(new am4charts.LineSeries());
        priceSeries.dataFields.valueY = this.dataAttr.pricevalues[i];
        priceSeries.dataFields.categoryX = this.dataAttr.category;
        priceSeries.tooltipText = "{valueY}(円)";
        priceSeries.yAxis = paretoValueAxis;
        priceSeries.legendName = this.dataAttr.linevaluesName[i];
        priceSeries.name = this.dataAttr.linevaluesName[i];
        let bullet = priceSeries.bullets.push(new am4core.Circle());
        bullet.radius = 3;
        bullet.strokeWidth = 0;
        priceSeries.strokeWidth = 1;
        priceSeries.minBulletDistance = 8;
        priceSeries.stroke = am4core.color("#777");
        //priceSeries.tooltip.exportable = false;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            priceSeries.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            priceSeries.tooltip.disabled = false;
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
    //chart.legend.markers.template.disabled = true;
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;
}