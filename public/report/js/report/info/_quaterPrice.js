function drawQuaterPriceCharts() {
    var chartName = 'quaterPrice';
    var datalist = [];
    var dataAttr = [];
    var title = '単価　四半期（メーカ単位）';
    var id = "#charts-quaterPrice";
    if (!document.querySelector(id)) {
        return false;
    };
    var domBuffer; //sidebar隐藏时的dom缓冲
    var quaterPriceCharts = new Vue({
        el: id,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            sortDatalist: [],
            title: title,
            //正在查看第几个图表
            index: 0,
            dataLoaded: false,
            chartRendering: false,
            checkedRk: Array.from(Array(18), (v, k) => k + 1),
            hasMountSidebar: false,
            hasDetached: false,//防止重复detach覆盖dom缓冲
            sortType: -1,
            sortOrder: 2,
            //这个vue实例有多个图表
            chart: {},
        },
        mounted: function () {
            //生成tip
            let _container = $("<div></div>"), _content = $("<div style='min-width:6em;text-align:center'></div>");
            let _this = $('#quater-sort');
            _this.jTip(_content, {
                parent: $("#chartsdiv_quaterPrice"),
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
            let _that = this;
            let _name = chartName + '-rk-config';
            let _body = 'charts-' + chartName;
            if (this.formPage == 2) {
                _that.sideBar = $('#' + _name).sideBar({
                    body: $("#" + _body),
                    returnDom: false,
                    width: '420px',
                    contentOpacity: 0.95,
                    containerCss: {
                        position: 'absolute',
                    },
                    containerChildCss: {
                        'overflow-y': 'scroll',
                    },
                    headerCss: {
                        display: 'none',
                    },
                    onClose: function () {

                    },
                    buttonClass: "sider-button-" + chartName,
                });
                _that.hasMountSidebar = true;
                _that.sideBar.removeBar();
            }


        },
        watch: {
            datalist: function () {
                if (window.formApp.computedForm.page == 2 &&
                    this.synchronization) {
                    this.setCheckedRk();
                }
                if (this.sortType == -1) {
                    this.sortType = 2;
                }
                this.sortDatalist = JSON.parse(JSON.stringify(this.datalist));
                this.sortChart();
                this.render();
            },
            sortType: function () {
                //console.log(this.sortType);
            },
            formPage: function () {
                //写两次添加sidebar是因为，如果第一次进入不是商品分析，本vue对象已经mounted，切到商品以后就不会再重新生成一次sidebar
                let _this = this;
                let _name = chartName + '-rk-config';
                let _body = 'charts-' + chartName;
                if (this.formPage == 2) {
                    if (!this.hasMountSidebar) {
                        _this.sideBar = $('#' + _name).sideBar({
                            body: $("#" + _body),
                            returnDom: false,
                            width: '420px',
                            contentOpacity: 0.95,
                            containerCss: {
                                position: 'absolute',
                            },
                            containerChildCss: {
                                'overflow-y': 'scroll',
                            },
                            headerCss: {
                                display: 'none',
                            },
                            onClose: function () {

                            },
                            buttonClass: "sider-button-" + chartName,
                        });
                        _this.hasMountSidebar = true;
                    } else {
                        _this.sideBar.container.prepend(domBuffer);
                        _this.hasDetached = false;
                    }
                    _this.sideBar.removeBar();
                } else {
                    if (this.hasMountSidebar && !this.hasDetached) {
                        domBuffer = _this.sideBar.container.children().detach();
                        _this.hasDetached = true;
                    }
                }
            },
            synchronization: function () {
                this.setCheckedRk();
            },
            rkNeedRefresh: function () {
                if (window.formApp.computedForm.page == 2 &&
                    $('#toggle-chart-13:checked').length > 0 &&
                    this.rkNeedRefresh &&
                    this.synchronization) {
                    this.setCheckedRk();
                    this.chartRedraw();
                }
            }

        },
        computed: {
            formPage: function () {
                return window.formApp.computedForm.page;
            },
            needDisplay: function () {
                let page = window.formApp.computedForm.page;
                // let pageType = page == 0 || page == 1;
                let pageType = true;
                let twoDateInterval = window.formApp.computedForm.dates.length == 2;
                let flag = pageType || twoDateInterval;
                if (!pageType) {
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
            checkMaker: function () {
                let result = {
                    flag: true,
                    msg: '',
                };
                if (window.infoApp.computedForm.dates.length <= 1) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nogap'];
                }
                return result;
            },
            checkResult: function () {
                let result = {
                    flag: true,
                    msg: '',
                };
                if (!this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['loading'];
                } else if (window.formApp.computedForm.makers.length == 0 && this.formPage == 1) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nomaker'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
            periodNum: function () {
                if (this.dataAttr.dates == undefined) {
                    return 1;
                } else {
                    return this.dataAttr.dates.length;
                }
            },
            synchronization: function () {
                return window.formApp.synchronization;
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
                    if (this.checkResult.flag) {
                        seasonChartMonted.call(this, 'chartdiv_quaterPrice', 'quaterPrice', '単価　比較期間四分割');
                        if (this.checkMaker.flag) {
                            seasonChartMonted.call(this, 'chartdiv_quaterPriceDiff', 'quaterPriceDiff', '単価差分 比較期間四分割');
                        }
                    }
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
            },
            scrollLeft: function () {
                let _container = this.$el.querySelector('.multi-chart-container');
                _container.scrollLeft = 0;
            },
            scrollRight: function () {
                let _container = this.$el.querySelector('.multi-chart-container');
                _container.scrollLeft = _container.scrollWidth;
            },
            sortChart: function () {
                let _type = this.sortType;
                let _order = this.sortOrder;
                let flag = 1;
                switch (_type * _order) {
                    case 2:
                        this.sortDatalist.sort((a, b) => (a.priceAvg - b.priceAvg));;
                        break;
                    case 4:
                        this.sortDatalist.sort((a, b) => (b.priceAvg - a.priceAvg));
                        break;
                    case 3:
                        this.sortDatalist.sort((a, b) => (a.diffAvg - b.diffAvg));;
                        break;
                    case 6:
                        this.sortDatalist.sort((a, b) => (b.diffAvg - a.diffAvg));
                        break;
                    case 5:
                        this.sortDatalist.sort((a, b) => (a.priceAvg1 - b.priceAvg1));;
                        break;
                    case 10:
                        this.sortDatalist.sort((a, b) => (b.priceAvg1 - a.priceAvg1));;
                        break;
                    default:
                        jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;ソート方法を選択してください。', { theme: 'danger', position: 'top', duration: 5000 });
                        flag = 0;
                        break;
                }
                if (flag > 0) {
                    this.chartRedraw();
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
            IMGDownload: function (type, $target, num) {
                if (this.chart[num] != undefined && !this.chart[num]._disposed) {
                    if (!this.isHandlingDownload) {
                        this.isHandlingDownload = true;
                        let _span = $target.parentNode.nextElementSibling;
                        //$($target).html('processing...<i class="fa fa-spinner fa-pulse"></i>');
                        $(_span).toggleClass('visible-switch');
                        //由于框架的export没有回调，使用setTimeout+锁的方式来防止连续重复点击造成多下载并发引起卡顿或者崩溃
                        //在一个下载完成之前不会触发另一个下载事件
                        let that = this;
                        setTimeout(function () {
                            that.chart[num].exporting.export(type);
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
            showSidebar: function () {
                if (this.formPage == 2) {
                    this.sideBar.showSideBar();
                }
            },
            checkAllRk: function (type, $event) {
                let _this = this;
                $event.stopPropagation();
                switch (type) {
                    case 0:
                        jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;データ量が多いので、少々お待ちください。', { theme: 'success', position: 'top', duration: 6000 });
                        window.formApp.allRk.map(function (v) {
                            if (_this.checkedRk.indexOf(v) < 0) {
                                _this.checkedRk.push(v);
                            };
                        });
                        break;
                    case 1:
                        _this.checkedRk = [];
                        break;
                }
            },
            setCheckedRk: function () {
                if (window.formApp.synchronization) {
                    this.checkedRk = window.formApp.checkedRk;
                }
            },
        },
    });
    //添加到window对象中
    window.setCharts(chartName, quaterPriceCharts);
};




/**
 * 対前年月比　四半期（メーカ単位）
 * 単価　四半期（メーカ単位）
 */
function seasonChartMonted(ref, chartName, titletext) {
    var titletext = arguments.length > 2 ? arguments[2] : '';
    //chart的銷毀
    if (this.chart != undefined) {
        if (this.chart instanceof am4charts.Chart) {
            this.chart.dispose();
        } else if (this.chart[chartName] != undefined && !this.chart[chartName]._disposed) {
            this.chart[chartName].dispose();
        }
    }
    if (this.sortDatalist.length == 0) {
        return false;
    }
    let typearr = this.dataAttr.page == 0 ? "（ジャンル別）" : (this.dataAttr.page == 1 ? "（メーカー別）" : "（商品別）");
    titletext = titletext + typearr;
    var htmlContainer = this.$refs[ref];
    var chart = am4core.create(htmlContainer, am4charts.XYChart);
    let tempDatalist = JSON.parse(JSON.stringify(this.sortDatalist));
    let tempDataAttr = JSON.parse(JSON.stringify(this.dataAttr));
    if (this.dataAttr.page == 2) {
        tempDatalist = [];
        tempDataAttr['valuesName'] = [];
        for (let j = 0; j < this.sortDatalist.length; j++) {
            if ($.inArray(this.sortDatalist[j].index, this.checkedRk) >= 0 || this.sortDatalist[j].index === 0) {
                tempDatalist.push(this.sortDatalist[j]);
                tempDataAttr['valuesName'].push(this.dataAttr['valuesName'][j].index);
            }
        }
    }

    chart.data = tempDatalist;
    chart.dataAttr = tempDataAttr;
    let isPriceDiff = false; // 判断是否是 quaterPriceDiff
    let values = chart.dataAttr.values;
    switch (chartName) {
        case "quaterPriceDiff":
            values = chart.dataAttr.valuesDiff;
            if (chart.dataAttr.dates.length == 1) {
                $(this.$refs[ref]).hide();
            } else {
                $(this.$refs[ref]).show();
            }
            isPriceDiff = true;
            break;
    };

    //设置htmlContainer的高度
    htmlContainer.style.height = 400 + Math.floor(values.length / 6) * 20;

    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;

    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    //设置标题
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    // Create axes
    var categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = chart.dataAttr.category;
    categoryAxis.numberFormatter.numberFormat = "#,###";
    categoryAxis.renderer.labels.template.rotation = -45;
    var label_font_size = Math.min(16, Math.max(8, 16 - chart.data.length * 0.3));
    categoryAxis.renderer.labels.template.fontSize = label_font_size;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.renderer.grid.template.disabled = true;
    categoryAxis.tooltip.disabled = true;
    //设置maker图标 或 類目所屬的平台
    if (chart.dataAttr.page >= 0) {
        categoryAxis.renderer.labels.template.fontFamily = "'ic'," + _params.fontFamily;
        categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
            a = '';
            return;
        });
        categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
            let g = b.dom;

            if (g != null && g.tipListen != true) {
                g.addEventListener('mouseover', function (e) {
                    AxisLabelOverHandler(e, g);
                });
            }

            let dataContext = b.dataItem.dataContext;
            let unicode = '', fontColor = '', fontSize = '';
            let fullName = '', name = a;
            if (dataContext != undefined) {
                name = dataContext.name_merge;
                fullName = dataContext.name;
            };

            if (chart.dataAttr.page == 1) {
                let makercd = dataContext == undefined ? undefined : dataContext.info.makercd;
                let makerType = getMakerType(makercd);
                switch (makerType) {
                    case 0://my maker
                        unicode = _params['unicodes']['heart'];
                        break;
                    case 1://competition
                        unicode = _params['unicodes']['swords'];
                        break;
                }
            } else if (chart.dataAttr.page == 0) {
                let categoryUnicodes = ['rakuten-sm', 'yahoo-sm', 'amazon-sm',];
                let colors = ['#bf1200', '#a65b9f', '#ffa021'];
                let fontSizes = ['1rem', '1rem', '.8rem'];
                let market = dataContext == undefined ? -1 : parseInt(dataContext.info.market);
                let type = dataContext == undefined ? -1 : parseInt(dataContext.info.type);
                if (dataContext != undefined && dataContext.info.cid != 0) {
                    //console.log(dataContext);
                    unicode = categoryUnicodes[market] ? _params['unicodes'][categoryUnicodes[market]] : _params['unicodes']['categroup-sm'];
                    fontColor = colors[market] ? colors[market] : '#4687e0';
                    fontSize = fontSizes[market] ? fontSizes[market] : '1rem';
                } else {
                    unicode = '';
                }

            }

            requestAnimationFrame(function () {
                let tspan = g.querySelector('tspan');
                if (tspan == null) {
                    return;
                }
                if (chart.dataAttr.page == 1) {
                    tspan.innerHTML = unicode + '&nbsp;' + name;
                    setAttrs(tspan, {
                        dataText: dataContext == undefined ? '' : (unicode + '&nbsp;' + fullName)
                    });
                } else if (chart.dataAttr.page == 0) {
                    //添加类目图标
                    if (unicode != '') {
                        let iconTspan = createSvgEl('tspan');
                        iconTspan.innerHTML = unicode + '&nbsp;';
                        setAttrs(iconTspan, {
                            fill: fontColor,
                            fontSize: fontSize * label_font_size / 16,
                            dataText: dataContext == undefined ? '' : (unicode + '&nbsp;' + fullName)
                        });
                        tspan.parentNode.insertBefore(iconTspan, tspan);
                    }
                } else if (chart.dataAttr.page == 2) {
                    tspan.innerHTML = name;
                    setAttrs(tspan, {
                        dataText: dataContext == undefined ? '' : (name.substring(0, name.indexOf(".")) + "&nbsp;&nbsp;" + fullName)
                    });
                }

                let children = g.children[0];
                //let matrix = Matrix.prototype.clone(children.transform.baseVal[0].matrix);
                let matrix = new Matrix(getComputedStyle(children).transform);
                let e_x = 0;
                let f_y = 0;
                let fontNum = 9;
                if (window.formApp.page == 2) {
                    fontNum = 8;
                }
                switch (window.getExplorer()) {
                    case 'Chrome':
                        e_x = (fontNum - 1.5) * label_font_size - 0.9 * fontNum * label_font_size;
                        f_y = -10;
                        break;
                    case 'Firefox':
                    case 'Safari':
                        e_x = 0 - 0.917 * fontNum * label_font_size * 0.5;
                        f_y = 0;
                        break;

                }
                setAttrs(children, {
                    transform: matrix.multi(new Matrix(1, 0, 0, 1, e_x, f_y)).toString(),
                });
            });
            return name;
        });

    }
    categoryAxis.title.text = window.infoApp.computedForm.page == 0 ? "ジャンル" : (window.infoApp.computedForm.page == 1 ? "メーカー" : "商品");
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "right";
    if (chartName == 'quaterPriceDiff') {
        categoryAxis.title.dx = -28;
    }

    var valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.opposite = false;
    valueAxis.renderer.labels.template.fontSize = 10;
    valueAxis.title.text = "単価(円)";
    valueAxis.title.fontWeight = "bold";

    let colorLength = chart.dataAttr.colors.length;
    //计算每个季度的时间区间
    for (let i = 0; i < values.length; i++) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.sequencedInterpolation = true;
        series.dataFields.valueY = values[i];
        series.dataFields.categoryX = chart.dataAttr.category;
        //设置legendName
        let index = 0, datesCount = chart.dataAttr.dates.length;
        let quaterInfo, quater = i;
        if (datesCount == 1) {
            //从第一个区间取
            index = 0;
        } else if (i >= window.charts.quaterPrice.dataAttr.quaterArray[0].length || isPriceDiff) {
            //从第二个区间中取
            index = 1;
            if (!isPriceDiff) {
                quater = i - window.charts.quaterPrice.dataAttr.quaterArray[0].length;
            };
        };


        quaterInfo = chart.dataAttr['quaterArray'][index][quater];
        var start = '', end = '';
        if (quaterInfo != undefined) {
            start = quaterInfo.slice(0)[0].slice(2, 7);
            end = quaterInfo.slice(-1)[0].slice(2, 7);
            series.legendName = "Q" + (quater + 1) + ":" + start + '~' + end;
        } else {
            series.hiddenInLegend = true;
        }

        series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>\
            {name}\
        </div>\
        <div>\
            単価: {valueY.formatNumber('#,###.')}(円)\
        </div>"+
            "<div>\
            期間: Q" + (quater + 1) + "(" + start + "~" + end + ")" +
            "</div>";
        series.adapter.add('tooltipHTML', function (a, b, c) {
            if (b.isHover) {
                return a;
            } else {
                return null;
            }
        });
        series.columns.template.height = am4core.percent(100);
        series.columns.template.fill = am4core.color(chart.dataAttr.colors[quater % colorLength]);
        series.columns.template.maxWidth = 50;
        series.strokeOpacity = 0;
        series.strokeWidth = 0;
        series.sequencedInterpolation = true;

        //隐藏tooltip
        series.tooltip.dom.setAttribute('visibility', 'hidden');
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
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
    };

    //创建range
    for (var i = 0; i < chart.dataAttr.valuesName.length; i++) {
        // if (!chart.dataAttr.valuesName[i]) {
        //     continue;
        // }
        let range = categoryAxis.axisRanges.create();
        range.category = i;
        range.endCategory = range.category;
        range.tick.length = 50;
        range.tick.disabled = false;
        range.tick.strokeOpacity = 0.6;
        range.tick.stroke = am4core.color("#ccc");
        range.tick.location = 0;
    }
    //下载时分别隐藏每个series
    chart.exporting.events.on("exportstarted", function (ev) {
        valueAxis.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        valueAxis.tooltip.disabled = false;
    });


    chart.cursor = new am4charts.XYCursor();
    //chart.cursor.behavior = "panY";
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart[chartName] = chart;
}