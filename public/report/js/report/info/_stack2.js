/**
 * 初始化stack2图的vue实例
 */
function drawStack2Charts() {
    var chartName = 'stack2';
    var datalist = [];
    var dataAttr = [];
    let name = '#charts-stack2';
    let titletext = '構成比較（メーカー別）';
    if (!document.querySelector(name)) {
        return false;
    }
    var stack2Charts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            sortDatalist: [],
            titletext: titletext,
            dataLoaded: true,
            chartRendering: false,
            sortType: -1,
            sortOrder: 1,
            mkDate: -1,
        },
        mounted: function () {
            //生成tip
            let _container = $("<div></div>"), _content = $("<div style='min-width:6em;text-align:center'></div>");
            let _this = $('#stack2-sort');
            _this.jTip(_content, {
                parent: $("#chartsdiv_stack2"),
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
                let flag = page == 1;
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
                } else if (window.formApp.computedForm.makers.length == 0) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nomaker'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
            dateslen: function () {
                return window.formApp.computedForm.dates.length;
            }
        },
        watch: {
            datalist: function () {
                if (this.sortType == -1) {
                    this.sortType = 2;
                }
                if (this.dateslen > 1) {
                    if (this.mkDate == -1) {
                        this.mkDate = 1;
                    }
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
                    stack2Mounted.call(this);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
            },
            sortChart: function () {
                let _type = this.sortType;
                let _order = this.sortOrder;
                let _mkDate = this.mkDate - 1;
                let salesOrNum = window.infoApp.computedForm.salesOrNum;
                let dates = window.formApp.computedForm.dates;
                let _name;
                switch (_type) {
                    case 2:
                        _name = parseInt(salesOrNum) == 0 ? 'rakuten' : 'rakuten_num';
                        break;
                    case 3:
                        _name = parseInt(salesOrNum) == 0 ? 'yahoo' : 'yahoo_num';
                        break;
                    case 5:
                        _name = parseInt(salesOrNum) == 0 ? 'amazon' : 'amazon_num';
                        break;
                    default:
                        jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;ソート方法を選択してください。', { theme: 'danger', position: 'top', duration: 5000 });
                        return;
                }
                if (dates.length == 1) {
                    switch (_order) {
                        case 1:
                            this.sortDatalist.sort((a, b) => (Percent2Float(a[_name]) - Percent2Float(b[_name])));
                            break;
                        case 2:
                            this.sortDatalist.sort((a, b) => (Percent2Float(b[_name]) - Percent2Float(a[_name])));
                            break;
                    }
                } else {
                    let templist = [];
                    for (var i = 0; i < this.sortDatalist.length / 2; i++) {
                        let temp = {
                            0: this.sortDatalist[2 * i],
                            1: this.sortDatalist[2 * i + 1],
                        }
                        templist.push(temp);
                    }
                    switch (_order) {
                        case 1:
                            templist.sort((a, b) => (Percent2Float(a[_mkDate][_name]) - Percent2Float(b[_mkDate][_name])));
                            break;
                        case 2:
                            templist.sort((a, b) => (Percent2Float(b[_mkDate][_name]) - Percent2Float(a[_mkDate][_name])));
                            break;
                    }
                    for (var j = 0; j < templist.length; j++) {
                        this.sortDatalist[2 * j] = templist[j][0];
                        this.sortDatalist[2 * j]['order'] = 2 * j;
                        this.sortDatalist[2 * j + 1] = templist[j][1];
                        this.sortDatalist[2 * j + 1]['order'] = 2 * j + 1;
                    }
                }
                this.chartRedraw();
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
    window.setCharts(chartName, stack2Charts);
}


//stack2圖生成
function stack2Mounted() {
    //chart的銷毀
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    }
    if (this.sortDatalist.length == 0) {
        return false;
    }
    //計算div的高度，防止所選maker太多導致柱子頂到一起
    var div_height = Math.max(500, 30 * this.sortDatalist.length);
    $("#chartsdiv_stack2").height(div_height);

    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let titletext = "比較期間" + arrcpu + this.titletext;

    let count = this.dataAttr.periodNum;
    let chart = am4core.create(this.$refs.chartdiv_stack2, am4charts.XYChart);
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    chart.data = this.sortDatalist;
    //todo 下载
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.timeoutDelay = timeOutDelay;
    // let export_item = {
    //     'region': 'メーカー',
    //     'category': '期間',
    //     'rakuten': '樂天売上シェア',
    //     'yahoo': 'ヤフー売上シェア',
    //     'amazon': 'アマゾン売上シェア',
    // };
    // chart.exporting.dataFields = export_item;
    chart.exporting.filePrefix = titletext;
    chart.colors.list = this.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });
    let categoryAxis = chart.yAxes.push(new am4charts.CategoryAxis());
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.grid.template.opacity = 0;
    categoryAxis.renderer.inversed = true;
    //categoryAxis.numberFormatter.numberFormat = "#.";
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    categoryAxis.renderer.grid.template.disabled = true;
    //把y軸的order添加文字
    categoryAxis.dataFields.category = count == 2 ? this.dataAttr.order : this.dataAttr.region;
    categoryAxis.renderer.labels.template.fontSize = 12;
    //设置font family 用来在label中显示图标
    categoryAxis.renderer.labels.template.fontFamily = "'ic'," + _params.fontFamily;
    //b.className => 'AxisLabel'
    categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
        let g = b.dom;
        let dataContext = b.dataItem.dataContext,
            makercd = dataContext == undefined ? undefined : dataContext.info.makercd,
            makerType = getMakerType(makercd),
            unicode = '';
        let fullName = '', name = '';
        if (count == 1) {
            //只有一年
            if (dataContext) {
                fullName = dataContext.name_text;
                name = dataContext.name_merge;
            }
            g.addEventListener('mouseover', function (e) {
                AxisLabelOverHandler(e, g);
            });
            let matrix_e_d = 0;
            switch (makerType) {
                case 0: //my maker
                    unicode = _params['unicodes']['heart'];
                    matrix_e_d = -12;
                    break;
                case 1: //competition
                    unicode = _params['unicodes']['swords'];
                    matrix_e_d = -12;
                    break;
            };
            requestAnimationFrame(function () {
                let tspan = g.querySelector('tspan');
                if (tspan == null) {
                    return;
                };
                tspan.innerHTML = unicode + '&nbsp;' + name;
                setAttrs(tspan, {
                    dataText: unicode + '&nbsp;' + fullName,
                });
                let children = g.children[0];
                //let matrix = Matrix.prototype.clone(children.transform.baseVal[0].matrix);
                let matrix = new Matrix(getComputedStyle(children).transform);
                //因为maker的图标占一个字符，所以dx需要加一个fontsize(12px)
                let e_x = 0;
                switch (window.getExplorer()) {
                    case 'Chrome':
                        e_x = -14 + matrix_e_d;
                        break;
                    case 'Firefox':
                    case 'Safari':
                        e_x = -84 + matrix_e_d;
                        break;

                }
                setAttrs(children, {
                    transform: matrix.multi(new Matrix(1, 0, 0, 1, e_x, 0)).toString(),
                });
            });
        } else {
            //两年
            if (b.dummyData && b.dummyData.isRangeLabel) {
                //添加监听
                g.addEventListener('mouseover', function (e) {
                    AxisLabelOverHandler(e, g);
                });
                //range label
                name = b.dummyData.name;
                fullName = b.dummyData.fullName;
                requestAnimationFrame(function () {
                    let tspan = g.querySelector('tspan');
                    if (tspan == null) {
                        return;
                    };
                    tspan.innerHTML = b.dummyData.html + name;
                    setAttrs(tspan, {
                        dataText: b.dummyData.html + fullName,
                    });
                    let children = g.children[0];
                    //let matrix = Matrix.prototype.clone(children.transform.baseVal[0].matrix);
                    let matrix = new Matrix(getComputedStyle(children).transform);
                    matrix.e = 25;
                    setAttrs(children, {
                        transform: matrix.toString(),
                    });
                });
            } else if (dataContext) {
                name = dataContext.category;
                fullName = dataContext.name_text;
            };
        }
        return name;
    });
    categoryAxis.title.text = 'メーカー';
    categoryAxis.title.fontWeight = "bold";

    let valueAxis = chart.xAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.labels.template.fontSize = 10;
    //valueAxis.numberFormatter.numberFormat = "#'%'";
    valueAxis.min = 0;
    valueAxis.max = 100;
    valueAxis.tooltip.exportable = false;
    /* valueAxis.title.text = 'rate';
    valueAxis.title.fontWeight = "bold";
    valueAxis.title.align = "right";
    valueAxis.title.dx = '-50'; */
    for (let i in this.dataAttr.valuesName) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        if (count == 2) {
            series.dataFields.categoryY = this.dataAttr.order;
        } else {
            series.dataFields.categoryY = this.dataAttr.region;
        }
        if (salesOrNum == 0) {
            series.dataFields.valueX = this.dataAttr.valuesName[i];
        } else {
            series.dataFields.valueX = this.dataAttr.valuesNumName[i];
        }

        series.stacked = this.dataAttr.stackCondition[i];
        series.columns.template.fontSize = 10;
        series.columns.template.strokeWidth = 0;
        series.columns.template.maxHeight = 50;
        //series.colunms. = this.dataAttr.category;
        series.legendName = this.dataAttr.valuesName[i];
        let legName = this.dataAttr.valuesName[i];
        series.tooltipHTML = "<div style='min-width:150px;max-width:500px;white-space:normal;word-break:break-all;font-weight:bold'>" +
            legName + ":{valueX}%</div>";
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
        /* series.columns.template.tooltipText = this.dataAttr.valuesName[i]+":{valueX}%";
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
        var im_href;
        switch (parseInt(i)) {
            case 0:
                im_href = window._params.svgs['rakuten'];
                break;
            case 1:
                im_href = window._params.svgs['yahoo'];
                break;
            case 2:
                im_href = window._params.svgs['amazon'];
                break;
        }
        series.dummyData = { flag: im_href };

    }
    if (count == 2) {
        for (let i in this.sortDatalist) {
            if (parseInt(i) % 2 == 0) {
                let range = categoryAxis.axisRanges.create();
                range.category = parseInt(i);
                range.endCategory = parseInt(i) + 1;
                let region = this.sortDatalist[i].region,
                    nameMerge = this.sortDatalist[i].name_merge,
                    makerType = getMakerType(this.sortDatalist[i].info.makercd);
                let unicodes = [
                    _params['unicodes']['heart'],
                    _params['unicodes']['swords'],
                ];
                // console.log(i, range.category, region, nameMerge);
                range.label.text = nameMerge;
                range.label.dummyData = {
                    isRangeLabel: true,
                    fullName: region,
                    name: nameMerge,
                    html: makerType >= 0 ? (unicodes[makerType] + '&nbsp;') : '',
                };
                range.label.dx = -144;//因为maker的图标占一个字符，所以dx需要加一个fontsize(12px)
                if (window.getExplorer() == 'Firefox' || window.getExplorer() == 'Safari') {
                    range.label.dy = -8;
                }
                range.label.horizontalCenter = "left"
                range.label.inside = true;
                range.label.fontSize = 12;
                range.tick.length = 400;
                range.tick.disabled = false;
                range.tick.strokeOpacity = 0.6;
                range.tick.stroke = am4core.color("#396478");
                range.tick.location = 0;
            }
        }
    }
    //下載監聽
    // Enable title on export
    /* chart.exporting.events.on("exportstarted", function(ev) {
        
    });
    // Disable title when export finishes
    chart.exporting.events.on("exportfinished", function(ev) {
        
    });
    // Add title to validated sprites
    chart.exporting.validateSprites.push(title);
    chart.exporting.validateSprites.push(title.parent); */
    //下载时分别隐藏每个series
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
    //chart.legend.scrollable = true;
    chart.legend.useDefaultMarker = true;
    chart.legend.position = "right";
    chart.legend.valign = "top";
    //chart.legend.reverseOrder = true;
    //chart.legend.markers.template.disabled = true;

    var marker = chart.legend.markers.template;
    marker.disposeChildren();
    marker.width = 20;
    marker.height = 20;

    /* Add custom image instead */
    var flag = marker.createChild(am4core.Image);
    flag.width = 20;
    flag.height = 20;
    flag.verticalCenter = "top";
    flag.horizontalCenter = "left";
    flag.adapter.add("href", function (href, target) {
        if (target.dataItem && target.dataItem.dataContext && target.dataItem.dataContext.dummyData) {
            return target.dataItem.dataContext.dummyData.flag;
        }
        else {
            return href;
        }
    });

    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;

}