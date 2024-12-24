/**
 * 初始化pareto图的vue实例
 */
function initParetoCharts(name, titletext, chartName, YName) {
    var datalist = [];
    var dataAttr = [];
    if (arguments.length == 0) {
        var name = "#charts-pareto";
    };
    if (arguments.length <= 1) {
        var titletext = '・累積シェア';
    }
    if (arguments.length <= 2) {
        var chartName = "pareto";
    }
    if (arguments.length <= 3) {
        var YName = "累積シェア";
    }
    if (!document.querySelector(name)) {
        return false;
    }
    var datas = {
        datalist: datalist,
        dataAttr: dataAttr,
        titletext: titletext,
        chartRendering: false,
        dataLoaded: false,
        YName: YName,
        noRefreshReady: false,
        isHandlingDownload: false,
    };
    var paretoCharts = new Vue({
        el: name,
        data: datas,
        watch: {
            datalist: function () {
                //类目增长率
                this.render();
            },
            rkNeedRefresh: function () {
                if ($('#toggle-chart-1:checked').length > 0 || $('#toggle-chart-3:checked').length > 0) {
                    if (this.rkNeedRefresh) {
                        this.chartRedraw();
                    }
                }
            }
        },
        computed: {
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
                        result.msg = _params['text']['msg']['nogrowth'];
                    }
                    if (this.datalist.length == 0 && this.dataLoaded) {
                        result.flag = 3;
                        result.msg = _params['text']['msg']['nodata'];
                    }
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
                        //this.chartRendering = true;
                        this.chart.dispose();
                    }
                    paretoMounted.call(this, chartName);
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
                }, 1000);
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
                        //这里是声明属性，不能在会被重复调用的下载方法中进行声明绑定
                        /*                         this.chart.exporting.events.on("exportstarted", async function (ev) {
                                                    console.log(1,new Date());
                                                    await sleep(3000);
                                                    console.log(2,new Date());
                                                }); */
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
        beforeDestroy: function () {
            if (this.chart) {
                // console.log('beforeDestory-pareto')
                this.chart.dispose();
            }
        },
    });
    //添加到charts
    window.setCharts(chartName, paretoCharts);
}

//伸长率图生成
function drawPareto2Charts() {
    let name = "#charts-pareto2";
    let titletext = "・成長率";
    let chartName = 'pareto2';
    let YName = "成長率";
    initParetoCharts(name, titletext, chartName, YName);
}

/**
 * pareto 图 生成
 */
