/**
 * 初始化scatter图的vue实例
 */
function drawScatterCharts() {
    var chartName = 'scatter';
    var datalist = [];
    var dataAttr = [];
    let name = "#charts-scatter";
    let titletext = "・単価";
    if (!document.querySelector(name)) {
        return false;
    }

    var scatterCharts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            titletext: titletext,
            dataLoaded: false,
            chartRendering: false,
            type: 0
        },
        watch: {
            datalist: function () {
                this.render();
            },
            type: function () {
                clearTimeout(this.switchFunc);
                this.dataLoaded = false;
                this.hasRendered = false;
                this.switchFunc = setTimeout(function (v) {
                    v.render(true);
                    v.dataLoaded = true;
                }, 300, this);
            },
            rkNeedRefresh: function () {
                if ($('#toggle-chart-4:checked').length > 0) {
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
            titleName: function () {
                return window.infoApp.computedForm.page == 0 ? "ジャンル" : (window.infoApp.computedForm.page == 1 ? "メーカー" : "商品");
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
                    if (this.type == 0) {
                        oriscatterMounted.call(this);
                    } else {
                        scatterMounted.call(this);
                    }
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
                }, 1200);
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
    window.setCharts(chartName, scatterCharts);
}


function oriscatterMounted() {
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

    var chart = am4core.create(this.$refs.chartdiv_scatter, am4charts.XYChart);
    if (window.formApp.computedForm.page == 2) {
        let tempDatalist = [];
        for (let i = 0; i < this.datalist[1].length; i++) {
            if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                tempDatalist.push(this.datalist[1][i]);
            }
        }
        chart.data = tempDatalist;
        chart.dataAttr = this.dataAttr[1];
    } else {
        chart.data = this.datalist[1];
        chart.dataAttr = this.dataAttr[1];
    }
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    // let export_item = {};
    // if (chart.dataAttr.page == 0) {
    //     export_item['name'] = "カテゴリー";
    // } else if (chart.dataAttr.page == 1) {
    //     export_item['name'] = "メーカー";
    // } else {
    //     export_item['name'] = "商品";
    // }
    // export_item['rk'] = "ランク";
    // export_item['share'] = "シェア";
    // if (chart.dataAttr.valuesName[0]) {
    //     export_item['sales_0'] = chart.dataAttr.valuesName[0] + "売上(千円)";
    //     export_item['num_0'] = chart.dataAttr.valuesName[0] + "販売数(個)";
    //     export_item['price_0'] = chart.dataAttr.valuesName[0] + "平均価格(円)";
    // }
    // if (chart.dataAttr.valuesName[1]) {
    //     export_item['sales_1'] = chart.dataAttr.valuesName[1] + "売上(千円)";
    //     export_item['num_1'] = chart.dataAttr.valuesName[1] + "販売数(個)";
    //     export_item['price_1'] = chart.dataAttr.valuesName[1] + "平均価格(円)";
    // }
    // chart.exporting.dataFields = export_item;
    chart.exporting.filePrefix = titletext;
    let linkPath = createSvgEl('path');
    setAttrs(linkPath, {
        d: 'M0,0 L0,0',
        strokeWidth: '1px',
        opacity: '0',
        stroke: 'url(#link-path-gradient)',
    });
    chart.linkPath = linkPath;
    chart.seriesContainer.dom.children[0].appendChild(linkPath);
    //添加一个渐变
    let defs = chart.svgContainer.SVGContainer.querySelector('svg').querySelector('defs');
    let gradient = setAttrs(createSvgEl('linearGradient'), { id: 'link-path-gradient' }),
        stop1 = setAttrs(createSvgEl('stop'), {
            offset: "30%",
            stopColor: "#d1b224",
        }),
        stop2 = setAttrs(createSvgEl('stop'), {
            offset: "70%",
            stopColor: "#1c529d",
        });
    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);

    chart.colors.list = chart.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    var valueAxisX = chart.xAxes.push(new am4charts.ValueAxis());
    //valueAxisX.renderer.ticks.template.disabled = true;
    //valueAxisX.renderer.axisFills.template.disabled = true;
    valueAxisX.renderer.grid.template.disabled = true;
    valueAxisX.title.text = "平均価格(円)";
    valueAxisX.title.fontWeight = "bold";
    valueAxisX.title.align = "right";
    var valueAxisY = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxisY.renderer.ticks.template.disabled = true;
    valueAxisY.renderer.axisFills.template.disabled = true;
    valueAxisY.title.text = parseInt(salesOrNum) == 0 ? "売上(千円)" : "販売数(個)";
    valueAxisY.title.fontWeight = "bold"
    var seriesSet = [];
    var datesLength = chart.dataAttr.valuesName.length;
    for (let i in chart.dataAttr.valuesName) {
        let series = chart.series.push(new am4charts.LineSeries());
        series.dataFields.valueX = chart.dataAttr.x[i];
        series.dataFields.valueY = parseInt(salesOrNum) == 0 ? chart.dataAttr.y[i] : chart.dataAttr.y_num[i];
        //series.dataFields.value=chart.dataAttr.value[i];
        series.dataFields.tname = 'name';
        series.dataFields.rk = 'rk';
        series.legendName = chart.dataAttr.valuesName[i];
        let period = chart.dataAttr.valuesName[i];
        series.strokeOpacity = 0;
        series.name = chart.dataAttr.valuesName[i];

        series.tooltip.pointerOrientation = 'down';
        series.strokeWidth = 0;
        series.strokeDashArray = 2;
        series.tooltip.background.fillOpacity = 0.5;
        series.tooltip.dy = -8;


        let bullet = series.bullets.push(new am4charts.Bullet());
        bullet.events.on("over", bulletHoverHandler, this);
        bullet.events.on("out", bulletHoverHandler, this);
        bullet.tooltipHTML = "<div style='pointer-events:all;width:300px;white-space:normal;word-break:break-all;font-weight:bold'>\
        {info.marketShort}{tname}:</div>\
        <div>ランク : {rk}</div>\
        <div>期間 : "+ period + "</div>\
        <div>平均価格 : {valueX.formatNumber('#,###.')}(円)</div>";
        if (salesOrNum == 0) {
            bullet.tooltipHTML += "<div>売上 : {valueY.formatNumber('#,###.')}(千円)</div>";
        } else {
            bullet.tooltipHTML += "<div>販売数 : {valueY.formatNumber('#,###.')}(個)</div>";
        }
        if (datesLength > 1) {
            bullet.tooltipHTML += "<div>单価差分 ： {gap}(円)</div>"
        }
        let arrow = bullet.createChild(am4core.Circle);
        arrow.horizontalCenter = "middle";
        arrow.verticalCenter = "middle";
        arrow.strokeWidth = 0;
        //arrow.fill = colors[(i-1)%colors.length];
        arrow.direction = "top";
        arrow.width = 6;
        arrow.height = 6;
        seriesSet.push(series);

        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });

    }

    function bulletHoverHandler(ev) {
        if (ev.type == 'out') {
            linkPath.setAttribute('opacity', '0');
            return true;
        }
        let _target = ev.target,
            index = _target.dataItem.index;
        let seriesSet = chart.seriesContainer.children;
        let paths = [], bullets = [];
        seriesSet.each(function (v) {
            let bullet = v.bulletsContainer.children.getIndex(index);
            bullets.push(bullet);
            paths.push(bullet.pixelX + ',' + bullet.pixelY);
        });
        if (this.animationBullets == undefined) {
            this.animationBullets = [];
        };
        linkPath.setAttribute('opacity', '1');
        linkPath.setAttribute('d', "M" + paths.join(" L"));
        linkPath.setAttribute('opacity', '1');

        //放大bullet
        if (this.animationBullets.indexOf(index) >= 0) {
            return true;
        }
        this.animationBullets.push(index);
        let transition = 500, duration = 500, scale = 2.5;
        bullets.forEach(function (v) {
            let circle = v.dom.querySelector('circle');
            circle.style.transition = 'all ' + transition + 'ms';
            circle.setAttribute('transform', new Matrix(scale, 0, 0, scale, 0, 0));
        });
        setTimeout(function () {
            bullets.forEach(function (v) {
                let circle = v.dom.querySelector('circle'), scatter = window.charts.scatter;
                scatter.animationBullets.splice(scatter.animationBullets.indexOf(index), 1);
                if (circle == null) {
                    return false;
                }
                circle.setAttribute('transform', new Matrix(1, 0, 0, 1, 0, 0));
            });
        }, duration + transition);

    }

    this.seriesSet = seriesSet;
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;

    chart.exporting.events.on("exportstarted", function (ev) {
        valueAxisX.tooltip.disabled = true;
        valueAxisY.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        valueAxisX.tooltip.disabled = false;
        valueAxisY.tooltip.disabled = false;
    });

    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "zoomXY";

    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";
    chart.legend.useDefaultMarker = true;
    var marker = chart.legend.markers.template.children.getIndex(0);
    marker.cornerRadius(12, 12, 12, 12);
    marker.strokeWidth = 2;
    marker.strokeOpacity = 1;
    marker.stroke = am4core.color("#ccc");

    chart.cursor.snapToSeries = seriesSet;
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;
}




