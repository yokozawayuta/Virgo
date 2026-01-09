/**
 * 初始化stack图的vue实例
 */
function drawStackCharts() {
    var chartName = 'stack';
    var datalist = [];
    var dataAttr = [];
    let name = "#charts-stack";
    let titletext = "構成比比較（ジャンル別）";
    if (!document.querySelector(name)) {
        return false;
    }
    var stackCharts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            sortDatalist: [],
            titletext: titletext,
            dataLoaded: true,
            chartRendering: false,
            sortType: -1,
            sortOrder: 2,
        },
        mounted: function () {
            //生成tip
            let _container = $("<div></div>"), _content = $("<div style='min-width:6em;text-align:center'></div>");
            let _this = $('#stack-sort');
            _this.jTip(_content, {
                parent: $("#chartsdiv_stack"),
                hideDelay: 200,
                inheritContainer: _container,
                mouseover: function () {
                    _content.html(_this.attr('data-tip'));
                },
                containerCss: function (css) {
                    return {
                        top: css.top - 7,
                        fontSize: 12,
                        padding: 5,
                    };
                },
                angleCss: function (css) {
                    return {
                        borderWidth: '7px 5px 0px 5px',
                        left: "calc(50% - 5px)",
                    };
                }
            });
        },
        computed: {
            needDisplay: function () {
                let page = window.formApp.computedForm.page;
                let flag = page == 0;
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
                } else if (window.formApp.computedForm.makers.length == 0) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nomaker'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
            makerList: function () {
                if (this.dataAttr.valuesName == undefined) {
                    return { '-1': 'NO DATA' };
                } else {
                    this.sortType = 0;
                    return this.dataAttr.valuesName;
                }
            },
        },
        watch: {
            datalist: function () {
                if (this.sortType == -1) {
                    this.sortType = 0;
                }
                this.sortDatalist = JSON.parse(JSON.stringify(this.datalist));
                this.sortChart();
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
                    stackMounted.call(this);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
            },
            sortChart: function () {
                let _type = this.sortType;
                let _order = this.sortOrder;
                let _name;
                let flag = 1;
                if (_type >= 0) {
                    _name = this.dataAttr.values[_type];
                    switch (_order) {
                        case 1:
                            this.sortDatalist.sort((a, b) => (Percent2Float(a[_name]) - Percent2Float(b[_name])));
                            break;
                        case 2:
                            this.sortDatalist.sort((a, b) => (Percent2Float(b[_name]) - Percent2Float(a[_name])));
                            break;
                        default:
                            flag = 0;
                    }
                } else {
                    flag = 0;
                }
                if (flag > 0) {
                    this.chartRedraw();
                } else {
                    jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;ソート方法を選択してください。', { theme: 'danger', position: 'top', duration: 5000 });
                }
            },
            chartRedraw: function () {
                let _this = this;
                _this.chartRendering = true;
                _this.hasRendered = false;
                setTimeout(function () {
                    _this.render(true);
                    _this.chartRendering = false;
                }, 500);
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
        }
    });
    window.setCharts(chartName, stackCharts);
}

//stack图生成
function stackMounted() {
    //chart的銷毀
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    }
    if (this.sortDatalist.length == 0) {
        return false;
    }

    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let titletext = arrcpu + this.titletext;

    let chart = am4core.create(this.$refs.chartdiv_stack, am4charts.XYChart);
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    chart.data = this.sortDatalist;
    //todo 下载
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;
    // let export_item = {
    //     'name_text': 'ジャンル',
    // }
    // let export_order = Array();
    // export_order.push('name_text');

    chart.colors.list = this.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.yAxes.push(new am4charts.CategoryAxis());
    if (_params['isIE'] && this.dataAttr.cate_min) {
        categoryAxis.dataFields.category = this.dataAttr.cate_min;
    } else {
        categoryAxis.dataFields.category = this.dataAttr.category;
    }
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.grid.template.opacity = 0;
    categoryAxis.numberFormatter.numberFormat = "#.";
    categoryAxis.renderer.inversed = true;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    categoryAxis.renderer.grid.template.disabled = true;
    categoryAxis.title.text = 'ジャンル';
    categoryAxis.title.fontWeight = "bold";
    let valueAxis = chart.xAxes.push(new am4charts.ValueAxis());
    //valueAxis.renderer.inside = true;
    //valueAxis.renderer.labels.template.disabled = true;
    valueAxis.renderer.labels.template.fontSize = 10;
    valueAxis.numberFormatter.numberFormat = "#'%'";
    valueAxis.tooltip.exportable = false;
    valueAxis.min = 0;
    /* valueAxis.title.text = 'rate';
    valueAxis.title.fontWeight = "bold";
    valueAxis.title.align = "right";
    valueAxis.title.dx = '-50'; */
    /* 自定义下载，暂时不用
    var download_data=Array();
    for(let i in this.datalist.datalist){
        let data_item={};
        data_item['カテゴリー']=this.datalist[i]['name_text'];
        for(let j in this.dataAttr.values){
            data_item[this.dataAttr.valuesName[j]]=this.datalist[i][this.dataAttr.values[j];]
        }
        download_data.push(data_item);
    } */
    for (let i in this.dataAttr.values) {
        // export_item[this.dataAttr.values[i]] = this.dataAttr.valuesName[i];
        // export_order.push(this.dataAttr.values[i]);
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.name = this.dataAttr.valuesName[i];
        series.dataFields.valueX = this.dataAttr.values[i];
        series.dataFields.categoryY = this.dataAttr.category;
        series.stacked = true;
        series.columns.template.fontSize = 10;
        series.columns.template.strokeWidth = 0;
        series.columns.template.maxHeight = 50
        series.legendName = this.dataAttr.valuesName[i];
        let legName = this.dataAttr.valuesName[i];
        series.tooltipHTML = "<div style='min-width:300px;max-width:500px;white-space:normal;word-break:break-all;font-weight:bold'>" +
            legName + ":{valueX}</div>";
        series.adapter.add('tooltipHTML', function (a, b, c) {
            if (b.isHover) {
                return a;
            } else {
                return null;
            }
        });
        //series.tooltip.exportable = false;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
        /* series.columns.template.tooltipText = this.dataAttr.valuesName[i] + ":{valueX}";
        series.tooltip.dom.setAttribute('display','none');
        series.tooltip.dom.style.transition = 'all 0.3s';
        series.tooltip.pointerOrientation = "down";
        series.tooltip.dy = -15;
        series.events.on('over',function(ev){
            if(ev.pointer == undefined){
                return true;
            }
            let series = ev.target;
            let seriesSet = chart.seriesContainer.children;
            seriesSet.each(function(v){
                v.tooltip.dom.setAttribute('display', 'none');
            });
            series.tooltip.dom.setAttribute('display', '');
        }); */
    }

    // chart.exporting.dataFields = export_item;
    // chart.exporting.dataFieldsOrder = export_order;
    chart.exporting.events.on("exportstarted", function (ev) {
        valueAxis.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        valueAxis.tooltip.disabled = false;
    });
    // Cursor
    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "panY";
    //Legend
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";
    chart.legend.maxHeight = 100;
    chart.legend.scrollable = true;
    //chart.legend.markers.template.disabled = true;
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;
}