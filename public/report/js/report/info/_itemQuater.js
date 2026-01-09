function drawItemQuater() {
    var chartName = 'itemQuater';
    var datalist = [];
    var id = "#charts-itemQuater";
    if (!document.querySelector(id)) {
        return false;
    };
    var chart = new Vue({
        el: id,
        data: {
            datalist: datalist,
            dataAttr: {
                makerList: {},
            },
            dataLoaded: false,
            chart: {},
            makerSelected: 0,
        },
        mounted: function () {
        },
        watch: {
            datalist: function () {
                this.render();
            },
            makerSelected: function () {
                this.render(true);
            }
        },
        computed: {
            needDisplay: function () {
                let page = window.formApp.computedForm.page;
                let pageType = page == 2;
                let flag = pageType;
                //var arr = Object.keys(this.datalist);  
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
                    flag: true,
                    msg: '',
                };
                if (!this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['loading'];
                } else if (window.formApp.computedForm.makers.length == 0) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nomaker'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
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
                if (reflow && chartNeedRender.call(this)) {
                    if (this.chart != undefined && typeof this.chart.dispose == 'function') {
                        this.chart.dispose();
                    }
                    itemQuaterMounted.call(this, 'chartdiv_itemQuater', 'itemQuater', arrcpu + '・単価・商品TOP10 （四分割）');
                    itemQuaterPriceSalesMounted.call(this, 'chartdiv_itemQuaterSales', 'itemQuaterSales', arrcpu + '・商品TOP10（四分割）', 0);
                    itemQuaterPriceSalesMounted.call(this, 'chartdiv_itemQuaterPrice', 'itemQuaterPrice', '単価・商品TOP10（四分割）', 1);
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
            },
        },
    });
    //添加到window对象中
    window.setCharts(chartName, chart);
};