function paretoMounted(chartName) {
    var chartName = arguments.length > 0 ? arguments[0] : '';
    //chart的銷毀
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    }
    if (this.datalist.length == 0) {
        return false;
    }
    let YName = this.YName;
    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let titletext = arrcpu + this.titletext;

    let chart = am4core.create(this.$refs.chartdiv_pareto, am4charts.XYChart);

    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    //下载
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;

    // let export_item = {
    //     'rk': 'ランク',
    // };
    // if (this.dataAttr.page == 0) {
    //     export_item['name'] = "ジャンル";
    // } else if (this.dataAttr.page == 1) {
    //     export_item['name'] = "メーカー";
    // } else {
    //     export_item['name'] = "商品";
    // }
    // if (this.dataAttr.valuesName[0]) {
    //     export_item['sales_0'] = this.dataAttr.valuesName[0] + "売上";
    //     export_item['num_0'] = this.dataAttr.valuesName[0] + "販売数";
    // }
    // if (this.dataAttr.valuesName[1]) {
    //     export_item['sales_1'] = this.dataAttr.valuesName[1] + "売上";
    //     export_item['num_1'] = this.dataAttr.valuesName[1] + "販売数";
    //     if (this.YName == "成長率") {
    //         export_item['growth_0'] = "成長率";
    //     }
    // }
    // if (this.YName == "累積シェア") {
    //     export_item['total_share'] = "累積シェア";
    // }
    //{name:"名",'rk':'ランク','sales_0':this.dataAttr.valuesName[0]+'売上','sales_1':this.dataAttr.valuesName[1]+'売上',growth_0:'成長率'}
    // chart.exporting.dataFields = export_item;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    chart.dataAttr = this.dataAttr;

    if (window.formApp.computedForm.page == 2) {
        let tempDatalist = JSON.parse(JSON.stringify(this.datalist));
        let tempTotalshare = 0;
        for (let i = 0; i < tempDatalist.length; i++) {
            if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                tempTotalshare += tempDatalist[i].ori_share;
                tempDatalist[i].total_share = (Math.round(tempTotalshare * 10000) / 100).toFixed(2) + '%';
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

    if (window.formApp.computedForm.page == 1) {
        for (let i in chart.data) {
            //竞争&偏好maker高亮显示
            switch (getMakerType(chart.data[i].info.makercd)) {
                case 0:
                    chart.data[i].config0 = {
                        "isActive": true,
                        "fill": am4core.color("#0dff2b"),
                        "stroke": this.dataAttr.colors[0],
                        "strokeWidth": 2,
                    };
                    chart.data[i].config1 = {
                        "isActive": true,
                        "fill": am4core.color("#0dff2b"),
                        "stroke": this.dataAttr.colors[1],
                        "strokeWidth": 2,
                    };
                    break;
                case 1:
                    chart.data[i].config0 = {
                        "isActive": true,
                        "fill": am4core.color("#ff4209"),
                        "stroke": this.dataAttr.colors[0],
                        "strokeWidth": 2,
                    };
                    chart.data[i].config1 = {
                        "isActive": true,
                        "fill": am4core.color("#ff4209"),
                        "stroke": this.dataAttr.colors[1],
                        "strokeWidth": 2,
                    };
                    break;
            }
        }
    }
    //chart.colors.step = 5;
    chart.colors.list = this.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    /* if(this.dataAttr.page == 2){
        categoryAxis.dataFields.category = this.dataAttr.rk;
    }else{
        categoryAxis.dataFields.category = this.dataAttr.cate_min;
    } */
    categoryAxis.dataFields.category = this.dataAttr.rk;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    //旋轉橫軸m
    var label_font_size = Math.min(16, Math.max(8, 16 - chart.data.length * 0.3));
    categoryAxis.renderer.labels.template.fontSize = label_font_size;
    categoryAxis.renderer.labels.template.rotation = -45;
    categoryAxis.renderer.labels.template.horizontalCenter = "right";
    //因为label直接用name或者name_merge,中的[...]内容会被框架转义额外生成<tspan>
    //解决方法1是用rk当x坐标（当前使用）,然后手动替换label的innerHTML并手动算偏移与height;
    //下面部分是测试自动调整字体大小的代码，暂时没有使用
    categoryAxis.events.on("startchanged", categoryAxisZoomed);
    categoryAxis.events.on("endchanged", categoryAxisZoomed);
    function categoryAxisZoomed(ev) {
        let axis = ev.target;
        let start = axis.getPositionLabel(axis.start);
        let end = axis.getPositionLabel(axis.end);
        let zoomRatio = (end - start) / (chart.data.length)
        fontsize_merge = 16 - 8 * zoomRatio;
        /* charts.pareto.chart.xAxes.getIndex(0).children.getIndex(1).children.each(function(a,b){
            let g=a.dom; 
            text=g.querySelector('text');
            setAttrs(text,{transform:"matrix(1,0,0,1,-66,2)"});
          }); */
    }

    categoryAxis.height = 5.75 * label_font_size + 20;

    let length = this.datalist.length;
    let m_scale = Math.floor(length / 20);
    m_scale = m_scale / 10;
    m_scale = 1 - m_scale;

    categoryAxis.renderer.labels.template.scale = 1;
    //设置font family 用来在label中显示图标
    categoryAxis.renderer.labels.template.fontFamily = "'ic'," + _params.fontFamily;
    //b.className => 'AxisLabel'
    //let gArray = [];
    categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
        //给categoryAxis label 绑定监听,mouseover时显示category的全名
        let g = b.dom;
        //gArray.push(g);
        if (g != null && g.tipListen != true) {
            g.addEventListener('mouseover', function (e) {
                AxisLabelOverHandler(e, g);
            });
        }
        let dataContext = b.dataItem.dataContext;
        let fullName = '', name = a;
        if (dataContext != undefined) {
            name = dataContext.name_merge;
            fullName = dataContext.name;
        };
        let unicode = '', fontColor = '', fontSize = '';
        //maker分析時，添加maker图标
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
            if (chart.dataAttr.page != 0) {
                tspan.innerHTML = unicode + '&nbsp;' + name;
                setAttrs(tspan, {
                    //fontSize: "0.4rem",
                    dataText: dataContext == undefined ? '' : (unicode + '&nbsp;' + dataContext.name_text)
                });
            } else {
                //添加类目图标
                if (unicode != '') {
                    tspan.innerHTML = name;
                    let iconTspan = createSvgEl('tspan');
                    iconTspan.innerHTML = unicode + '&nbsp;';
                    setAttrs(iconTspan, {
                        fill: fontColor,
                        fontSize: fontSize * label_font_size / 16,
                        dataText: dataContext == undefined ? '' : (unicode + '&nbsp;' + dataContext.name_text)
                    });
                    tspan.parentNode.insertBefore(iconTspan, tspan);
                }
            }
            let children = g.children[0];
            //let matrix = Matrix.prototype.clone(children.transform.baseVal[0].matrix);
            let matrix = new Matrix(getComputedStyle(children).transform);
            //实际上的偏移是x左偏一个label的宽度，label的宽度= fontsize * 字符数 * 浏览器倍率，浏览器倍率随浏览器不同 2020/11/30
            //带图标的分析max近似为9字符， 不带图标的max为8字符
            let e_x = 0;
            let f_y = 0;
            let fontNum = 8;
            if (chart.dataAttr.page != 2) {
                fontNum = 9;
            }
            switch (window.getExplorer()) {
                case 'Chrome':
                    e_x = (Math.round((label_font_size - 5) / 5) * 2 + 5) * 1 + 10 - 0.89 * fontNum * label_font_size;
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
        return a;
    });

    categoryAxis.title.text = chart.dataAttr.page == 0 ? "ジャンル" : (chart.dataAttr.page == 1 ? "メーカー" : "商品");
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "right";
    categoryAxis.renderer.grid.template.disabled = true;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    valueAxis.min = 0;
    valueAxis.title.text = !parseInt(salesOrNum) ? "売上(千円)" : "販売数(個)";
    valueAxis.title.fontWeight = "bold";
    valueAxis.cursorTooltipEnabled = false;
    //var colors=['#0d54ac', '#ECC81D', '#E74C3C', '#1ca78b', '#a73dba', '#808080'];

    for (let i in this.dataAttr.values) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        //series.sequencedInterpolation = true;
        let period = this.dataAttr.valuesName[i];
        //let r_name=this.datalist.name;
        series.dataFields.r_name = this.dataAttr.name;
        series.dataFields.r_rk = this.dataAttr.rk;
        if (salesOrNum == 0) {
            series.dataFields.valueY = this.dataAttr.values[i];
        } else {
            series.dataFields.valueY = this.dataAttr.numvalues[i];
        }
        /* if(this.dataAttr.page==2){
            series.dataFields.categoryX = this.dataAttr.rk;
        }else{
            series.dataFields.categoryX = this.dataAttr.cate_min;
        } */
        series.dataFields.categoryX = this.dataAttr.rk;
        series.tooltipHTML = "<div style='width:300px;white-space:normal;word-break:break-all;font-weight:bold'>\
           {info.marketShort}{r_name}:\
        </div>";
        //series.tooltip.exportable = false;
        if (salesOrNum == 0) {
            series.tooltipHTML += "<div>売上: {valueY.formatNumber('#,###.')}(千円)</div>";
        } else {
            series.tooltipHTML += "<div>販売数: {valueY.formatNumber('#,###.')}(個)</div>";
        }
        series.tooltipHTML += "<div>期間:" + period + "</div><div>ランク:" + "{r_rk}</div>";
        if (parseInt(window.formApp.computedForm.page) == 1) {
            //提示点击maker跳转到商品分析
            series.tooltipHTML += "<div class='text-sm'><i class='ic ic-info-circle'></i>&nbsp;棒をクリックして、このメーカーの商品を分析できる</div>"
        }
        series.columns.template.strokeWidth = 0;
        series.columns.template.maxWidth = 50;
        series.legendName = this.dataAttr.valuesName[i];
        //testborder
        //var focusborder = series.columns.template.filters.push(new am4core.FocusFilter());
        //focusborder.strokeWidth=50;
        //focusborder.stroke=am4core.color[i];
        //配置legend的字体颜色
        //series.legendSettings.labelText = "[bold {color}]{legendName}[/]";
        series.tooltip.pointerOrientation = "vertical";
        series.columns.template.column.cornerRadiusTopLeft = 4;
        series.columns.template.column.cornerRadiusTopRight = 4;
        series.columns.template.column.fillOpacity = 0.8;
        //series.columns.template.column.fill = colors[(i)%colors.length];

        series.name = this.dataAttr.valuesName[i];
        // on hover, make corner radiuses bigger
        let hoverState = series.columns.template.column.states.create("hover");
        //hoverState.properties.cornerRadiusTopLeft = 0;
        //hoverState.properties.cornerRadiusTopRight = 0;
        hoverState.properties.fillOpacity = 1;
        // series.columns.template.adapter.add("fill", function(fill, target) {
        //     return chart.colors.getIndex(target.dataItem.index);
        // })
        //柱状图添加监听
        series.columns.template.events.on("hit", paretoHitHandler, this);
        series.columns.template.configField = "config" + i;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
    }
    let compare_arr = [];

    for (var i in this.dataAttr.pareto) {
        let key_name = this.dataAttr.pareto[i];
        var mapFunc = function (v) {
            if (v[key_name] != null)
                compare_arr.push(toPoint(v[key_name]));

        }
        this.datalist.map(mapFunc);
    };
    let min_ratio = (compare_arr.length > 1) ? 100 * Math.min.apply(null, compare_arr) : null;
    let max_ratio = (compare_arr.length > 1) ? 100 * Math.max.apply(null, compare_arr) : 100;
    let gap = Math.max(5, (max_ratio - min_ratio) / 10);
    if (min_ratio != null) {
        min_ratio = (this.dataAttr.min_ratio != undefined) ? this.dataAttr.min_ratio : min_ratio - gap;
    }
    max_ratio = max_ratio + gap;

    //绘制折线
    let paretoValueAxis;
    let tmp = 1;
    for (let i in this.dataAttr.pareto) {
        if (this.dataAttr.pareto.indexOf('total_share') != 0) {
            YMark = YName + tmp;
        } else {
            YMark = YName;
        }
        tmp++;
        if (paretoValueAxis == undefined) {
            paretoValueAxis = chart.yAxes.push(new am4charts.ValueAxis());
            paretoValueAxis.renderer.opposite = true;
            paretoValueAxis.min = min_ratio;
            paretoValueAxis.max = max_ratio;
            paretoValueAxis.strictMinMax = true;
            paretoValueAxis.renderer.grid.template.disabled = true;
            paretoValueAxis.numberFormatter = new am4core.NumberFormatter();
            paretoValueAxis.numberFormatter.numberFormat = "#'%'";
            paretoValueAxis.cursorTooltipEnabled = false;
            paretoValueAxis.title.text = chartName == 'pareto' ? "累積シェア(%)" : "成長率(%)";
            paretoValueAxis.title.fontWeight = "bold";
            //添加类目增长率
            if (chartName == 'pareto2' && !isNull(this.dataAttr.categoryGrowth) && (this.dataAttr.categoryGrowth != undefined)) {
                var categorySeries = chart.series.push(new am4charts.LineSeries);
                categorySeries.dataFields.valueY = 'categoryGrowth';
                categorySeries.dataFields.categoryX = 'rk';
                categorySeries.legendName = 'ジャンル累計:' + this.dataAttr.categoryGrowth;
                categorySeries.yAxis = paretoValueAxis;
                categorySeries.stroke = am4core.color("#5fbbce");
                categorySeries.strokeWidth = 1.5;
                // let bullet = categorySeries.bullets.push(new am4core.Circle());
                // bullet.fill = am4core.color("#5fbbce");
                // bullet.radius = 3;
                // bullet.strokeWidth = 0;
            }

        }
        let paretoSeries = chart.series.push(new am4charts.LineSeries());
        paretoSeries.dataFields.valueY = this.dataAttr.pareto[i];
        /* if(this.dataAttr.page==2){
            paretoSeries.dataFields.categoryX = this.dataAttr.rk;
        }else{
            paretoSeries.dataFields.categoryX = this.dataAttr.cate_min;
        } */
        paretoSeries.dataFields.categoryX = this.dataAttr.rk;

        paretoSeries.name = YMark;
        paretoSeries.legendName = YName;
        //paretoSeries.legendSettings.labelText = "[bold {color}]{legendName}[/]";
        paretoSeries.yAxis = paretoValueAxis;
        paretoSeries.fill = this.dataAttr.colors[parseInt(this.dataAttr.values.length) + parseInt(i)];
        paretoSeries.tooltipText = YName + ": {valueY.formatNumber('#.00')}%[/]";
        let bullet = paretoSeries.bullets.push(new am4core.Circle());
        bullet.radius = 3;
        bullet.strokeWidth = 0;
        paretoSeries.strokeWidth = 1;
        paretoSeries.minBulletDistance = 8;
        // paretoSeries.stroke = new am4core.InterfaceColorSet().getFor("alternativeBackground");
        paretoSeries.stroke = am4core.color("#777");
        // paretoSeries.strokeOpacity = 0.5;
        //添加监听
        paretoSeries.bullets.template.events.on("hit", paretoHitHandler, this);
        //下载时分别隐藏每个series
        //paretoSeries.tooltip.exportable = false;
        chart.exporting.events.on("exportstarted", function (ev) {
            paretoSeries.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            paretoSeries.tooltip.disabled = false;
        });
        //80%矩形区域绘制
        /* if(this.dataAttr.y != undefined && this.dataAttr.page != 2){
            let paretoSeries2 = chart.series.push(new am4charts.LineSeries());
            paretoSeries2.dataFields.valueY = this.dataAttr.y; */
        /* if(this.dataAttr.page == 2){
            paretoSeries2.dataFields.categoryX = this.dataAttr.rk;
        }else{
            paretoSeries2.dataFields.categoryX = this.dataAttr.x;
        } */
        /* paretoSeries2.dataFields.categoryX = this.dataAttr.rk;

        paretoSeries2.yAxis = paretoValueAxis;
        paretoSeries2.legendName = "TOP80%"; */
        //paretoSeries2.legendSettings.labelText = "[bold {color}]{legendName}[/]";
        //let bullet2 = paretoSeries2.bullets.push(new am4core.Circle());
        //paretoSeries2.tooltipText="{valueY.formatNumber('#.00')}%";
        //categoryAxis.startLocation = 0;
        /* let range = categoryAxis.createSeriesRange(paretoSeries2); */
        //let range=categoryAxis.axisRanges.create()
        /* let partrk = this.dataAttr.partrk;
        let startrk = this.dataAttr.startrk;
        range.category = startrk;
        range.endCategory = partrk;
        range.contents.stroke = am4core.color("#808080");
        range.contents.strokeOpacity =  0;
        range.contents.fill = am4core.color("#808080");
        range.contents.fillOpacity = 0.2;
    } */
    }
    /* chart.events.on("ready", function () {
        for(var i =0; i < gArray.length; i++){
            var g = gArray[i];
            //....
        }
    }); */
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
    this.chart = chart;
}