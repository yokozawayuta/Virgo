/**
 * 初始化gap图的vue实例
 */
function drawGapCharts() {
    var chartName = 'gap';
    var datalist = [];
    var dataAttr = [];
    let name = "#charts-gap";
    let titletext = "比較期間単価差分（ジャンル別）";
    if (!document.querySelector(name)) {
        return false;
    }
    var gapCharts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            titletext: titletext,
            sortDatalist: [],
            dataLoaded: false,
            chartRendering: false,
            sortType: -1,
            sortOrder: 2,
        },
        mounted: function () {
            //生成tip
            let _container = $("<div></div>"), _content = $("<div style='min-width:6em;text-align:center'></div>");
            let _this = $('#gap-sort');
            _this.jTip(_content, {
                parent: $("#chartsdiv_gap"),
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
            checkResult: function () {
                let result = {
                    flag: 0,
                    msg: '',
                };
                if (!this.dataLoaded) {
                    result.flag = 1;
                    result.msg = _params['text']['msg']['loading'];
                } else {
                    if (window.formApp.computedForm.dates.length <= 1) {
                        result.flag = 2;
                        result.msg = _params['text']['msg']['nogap'];
                    }
                    if (this.datalist.length == 0 && this.dataLoaded) {
                        result.flag = 3;
                        result.msg = _params['text']['msg']['nodata'];
                    }
                }
                return result;
            },
            periodNum: function () {
                if (this.dataAttr.periodNum == undefined) {
                    return 1;
                } else {
                    return this.dataAttr.periodNum;
                }
            }
        },
        watch: {
            datalist: function () {
                if (this.sortType == -1) {
                    this.sortType = 2;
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
                    gapMounted.call(this);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
            },
            sortChart: function () {
                let _type = this.sortType;
                let _order = this.sortOrder;
                let flag = 1;
                switch (_type * _order) {
                    case 2:
                        this.sortDatalist.sort((a, b) => (a.price_0 - b.price_0));;
                        break;
                    case 3:
                        this.sortDatalist.sort((a, b) => (a.price_1 - b.price_1));
                        break;
                    case 5:
                        this.sortDatalist.sort((a, b) => (a.price_diff - b.price_diff));
                        break;
                    case 4:
                        this.sortDatalist.sort((a, b) => (b.price_0 - a.price_0));;
                        break;
                    case 6:
                        this.sortDatalist.sort((a, b) => (b.price_1 - a.price_1));
                        break;
                    case 10:
                        this.sortDatalist.sort((a, b) => (b.price_diff - a.price_diff));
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
    window.setCharts(chartName, gapCharts);
}


//gap图生成
function gapMounted() {
    //chart的銷毀
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    }
    if (this.sortDatalist.length == 0) {
        return false;
    }
    let titletext = this.titletext;
    if (this.dataAttr.page == 1) {
        titletext = "比較期間単価差分（メーカー別）"
    }
    let chart = am4core.create(this.$refs.chartdiv_gap, am4charts.XYChart);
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
    //     'name_text': "ジャンル",
    // }
    // if (this.dataAttr.page == 1) {
    //     export_item['name_text'] = "メーカー";
    // }
    // if (this.dataAttr.valuesName[0]) {
    //     export_item['price_0'] = this.dataAttr.valuesName[0] + '(円)';
    // }
    // if (this.dataAttr.valuesName[1]) {
    //     export_item['price_1'] = this.dataAttr.valuesName[1] + '(円)';
    //     export_item['price_diff'] = this.dataAttr.valuesName[2] + '(円)';
    // }
    // chart.exporting.dataFields = export_item;

    chart.colors.list = this.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    if (_params['isIE'] && this.dataAttr.cate_min) {
        categoryAxis.dataFields.category = this.dataAttr.cate_min;
    } else {
        categoryAxis.dataFields.category = this.dataAttr.category;
    }
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.numberFormatter.numberFormat = "#,###";
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    var label_font_size = Math.min(16, Math.max(8, 16 - chart.data.length * 0.3));
    categoryAxis.renderer.labels.template.fontSize = label_font_size;
    //旋轉橫軸m
    categoryAxis.renderer.labels.template.rotation = -45;
    categoryAxis.renderer.labels.template.horizontalCenter = "right";

    let length = this.datalist.length;
    let m_scale = Math.floor(length / 20);
    m_scale = m_scale / 10;
    m_scale = 1 - m_scale;

    categoryAxis.renderer.labels.template.scale = 1;
    //设置font family 用来在label中显示图标
    categoryAxis.renderer.labels.template.fontFamily = "'ic'," + _params.fontFamily;
    //b.className => 'AxisLabel'
    categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
        //给categoryAxis label 绑定监听,mouseover时显示category的全名
        let g = b.dom;

        if (g != null && g.tipListen != true) {
            g.addEventListener('mouseover', function (e) {
                AxisLabelOverHandler(e, g);
            });
        }
        let dataContext = b.dataItem.dataContext;
        let makercd = dataContext == undefined ? undefined : dataContext.info.makercd;
        let makerType = getMakerType(makercd);
        let unicode = '', fontColor = '', fontSize = '';
        let fullName = '', name = '';
        if (dataContext) {
            fullName = dataContext.name_text;
            name = dataContext.name_merge;
        }
        //maker分析時，添加maker图标
        if (window.charts.gap.dataAttr.page == 1) {
            switch (makerType) {
                case 0://my maker
                    unicode = _params['unicodes']['heart'];
                    break;
                case 1://competition
                    unicode = _params['unicodes']['swords'];
                    break;
            }
        } else if (window.charts.gap.dataAttr.page == 0) {
            let categoryUnicodes = ['rakuten-sm', 'yahoo-sm', 'amazon-sm'];
            let colors = ['#bf1200', '#a65b9f', '#ffa021'];
            let fontSizes = ['1rem', '1rem', '.8rem'];
            let market = dataContext == undefined ? -1 : parseInt(dataContext.info.market);
            let type = dataContext == undefined ? -1 : parseInt(dataContext.info.type);
            unicode = categoryUnicodes[market] ? _params['unicodes'][categoryUnicodes[market]] : _params['unicodes']['categroup-sm'];
            fontColor = colors[market] ? colors[market] : '#4687e0';
            fontSize = fontSizes[market] ? fontSizes[market] : '1rem';
        }

        requestAnimationFrame(function () {
            let tspan = g.querySelector('tspan');
            if (tspan == null) {
                return;
            }
            if (window.charts.gap.dataAttr.page == 1) {
                tspan.innerHTML = unicode + '&nbsp;' + name;
                setAttrs(tspan, {
                    dataText: dataContext == undefined ? '' : (unicode + '&nbsp;' + fullName)
                });
            } else if (window.charts.gap.dataAttr.page == 0) {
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
            }

            let children = g.children[0];
            //let matrix = Matrix.prototype.clone(children.transform.baseVal[0].matrix);
            let matrix = new Matrix(getComputedStyle(children).transform);
            let e_x = 0;
            let f_y = 0;
            let fontNum = 9;
            switch (window.getExplorer()) {
                case 'Chrome':
                    e_x = (fontNum - 1.5) * label_font_size - 0.9 * fontNum * label_font_size;
                    f_y = -10;
                    break;
                case 'Firefox':
                case 'Safari':
                    e_x = 0 - 0.917 * fontNum * label_font_size;
                    f_y = 0;
                    break;

            }
            setAttrs(children, {
                transform: matrix.multi(new Matrix(1, 0, 0, 1, e_x, f_y)).toString(),
            });
        });

        return name;

    });

    categoryAxis.title.text = window.infoApp.computedForm.page == 0 ? "ジャンル" : (window.infoApp.computedForm.page == 1 ? "メーカー" : "商品");
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "right";
    categoryAxis.renderer.grid.template.disabled = true;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    valueAxis.title.text = "単価差分(円)";
    valueAxis.title.fontWeight = "bold"
    valueAxis.cursorTooltipEnabled = false;

    for (let i in this.dataAttr.values) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.sequencedInterpolation = true;
        //let period=this.dataAttr.valuesName[i];
        series.dataFields.valueY = this.dataAttr.values[i];
        series.dataFields.categoryX = this.dataAttr.category;
        series.tooltipText = "{valueY.formatNumber('#,###.##')}(円)";
        //series.tooltip.exportable = false;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
        series.columns.template.strokeWidth = 0;
        series.legendName = this.dataAttr.valuesName[i];
        series.tooltip.pointerOrientation = "vertical";
        series.columns.template.column.adapter.add('cornerRadiusTopLeft', function (a, b, c) {
            return b.dataItem.valueY > 0 ? 4 : 0;
        });
        series.columns.template.column.adapter.add('cornerRadiusTopRight', function (a, b, c) {
            return b.dataItem.valueY > 0 ? 4 : 0;
        });
        series.columns.template.column.adapter.add('cornerRadiusBottomLeft', function (a, b, c) {
            return b.dataItem.valueY > 0 ? 0 : 4;
        });
        series.columns.template.column.adapter.add('cornerRadiusBottomRight', function (a, b, c) {
            return b.dataItem.valueY > 0 ? 0 : 4;
        });
        series.columns.template.width = am4core.percent(100);

        series.columns.template.column.fillOpacity = 0.8;
        series.columns.template.maxWidth = 50
        series.name = this.dataAttr.valuesName[i];
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
        let hoverState = series.columns.template.column.states.create("hover");
        hoverState.properties.fillOpacity = 1;
        if (i == 2) {
            var valueLabel = series.bullets.push(new am4charts.LabelBullet());
            valueLabel.label.dy = 12;
            //valueLabel.label.fontSize = 12-0.2*fontsizecount;
            valueLabel.label.hideOversized = false;
            valueLabel.label.truncate = false;
            valueLabel.label.adapter.add('text', function (a, b) {
                return b.dataItem.valueY < 0 ? b.dataItem.valueY : ("+" + b.dataItem.valueY);
            });
            valueLabel.label.adapter.add('fill', function (a, b) {
                return b.dataItem.valueY < 0 ? am4core.color('red') : am4core.color('green');
            })
            valueLabel.adapter.add('dy', function (a, labelBullet, type) {
                return labelBullet.dataItem.valueY > 0 ? -20 : 0;
            });
            valueLabel.label.hideOversized = false;
            valueLabel.label.truncate = false;
        }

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

    this.chart = chart;
}