function itemQuaterMounted(ref, chartName, titletext) {
    var titletext = arguments.length > 2 ? arguments[2] : '';
    //chart的銷毀
    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    if (this.chart != undefined) {
        if (this.chart instanceof am4charts.Chart) {
            this.chart.dispose();
        } else if (this.chart[chartName] != undefined) {
            this.chart[chartName].dispose();
        }
    };
    if (this.datalist.itemPareto == undefined) {
        return false;
    }
    var htmlContainer = this.$refs[ref];
    var chart = am4core.create(htmlContainer, am4charts.XYChart);
    chart.data = this.datalist.itemPareto[this.makerSelected];
    chart.dataAttr = this.dataAttr.itemPareto;

    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;

    //todo下载
    chart.exporting.menu = new am4core.ExportMenu();
    chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    chart.colors.list = chart.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = chart.dataAttr.order;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    //旋轉橫軸m
    categoryAxis.renderer.labels.template.fontSize = Math.min(16, Math.max(8, 16 - chart.data.length * 0.3));
    categoryAxis.renderer.labels.template.rotation = -45;
    //categoryAxis.renderer.labels.template.horizontalCenter = "middle";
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
                    dataText: dataContext == undefined ? '' : ('&nbsp;' + dataContext.name)
                });
            });
        }
        if (b.dataItem && b.dataItem.dataContext) {
            return b.dataItem.dataContext.name_merge;
        } else {
            return a;
        }
    });
    categoryAxis.renderer.grid.template.disabled = true;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    valueAxis.min = 0;
    let arrtiptext = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let tooltiptip = parseInt(salesOrNum) == 0 ? "(千円)" : "(個)";
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    valueAxis.title.text = arrtiptext;
    valueAxis.title.fontWeight = "bold";
    valueAxis.cursorTooltipEnabled = false;
    for (let i in chart.dataAttr.values) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.sequencedInterpolation = true;
        series.dataFields.valueY = parseInt(salesOrNum) == 0 ? chart.dataAttr.values[i] : chart.dataAttr.numvalues[i];
        series.dataFields.categoryX = chart.dataAttr.order;
        series.dataFields.r_name = chart.dataAttr.category;
        series.columns.template.strokeWidth = 0;
        series.columns.template.maxWidth = 50;
        series.legendName = chart.dataAttr.valuesName[i].replace("待替换", arrcpu);
        series.name = chart.dataAttr.valuesName[i];
        series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>\
            {r_name}:\
        </div>\
        <div>" + arrtiptext + ": {valueY.formatNumber('#,###.')}" + tooltiptip + "</div>";
    }
    let paretoValueAxis;
    for (let i in chart.dataAttr.linevalues) {
        if (paretoValueAxis == undefined) {
            paretoValueAxis = chart.yAxes.push(new am4charts.ValueAxis());
            paretoValueAxis.renderer.opposite = true;
            //paretoValueAxis.min = min_ratio;
            //paretoValueAxis.max = max_ratio;
            //paretoValueAxis.strictMinMax = true;
            paretoValueAxis.renderer.grid.template.disabled = true;
            paretoValueAxis.numberFormatter = new am4core.NumberFormatter();
            paretoValueAxis.numberFormatter.numberFormat = "#";
            paretoValueAxis.cursorTooltipEnabled = false;
            //paretoValueAxis.title.text = "累積シェア(%)";
            //paretoValueAxis.title.fontWeight = "bold";
        }
        let paretoSeries = chart.series.push(new am4charts.LineSeries());
        paretoSeries.dataFields.valueY = chart.dataAttr.linevalues[i];
        paretoSeries.dataFields.categoryX = chart.dataAttr.order;
        paretoSeries.name = chart.dataAttr.lineName[i];
        paretoSeries.legendName = chart.dataAttr.lineName[i];
        paretoSeries.tooltipText = "単価" + ": {valueY.formatNumber('#')}(円)[/]";
        paretoSeries.yAxis = paretoValueAxis;
    }
    //算range的始末x chart.data就是maker对应的datalist
    let startCate = Array();
    let endCate = Array();
    for (let i in chart.data) {
        if (chart.data[i]['maker_rank'] == 1) {
            startCate.push(chart.data[i]['order']);
            if (chart.data[i]['order'] != 1) {
                endCate.push(chart.data[i]['order'] - 1);
            }
        }
    }
    endCate.push(chart.data[chart.data.length - 1]['order']);

    for (let i in startCate) {
        let range = categoryAxis.axisRanges.create();
        range.category = startCate[i];
        range.endCategory = endCate[i];
        range.tick.length = 50;
        //range.grid.disabled = true;
        range.tick.disabled = false;
        range.tick.strokeOpacity = 0.6;
        range.tick.stroke = am4core.color("#ccc");
        range.tick.location = 0;
        let j = parseInt(parseInt(i) + 1);
        range.label.text = "Q" + j;
        range.label.rotation = 0;
        range.label.dy = 25;
        range.label.horizontalCenter = "middle";
    }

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

    //把chart分配給vue實例
    this.chart[chartName] = chart;
}