//scatter图生成
function scatterMounted() {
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

    var chart = am4core.create(this.$refs.chartdiv_scatter, am4charts.XYChart);
    if (window.formApp.computedForm.page == 2) {
        let tempdata = [];
        tempdata[0] = {};
        tempdata[1] = {};
        for (let i = 0; i < 100; i++) {
            if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                if (typeof (this.datalist[0][0]["num_" + i]) != "undefined") {
                    tempdata[0]["num_" + i] = this.datalist[0][0]["num_" + i];
                    tempdata[0]["period_" + i] = this.datalist[0][0]["period_" + i];
                    tempdata[0]["price_" + i] = this.datalist[0][0]["price_" + i];
                    tempdata[0]["rk_" + i] = this.datalist[0][0]["rk_" + i];
                    tempdata[0]["sales_" + i] = this.datalist[0][0]["sales_" + i];
                    tempdata[0]["share_" + i] = this.datalist[0][0]["share_" + i];
                }
                try {
                    tempdata[1]["num_" + i] = this.datalist[0][1]["num_" + i];
                    tempdata[1]["period_" + i] = this.datalist[0][1]["period_" + i];
                    tempdata[1]["price_" + i] = this.datalist[0][1]["price_" + i];
                    tempdata[1]["rk_" + i] = this.datalist[0][1]["rk_" + i];
                    tempdata[1]["sales_" + i] = this.datalist[0][1]["sales_" + i];
                    tempdata[1]["share_" + i] = this.datalist[0][1]["share_" + i];
                } catch (err) {

                }
            }
        }
        chart.data = tempdata;

        let tempdataAttr = [];
        tempdataAttr['info'] = "info";
        tempdataAttr['page'] = "2";

        tempdataAttr['colors'] = [];
        tempdataAttr['period'] = [];
        tempdataAttr['rk'] = [];
        tempdataAttr['value'] = [];
        tempdataAttr['x'] = [];
        tempdataAttr['y'] = [];
        tempdataAttr['y_num'] = [];

        tempdataAttr['valuesName'] = [];
        tempdataAttr['title'] = [];
        tempdataAttr['titlePre'] = [];
        tempdataAttr['legendPre'] = [];

        for (let i = 0; i < this.dataAttr[0]['value'].length; i++) {
            if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                tempdataAttr['colors'].push(this.dataAttr[0]['colors'][i]);
                tempdataAttr['period'].push(this.dataAttr[0]['period'][i]);
                tempdataAttr['rk'].push(this.dataAttr[0]['rk'][i]);
                tempdataAttr['value'].push(this.dataAttr[0]['value'][i]);
                tempdataAttr['x'].push(this.dataAttr[0]['x'][i]);
                tempdataAttr['y'].push(this.dataAttr[0]['y'][i]);
                tempdataAttr['y_num'].push(this.dataAttr[0]['y_num'][i]);
                tempdataAttr['valuesName'].push(this.dataAttr[0]['valuesName'][i]);
                tempdataAttr['title'].push(this.dataAttr[0]['title'][i]);
                tempdataAttr['titlePre'].push(this.dataAttr[0]['titlePre'][i]);
                tempdataAttr['legendPre'].push(this.dataAttr[0]['legendPre'][i]);
            }
        }
        chart.dataAttr = tempdataAttr;
    } else {
        chart.data = this.datalist[0];
        chart.dataAttr = this.dataAttr[0];
    }

    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.timeoutDelay = timeOutDelay;
    /* chart.exporting.adapter.add("data", function(data) {
        return [];
    }); */
    //chart.exporting.getFormatOptions("csv").pivot = true;
    //chart.exporting.getFormatOptions("xslx").pivot = true;
    //chart.exporting.dataFields = {name:"名",'share':'份额','sales_0':this.dataAttr.valuesName[0]+'売上','sales_1':this.dataAttr.valuesName[1]+'売上','price_0':this.dataAttr.valuesName[0]+'平均価格','price_1':this.dataAttr.valuesName[1]+'平均価格'};

    var valueAxisX = chart.xAxes.push(new am4charts.ValueAxis());
    valueAxisX.renderer.ticks.template.disabled = true;
    valueAxisX.renderer.axisFills.template.disabled = true;
    valueAxisX.renderer.grid.template.disabled = true;
    valueAxisX.title.text = "平均価格(円)";
    valueAxisX.title.fontWeight = "bold";
    valueAxisX.title.align = "right";
    var valueAxisY = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxisY.renderer.ticks.template.disabled = true;
    valueAxisY.renderer.axisFills.template.disabled = true;
    valueAxisY.title.text = parseInt(salesOrNum) == 0 ? "売上(千円)" : "販売数(個)";
    valueAxisY.title.fontWeight = "bold"
    //valueAxisY.title.paddingLeft=100;
    var seriesSet = [];
    var colorSet = [];
    //toggle all series
    let toggleSeries = chart.series.push(new am4charts.LineSeries());
    toggleSeries.legendName = '全部';
    toggleSeries.dataFields.valueX = 'void';
    toggleSeries.dataFields.valueY = 'void';

    toggleSeries.events.on('hidden', function () {
        seriesSet.forEach(function (v) {
            v.hide();
        });
    });
    toggleSeries.events.on('shown', function () {
        seriesSet.forEach(function (v) {
            v.show();
        });
    });
    var download_data = Array();
    //var colors=["#3d7bc8","#8904B1","#FA5858","#2EFE2E","#F4FA58"];

    for (let i in chart.dataAttr.valuesName) {
        let color_set = chart.dataAttr.colors[i];
        let series = chart.series.push(new am4charts.LineSeries());
        series.dataFields.valueX = chart.dataAttr.x[i];
        series.dataFields.valueY = parseInt(salesOrNum) == 0 ? chart.dataAttr.y[i] : chart.dataAttr.y_num[i];
        //series.dataFields.value=chart.dataAttr.value[i];
        series.dataFields.title = chart.dataAttr.titlePre[i] + chart.dataAttr.title[i];
        series.legendName = chart.dataAttr.legendPre[i] + chart.dataAttr.valuesName[i].replace("[", "[[").replace("]", "]]");
        series.dataFields.period = chart.dataAttr.period[i];
        series.dataFields.rk = chart.dataAttr.rk[i];
        if (chart.dataAttr.periodNum > 1) {
            series.dataFields.gap = chart.dataAttr.gap[i];
        }
        let data_item = {};
        if (chart.dataAttr.page == 0) {
            data_item['カテゴリー'] = chart.dataAttr.title[i];
        } else if (chart.dataAttr.page == 1) {
            data_item['メーカー'] = chart.dataAttr.title[i];
        } else {
            data_item['商品'] = chart.dataAttr.title[i];
        };
        data_item['ランク'] = series.dataFields.rk;
        if (chart.data[0]) {
            data_item[chart.data[0]['period_0'] + '売上'] = chart.data[0]['sales_' + i];
            data_item[chart.data[0]['period_0'] + '販売数'] = chart.data[0]['num_' + i];
            data_item[chart.data[0]['period_0'] + '価格'] = chart.data[0]['price_' + i];
        }
        if (chart.data[1]) {
            data_item[chart.data[1]['period_0'] + '売上'] = chart.data[1]['sales_' + i];
            data_item[chart.data[1]['period_0'] + '販売数'] = chart.data[1]['num_' + i];
            data_item[chart.data[1]['period_0'] + '価格'] = chart.data[1]['price_' + i];
        }
        download_data.push(data_item);

        series.strokeWidth = 0;
        series.strokeDashArray = 2;
        series.tooltip.background.fillOpacity = 0.5;
        series.tooltip.dy = -8;
        series.stroke = am4core.color(color_set);
        series.name = chart.dataAttr.valuesName[i];
        series.tooltip.pointerOrientation = "down";
        //hover state
        series.segments.template.interactionsEnabled = true;
        let hoverState = series.segments.template.states.create('hover');
        hoverState.properties.strokeWidth = 1;

        let bullet = series.bullets.push(new am4charts.Bullet());
        bullet.events.on('over', bulletHoverHandler);
        bullet.events.on('out', bulletHoverHandler);

        let v_title = series.dataFields.title;

        bullet.tooltipHTML = "<div style='pointer-events:all;width:300px;white-space:normal;word-break:break-all;font-weight:bold'>" + v_title + ":</div>\
        <div>ランク : {rk}</div>\
        <div>期間 : "+ "{period}</div>\
        <div>平均価格 : {valueX.formatNumber('#,###.')}(円)</div>";
        if (salesOrNum == 0) {
            bullet.tooltipHTML += "<div>売上 : {valueY.formatNumber('#,###.')}(千円)</div>";
        } else {
            bullet.tooltipHTML += "<div>販売数 : {valueY.formatNumber('#,###.')}(個)</div>";
        }
        if (chart.dataAttr.periodNum > 1) {
            bullet.tooltipHTML += "<div>单価差分 ： {gap}(円)</div>";
        }

        series.tooltip.getFillFromObject = false;
        series.tooltip.background.fill = am4core.color(color_set);

        let l_radium = 14;
        let l_href = window._params.svgs[Object.keys(window._params.svgs)[i % 6]];
        let color = color_set.replace('#', '%23');
        var image = bullet.createChild(am4core.Image);
        image.href = l_href.replace("fill='red'", "fill='" + color + "' stroke='white' stroke-width='20px' ");
        //image区分不同年份
        image.adapter.add('href', function (a, b, c) {
            let index = b.dataItem.index;
            let fillColor = 'rgba(255,255,255,0.5)';
            let strokeWidth = '250px';
            let transform = 'scale(0.8)';
            if (index == 0) {
                switch (i % 6) {
                    //正三角
                    case 0:
                        transform = 'scale(0.9)';
                        strokeWidth = '100px';
                        break;
                    //倒三角
                    case 1:
                        transform = 'scale(0.9)';
                        strokeWidth = '100px';
                        break;
                    default:
                        break;
                };
                a = l_href.replace("fill='red'", " fill='" + fillColor + "' \
                    stroke='" + color + "' stroke-width='" + strokeWidth + "'  transform='" + transform + "' transform-origin='50% 50%' ");
            } else {

            }
            return a;
        });
        image.width = l_radium;
        image.height = l_radium;
        image.horizontalCenter = "middle";
        image.verticalCenter = "middle";


        series.events.on("hidden", seriesToggleHandler);
        series.events.on("shown", seriesToggleHandler);



        series.dummyData = { href: image.href };
        seriesSet.push(series);
        colorSet.push(color_set);

        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
    }


    //关闭/显示全部 series
    function seriesToggleHandler(ev) {
        let scatter = window.charts.scatter;
        let index = scatter.seriesSet.indexOf(ev.target);
        let legend = scatter.chart.legend.itemContainers.getIndex(index + 1).dom;
        let classSet = legend.getAttribute('class') ? legend.getAttribute('class') : '';
        if (classSet.indexOf('legend-closed') >= 0) {
            legend.setAttribute('class', '');
        } else {
            legend.setAttribute('class', classSet + ' legend-closed ');
        }
    }
    //同一个maker/item/category用线连接
    function bulletHoverHandler(event) {

        let _target = event.target;
        let valueX = _target.dataItem.valueX, valueY = _target.dataItem.valueY,
            bulletIndex = _target.dataItem.index;
        //暂时没有找到更好的取 hover 的 series的方法

        let scatter = window.charts.scatter;
        let datalist = chart.data[bulletIndex];
        let length = chart.dataAttr.valuesName.length;
        let index = _target.myHoverIndex == undefined ? 0 : _target.myHoverIndex
            , flag = _target.myHoverIndex == undefined ? false : true;
        while (index < length && _target.myHoverIndex == undefined) {
            let valueXName = chart.dataAttr.x[index], valueYName = chart.dataAttr.y[index];
            // let decimalLength = datalist[valueXName].slice(datalist[valueXName].indexOf('.')).length - 1 ; //根据小数部分的长度决定保留几位有效数字;
            let compareX = (datalist[valueXName] + '').replace(',', ''),
                compareY = datalist[valueYName];

            if (compareX == valueX && compareY == valueY) {
                flag = true;
                break;
            }
            index++;
        };
        scatter.hoverIndex = index;
        if (!flag || index >= scatter.seriesSet.length) {
            return true;
        };
        _target.myHoverIndex = index;
        scatter.seriesSet[index].segments.each(function (v) {
            v.isHover = event.type == 'over' ? true : false;
        });
    }



    this.seriesSet = seriesSet;
    this.colorSet = colorSet;

    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;


    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "zoomXY";

    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.fontWeight = '500';
    chart.legend.labels.template.text = "{legendName}";
    chart.legend.useDefaultMarker = true;

    chart.legend.labels.template.textDecoration = "none";
    let as = chart.legend.labels.template.states.getKey("active");
    as.properties.textDecoration = "line-through";
    as.properties.fill = am4core.color("#000");

    chart.legend.itemContainers.template.events.on("over", function (ev) {
        var series = ev.target.dataItem.dataContext;
        series.segments.each(function (v) {
            v.isHover = true;
        });
        //指定动画效果
        if (series.myAnimationing != true && series.dom.getAttribute('visibility') != 'hidden') {
            scaleBullet(series);
        }

    });

    chart.legend.itemContainers.template.events.on("out", function (ev) {
        var series = ev.target.dataItem.dataContext;
        series.segments.each(function (v) {
            v.isHover = false;
        });
        // cancelScaleBullet(series);
    });
    /**
     * legend hover 时放大bullet
     */
    function scaleBullet(series) {
        series.myAnimationing = true;
        if (seriesSet.indexOf(series) < 0) {
            return true;
        }
        let bullets = [], count = 0;
        while (true) {
            if (series.bulletsContainer.children.getIndex(count) == undefined) {
                break;
            }
            bullets.push(series.bulletsContainer.children.getIndex(count));
            count++;
        }
        let scaleMatrix = new Matrix(3, 0, 0, 3, 0, 0),
            delay = 500, stay = 500;

        bullets.forEach(function (v, index) {
            let matrix = Matrix.prototype.clone(v.dom.transform.baseVal[0].matrix);
            v.dom.setAttribute('class', 'animationed');
            v.dom.setAttribute('transform', matrix.multi(scaleMatrix).toString());
            v.myScaleTimeFunc = setTimeout(function () {
                let newMatrix = Matrix.prototype.clone(v.dom.transform.baseVal[0].matrix);
                v.dom.setAttribute('transform', new Matrix(1, 0, 0, 1, newMatrix.e, newMatrix.f).toString());
                v.myScaleTimeFunc2 = setTimeout(function () {
                    if ((index + 1) == bullets.length) {
                        series.myAnimationing = false;
                    }
                    v.dom.setAttribute('class', '');
                }, delay);
            }, delay + stay);
        });
    };
    /**
     * 取消scaleBullet
     */
    function cancelScaleBullet(series) {
        let bullets = [], count = 0;
        while (true) {
            if (series.bulletsContainer.children.getIndex(count) == undefined) {
                break;
            }
            bullets.push(series.bulletsContainer.children.getIndex(count));
            count++;
        }
        bullets.forEach(function (v, index) {
            let newMatrix = Matrix.prototype.clone(v.dom.transform.baseVal[0].matrix);
            v.dom.setAttribute('transform', new Matrix(1, 0, 0, 1, newMatrix.e, newMatrix.f));
            clearTimeout(v.myScaleTimeFunc);
            clearTimeout(v.myScaleTimeFunc2);
            if ((index + 1) == bullets.length) {
                series.myAnimationing = false;
            }
            v.dom.setAttribute('class', '');
        });
    }


    var marker = chart.legend.markers.template;
    marker.disposeChildren();

    let dollar = marker.createChild(am4core.Image);
    dollar.width = 18;
    dollar.height = 18;
    dollar.verticalCenter = "top";
    dollar.horizontalCenter = "left";
    dollar.adapter.add("href", function (href, target) {
        if (target.dataItem.dataContext.dummyData && target.dataItem.dataContext.dummyData.href) {
            return target.dataItem.dataContext.dummyData.href;
        } else {
            return window._params.svgs.selectAll.replace("fill='red'", "fill='%23719acc' ");
        };
    });


    chart.legend.maxHeight = 100;
    chart.legend.scrollable = true;
    //自定义下载   
    chart.exporting.adapter.add("data", function (data) {
        return { data: download_data };
    });
    chart.exporting.filePrefix = titletext;

    chart.exporting.events.on("exportstarted", function (ev) {
        valueAxisX.tooltip.disabled = true;
        valueAxisY.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        valueAxisX.tooltip.disabled = false;
        valueAxisY.tooltip.disabled = false;
    });

    chart.cursor.snapToSeries = seriesSet;
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    //分配給vue實例
    this.chart = chart;
}
