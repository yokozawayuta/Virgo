function drawItemYearSales() {
    var chartName = 'itemYearSales';
    var datalist = [];
    var dataAttr = [];
    //var title = '売上・対前年比単価差分 & 成長率';
    var id = "#charts-itemYearSales";
    if (!document.querySelector(id)) {
        return false;
    };
    var chart = new Vue({
        el: id,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            dataLoaded: false,
            chart: {},
        },
        mounted: function () {
        },
        watch: {
            datalist: function () {
                this.render();
            },
        },
        computed: {
            needDisplay: function () {
                let page = window.formApp.computedForm.page;
                let pageType = page == 2;
                let flag = pageType;
                if (!flag) {
                    $("input[value=" + chartName + "]").parent().addClass('disabled');
                    $(this.$el).parent().parent().hide();
                } else {
                    if ((!chartClosed.call(this))) {
                        $(this.$el).parent().parent().show();
                    };
                    $("input[value=" + chartName + "]").parent().removeClass('disabled');
                }
                return pageType;
            },
            //检查表单数据是否符合图表需要的条件
            checkResult: function () {
                let result = {
                    flag: 0,
                    msg: '',
                };
                if (!this.dataLoaded) {
                    result.flag = 1;
                    result.msg = _params['text']['msg']['loading'];
                } else if (window.formApp.computedForm.makers.length == 0) {
                    result.flag = 2;
                    result.msg = _params['text']['msg']['nomaker'];
                } else if (window.formApp.computedForm.dates.length <= 1) {
                    result.flag = 3;
                    result.msg = _params['text']['msg']['nogrowth'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = 4;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
        },
        methods: {
            //reflow == true 表示强制更新
            render: function (reflow) {
                // console.time(chartName + '-chart-render');
                var reflow = arguments.length < 1 ? false : arguments[0];
                let salesOrNum = window.infoApp.computedForm.salesOrNum;
                let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
                let itemtext = arrcpu + "・比較期間単価差分";
                if (reflow && chartNeedRender.call(this)) {
                    if (this.chart != undefined && typeof this.chart.dispose == 'function') {
                        this.chart.dispose();
                    }
                    itemYearSalesMounted.call(this, 'chartdiv_itemYearSales', 'itemYearSales', itemtext);
                    itemYearSalesMounted.call(this, 'chartdiv_itemYearSalesGrowth', 'itemYearSalesGrowth', '成長率');
                    this.hasRendered = true;
                };
                // console.timeEnd(chartName + '-chart-render');
            },
            scrollLeft: function () {
                let _container = this.$el.querySelector('.multi-chart-container');
                _container.scrollLeft = 0;
            },
            scrollRight: function () {
                let _container = this.$el.querySelector('.multi-chart-container');
                _container.scrollLeft = _container.scrollWidth;
            }
        },
        beforeDestroy: function () {
            if (this.chart) {
                this.chart.dispose();
            }
        },
    });

    //添加到window对象中
    window.setCharts(chartName, chart);
};


function itemYearSalesMounted(ref, chartName, titletext) {
    var titletext = arguments.length > 2 ? arguments[2] : '';
    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    //chart的銷毀
    if (this.chart != undefined) {
        if (this.chart instanceof am4charts.Chart) {
            this.chart.dispose();
        } else if (this.chart[chartName] != undefined) {
            this.chart[chartName].dispose();
        }
    };
    if (this.datalist.length == 0) {
        return false;
    }
    var htmlContainer = this.$refs[ref];
    var chart = am4core.create(htmlContainer, am4charts.XYChart);
    chart.data = this.datalist;
    chart.dataAttr = this.dataAttr;
    let isGrowth = false; // 判断是否是 伸张率
    let values = chart.dataAttr.makercds;
    switch (chartName) {
        case "itemYearSalesGrowth":
            if (chart.dataAttr.period.length == 1) {
                $(this.$refs[ref]).hide();
                return;
            } else {
                $(this.$refs[ref]).show();
            };
            isGrowth = true;
            break;
    };

    //设置htmlContainer的高度
    htmlContainer.style.height = 400 + Math.floor(values.length / 6) * 20;

    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    chart.exporting.menu = new am4core.ExportMenu();
    chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;
    //设置标题
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    // Create axes
    var categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = 'rank';
    categoryAxis.numberFormatter.numberFormat = "#,###.";
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "left";
    categoryAxis.renderer.labels.template.rotation = -45;
    categoryAxis.renderer.labels.template.fontSize = Math.min(16, Math.max(8, 16 - chart.data.length * values.length * 0.15));
    // categoryAxis.renderer.inversed = true;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    //categoryAxis.renderer.labels.template.fontSize = 10;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.renderer.grid.template.disabled = true;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
        if (b.dataItem.endCategory == undefined) {
            let g = b.dom;
            if (g != null && g.tipListen != true) {
                g.addEventListener('mouseover', function (e) {
                    AxisLabelOverHandler(e, g);
                });
            }
            let dataContext = b.dataItem.dataContext;
            requestAnimationFrame(function () {
                let tspan = g.querySelector('tspan');
                if (tspan == null) {
                    return;
                }
                setAttrs(tspan, {
                    //fontSize: "0.4rem",
                    dataText: dataContext == undefined ? '' : ('&nbsp;' + dataContext.name_text)
                });
            });
        }
        if (b.dataItem && b.dataItem.dataContext) {
            return b.dataItem.dataContext.name_merge;
        } else {
            return a;
        }
    });
    //设置maker图标
    categoryAxis.renderer.labels.template.fontFamily = "'ic'," + _params.fontFamily;
    //categoryAxis.renderer.labels.template.dy = -30;
    var axis = [], titles = [salesOrNum == 0 ? '売上(千円)' : '販売数(個)', '平均単価(円)'], valueAxisCount = isGrowth ? 1 : 2;
    for (var i = 0; i < valueAxisCount; i++) {
        var valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
        valueAxis.renderer.opposite = (i == 1);
        valueAxis.renderer.labels.template.fontSize = 10;
        valueAxis.title.fontWeight = "bold";
        if (!isGrowth) {
            valueAxis.title.text = titles[i];
        } else {
            valueAxis.title.text = "成長率(%)";
        }
        valueAxis.renderer.minWidth = 50;
        valueAxis.renderer.grid.template.disabled = i == 1;
        axis.push(valueAxis);
    }
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let tooltiptip = parseInt(salesOrNum) == 0 ? "(千円)" : "(個)";
    var initSeries = (function () {
        if (!isGrowth) {
            return function (date) {
                for (var date = 0; date < chart.dataAttr.period.length; date++) {
                    //sales column series
                    let series = chart.series.push(new am4charts.ColumnSeries());
                    series.sequencedInterpolation = true;
                    if (salesOrNum == 0) {
                        series.dataFields.valueY = "sales" + date;
                    } else {
                        series.dataFields.valueY = "num" + date;
                    }
                    series.dataFields.categoryX = 'rank';
                    series.legendName = chart.dataAttr.period[date] + titles[0];
                    series.columns.strokeWidth = 0;
                    series.columns.template.maxWidth = 50;
                    series.strokeWidth = 0;
                    series.columns.fillOpacity = 0;
                    series.columns.template.fill = this.dataAttr.colors[date];
                    series.tooltipHTML = "<div style='width:500px;white-space:normal;word-break:break-all;font-weight:bold'>\
                            {name_text}:\
                        </div>" +
                        "<div>ランク:" + "{rank}</div>" +
                        "<div> " + chart.dataAttr.period[date] + arrcpu + ":  {valueY.formatNumber('#,###.')}" + tooltiptip + "</div>";
                };

                for (var date = 0; date < chart.dataAttr.period.length; date++) {
                    //price line series
                    let lineSeries = chart.series.push(new am4charts.LineSeries());
                    lineSeries.strokeWidth = 2;
                    lineSeries.dataFields.valueY = "price" + date;
                    lineSeries.dataFields.categoryX = "rank";
                    lineSeries.yAxis = axis[1];
                    lineSeries.legendName = chart.dataAttr.period[date] + titles[1];
                    lineSeries.fill = am4core.color(this.dataAttr.colors[date + 2]);
                    lineSeries.stroke = am4core.color(this.dataAttr.colors[date + 2]);
                    lineSeries.tooltipHTML = "<div style='width:500px;white-space:normal;word-break:break-all;font-weight:bold'>\
                        {name_text}:\
                    </div>" +
                        "<div> " + chart.dataAttr.period[date] + "  単価:  {price" + date + ".formatNumber('#,###.')}(円)</div>";
                }
            }
        } else {
            return function () {
                var date = 0;
                let series = chart.series.push(new am4charts.ColumnSeries());
                series.sequencedInterpolation = true;
                series.dataFields.valueY = "growth0";
                series.dataFields.categoryX = 'rank';
                series.legendName = chart.dataAttr.period[date] + titles[0];
                series.yAxis = axis[0];
                series.columns.strokeWidth = 0;
                series.columns.fillOpacity = 0;
                series.columns.template.fill = am4core.color(this.dataAttr.colors[date]);
                var valueLabel = series.bullets.push(new am4charts.LabelBullet());
                valueLabel.label.dy = -10;
                valueLabel.label.fontSize = 10;
                valueLabel.label.hideOversized = false;
                valueLabel.label.truncate = false;
                valueLabel.label.text = "{valueY}";
                series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>\
                    {name_text}:\
                </div>" +
                    "<div>ランク:" + "{rank}</div>" +
                    "<div> 成長率:  {valueY.formatNumber('#.##')}%</div>";
            }
        }
    })();


    initSeries.call(this);

    //创建range
    var i = 1;
    while (i < this.datalist.length) {
        let range = categoryAxis.axisRanges.create();
        range.category = i;
        range.endCategory = i + 9;
        range.tick.length = 80;
        range.tick.disabled = false;
        range.tick.strokeOpacity = 0.6;
        range.tick.stroke = am4core.color("#ccc");
        range.tick.location = 0;
        range.label.text = this.dataAttr.makernms[Math.floor(i / 10)];
        range.label.rotation = 0;
        range.label.dy = 30;
        i = i + 10;
    };

    requestAnimationFrame(function () {
        let chart = charts.itemYearSales.chart[chartName];
        let ranges = chart.xAxes.getIndex(0).axisRanges;
        requestAnimationFrame(function () {
            ranges.each(function (v, index) {
                let g = v.label ? v.label.dom : undefined;
                if (g == undefined) {
                    return;
                };
                let tspan = g.querySelector('tspan');
                if (tspan == null) {
                    return;
                };
                let makercd = chart.dataAttr.makercds[index], makerType = getMakerType(makercd);
                switch (makerType) {
                    case 0:
                        tspan.innerHTML = _params.unicodes.heart + tspan.innerHTML;
                        break;
                    case 1:
                        tspan.innerHTML = _params.unicodes.swords + tspan.innerHTML;
                        break;
                }
            });
        });

    });


    chart.cursor = new am4charts.XYCursor();
    //chart.cursor.behavior = "panY";
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart[chartName] = chart;
};