function itemQuaterPriceSalesMounted(ref, chartName, titletext, type) {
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
    if (this.datalist.itemStack == undefined) {
        return false;
    }
    var htmlContainer = this.$refs[ref];
    var chart = am4core.create(htmlContainer, am4charts.XYChart);
    chart.data = this.datalist.itemStack[this.makerSelected];
    chart.dataAttr = this.dataAttr.itemStack;
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    //todo下载
    chart.exporting.menu = new am4core.ExportMenu();
    chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    chart.colors.list = chart.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = chart.dataAttr.order;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.labels.template.horizontalCenter = "middle";
    categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
        if (b.dataItem && b.dataItem.dataContext) {
            return b.dataItem.dataContext.qName;
        } else {
            return a;
        }
    });

    categoryAxis.renderer.grid.template.disabled = true;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    //valueAxis.min = 0;
    let arrtiptext;
    let tooltiptip;
    if (type == 0) {
        arrtiptext = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
        tooltiptip = parseInt(salesOrNum) == 0 ? "(千円)" : "(個)";
    } else {
        arrtiptext = "単価";
        tooltiptip = "(円)"
    }
    valueAxis.title.text = arrtiptext;
    valueAxis.title.fontWeight = "bold";
    valueAxis.cursorTooltipEnabled = false;

    for (let i in chart.dataAttr.seriesName[this.makerSelected]) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.name = chart.dataAttr.seriesName[this.makerSelected][i];
        if (type == 0) {
            if (salesOrNum == 0) {
                series.dataFields.valueY = chart.dataAttr.seriesSales[i];
            } else {
                series.dataFields.valueY = chart.dataAttr.seriesNum[i];
            }
        } else {
            series.dataFields.valueY = chart.dataAttr.seriesPrice[i];
        }
        series.dataFields.categoryX = chart.dataAttr.order;
        series.dataFields.itemName = chart.dataAttr.itemName[i];
        series.stacked = true;
        series.legendName = chart.dataAttr.seriesName[this.makerSelected][i];

        series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>\
                                {itemName}:\
                            </div>\
                            <div>"+ arrtiptext + ":{valueY.formatNumber('#,###.')}" + tooltiptip + "</div>";
        series.strokeOpacity = 0;
        series.strokeWidth = 0;
        series.sequencedInterpolation = true;
        series.columns.template.maxWidth = 50;

        //隐藏tooltip
        series.tooltip.dom.setAttribute('visibility', 'hidden');
        //设置tooltip向下
        series.tooltip.pointerOrientation = "down";
        //hover时显示tooltip
        series.events.on('over', function (ev) {
            if (ev.pointer == undefined) {
                return true;
            }
            let series = ev.target;
            let seriesSet = chart.seriesContainer.children;
            seriesSet.each(function (v) {
                if (v != series) {
                    v.tooltip.dom.setAttribute('visibility', 'hidden');
                }
            });
            series.tooltip.dom.setAttribute('visibility', '');
        });
        series.adapter.add('tooltipHTML', function (a, b, c) {
            if (b.isHover) {
                return a;
            } else {
                return null;
            }
        });
    }
    for (let i in chart.dataAttr.periodRange['startCate'][this.makerSelected]) {
        let startCate = chart.dataAttr.periodRange['startCate'][this.makerSelected][i];
        let endCate = chart.dataAttr.periodRange['endCate'][this.makerSelected][i];
        let labelText = chart.dataAttr.periodRange['labelText'][this.makerSelected][i];
        drawRange(startCate, endCate, labelText, 0);
    }
    let startCate1 = chart.dataAttr.makerRange['startCate'][this.makerSelected];
    let endCate1 = chart.dataAttr.makerRange['endCate'][this.makerSelected];
    let labelText1 = chart.dataAttr.makerRange['labelText'][this.makerSelected];
    drawRange(startCate1, endCate1, labelText1, 1);

    function drawRange(startCate, endCate, labelText, type) {
        let range = categoryAxis.axisRanges.create();
        range.category = startCate;
        range.endCategory = endCate;
        range.tick.length = type == 0 ? 40 : 60;
        //range.grid.disabled = true;
        range.tick.disabled = false;
        range.tick.strokeOpacity = 0.6;
        range.tick.stroke = am4core.color("#ccc");
        range.tick.location = 0;
        range.label.text = labelText,
            range.label.dy = type == 0 ? 15 : 30;
        range.label.horizontalCenter = "middle";
        range.label.fontSize = type == 0 ? 12 : 14;
        range.label.fontWeight = type == 0 ? "bolder" : "bold";
    }

    // Cursor
    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "panY";
    //Legend
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";
    chart.legend.dy = 15;
    chart.legend.maxHeight = 100;
    chart.legend.innerWidth = 50;
    chart.legend.scrollable = true;
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    //把chart分配給vue實例
    this.chart[chartName] = chart;
}
