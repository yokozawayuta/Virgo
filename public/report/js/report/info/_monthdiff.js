let x;
function drawMonthdiffCharts(name, titletext, chartName, type) {
    var datalist = [];
    var dataAttr = [];
    if (arguments.length == 0) {
        var name = "#charts-monthdiffsales";
    };
    if (arguments.length <= 1) {
        var titletext = ' 月別';
    }
    if (arguments.length <= 2) {
        var chartName = "monthdiffsales";
    }
    if (arguments.length <= 3) {
        var type = 0;
    }
    if (!document.querySelector(name)) {
        return false;
    }
    var domBuffer; //sidebar隐藏时的dom缓冲
    var monthdiffCharts = new Vue({
        el: name,
        data: {
            datalist: datalist,
            dataAttr: dataAttr,
            titletext: titletext,
            type: type,
            dataLoaded: true,
            chartRendering: false,
            checkedRk: Array.from(Array(18), (v, k) => k + 1),
            hasMountSidebar: false,
            hasDetached: false,//防止重复detach覆盖dom缓冲
        },
        mounted: function () {
            let _this = this;
            let _name = chartName + '-rk-config';
            let _body = 'charts-' + chartName;
            if (this.formPage == 2) {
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
                _this.sideBar.removeBar();
            }
        },
        computed: {
            formPage: function () {
                return window.formApp.computedForm.page;
            },
            needDisplay: function () {
                let page = window.formApp.computedForm.page;
                // let flag = page!=2;
                let flag = true;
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
                } else if (window.formApp.computedForm.makers.length == 0 && this.formPage == 1) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nomaker'];
                } else if (this.datalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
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
        watch: {
            datalist: function () {
                if (window.formApp.computedForm.page == 2 &&
                    this.synchronization) {
                    this.setCheckedRk();
                }
                this.render();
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
                    ((!this.type && $('#toggle-chart-12:checked').length > 0) || (this.type && $('#toggle-chart-13:checked').length > 0)) &&
                    this.rkNeedRefresh &&
                    this.synchronization) {
                    this.setCheckedRk();
                    this.chartRedraw();
                }
            }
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
                    if (this.checkResult.flag) {
                        monthdiffMounted.call(this);
                    }
                    //$('#charts-monthdiffsales').prepend(x);
                    this.chartRendering = false;
                    this.hasRendered = true;
                    // console.timeEnd(chartName + '-chart-render');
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
                        jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;データ量が多いので、少々お待ちください。', { theme: 'success', position: 'top', duration: 15000 });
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
    window.setCharts(chartName, monthdiffCharts);
}


function drawMonthdiffshareCharts() {
    var chartName = 'monthdiffshare';
    var name = "#charts-monthdiffshare";
    var titletext = "・シェア率　月別";
    drawMonthdiffCharts(name, titletext, chartName, 1);
}


//monthdiff圖生成
function monthdiffMounted() {
    //x = $('#chartsdiv_monthdiffsales').detach();
    if (this.chart != undefined && !this.chart._disposed) {
        // console.log('dubble dispose!');
        this.chart.dispose();
    };
    if (this.datalist.length == 0) {
        return false;
    }

    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let titletext = arrcpu + this.titletext;

    let chart = am4core.create(this.$refs.chartdiv_monthdiff, am4charts.XYChart);
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    let tempDatalist = JSON.parse(JSON.stringify(this.datalist));
    let tempDataAttr = JSON.parse(JSON.stringify(this.dataAttr));
    if (window.formApp.computedForm.page == 2) {
        for (let j = 0; j < tempDataAttr.valuesName.length; j++) {
            if ($.inArray(j + 1, this.checkedRk) < 0) {
                for (let i = 0; i < this.datalist.length; i++) {
                    tempDatalist[i]["share" + j] = null;
                    tempDatalist[i]["num" + j] = null;
                    tempDatalist[i]["sales" + j] = null;
                }
                try { tempDataAttr.numvalues["num" + j] = null; } catch (err) { }
                try { tempDataAttr.values["sales" + j] = null; } catch (err) { }
                try { tempDataAttr.valuesName[j] = null; } catch (err) { }
            }
        }
        for (let i = 0; i < this.datalist.length; i++) {
            let total = 0;
            for (let j = 0; j < tempDataAttr.valuesName.length; j++) {
                if (window.infoApp.computedForm.salesOrNum == 1) {
                    if (tempDatalist[i]["num" + j] != null && $.inArray(j + 1, this.checkedRk) >= 0) {
                        total += tempDatalist[i]["num" + j];
                    }
                } else {
                    if (tempDatalist[i]["sales" + j] != null && $.inArray(j + 1, this.checkedRk) >= 0) {
                        total += tempDatalist[i]["sales" + j];
                    }
                }
            }
            for (let j = 0; j < tempDataAttr.valuesName.length; j++) {
                if (window.infoApp.computedForm.salesOrNum == 1) {
                    if (tempDatalist[i]["num" + j] != null) {
                        tempDatalist[i]["share" + j] = (Math.round(tempDatalist[i]["num" + j] * 100) / total).toFixed(2) + '%';
                    }
                } else {
                    if (tempDatalist[i]["sales" + j] != null) {
                        tempDatalist[i]["share" + j] = (Math.round(tempDatalist[i]["sales" + j] * 100) / total).toFixed(2) + '%';
                    }
                }
            }
        }
    }
    chart.data = tempDatalist;

    //todo下載
    // chart.exporting.menu = new am4core.ExportMenu();
    // chart.exporting.menu.items = menuItem;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay;

    chart.colors.list = tempDataAttr.colors.map(function (v) {
        return am4core.color(v);
    });

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.tooltip.disabled = true;
    categoryAxis.renderer.grid.template.opacity = 0;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    categoryAxis.renderer.grid.template.disabled = false;
    //把x軸的order添加文字
    categoryAxis.dataFields.category = tempDataAttr.order;
    //旋轉橫軸m
    categoryAxis.renderer.labels.template.fontSize = Math.min(16, Math.max(10, 16 - chart.data.length * 0.3));
    categoryAxis.renderer.labels.template.rotation = -45;
    categoryAxis.renderer.labels.template.horizontalCenter = "right";

    categoryAxis.renderer.labels.template.adapter.add('text', function (a, b, c) {
        if (b.dataItem && b.dataItem.dataContext) {
            return b.dataItem.dataContext.name_text;
        } else {
            return a;
        }
    });
    categoryAxis.title.text = '月別';
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "right";

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.labels.template.fontSize = 10;
    valueAxis.tooltip.exportable = false;
    let tooltiptip = '';
    if (this.type == 0) {
        valueAxis.title.text = !parseInt(salesOrNum) ? "売上(千円)" : "販売数(個)";
        valueAxis.title.fontWeight = "bold"
        valueAxis.min = 0;
        tooltiptip = !parseInt(salesOrNum) ? "(千円)" : "(個)";
    }
    if (this.type == 1) {
        valueAxis.numberFormatter.numberFormat = "#'%'";
        valueAxis.title.text = "rate";
        valueAxis.title.fontWeight = "bold"
        //valueAxis.max = 100;
        valueAxis.min = 0;
    }

    for (let i in tempDataAttr.valuesName) {
        if (tempDataAttr.valuesName[i] == undefined) {
            continue;
        }
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.dataFields.categoryX = tempDataAttr.order;
        if (this.type == 0 && salesOrNum == 1) {
            series.dataFields.valueY = tempDataAttr.numvalues[i];
        } else {
            series.dataFields.valueY = tempDataAttr.values[i];
        }
        series.sequencedInterpolation = true;
        series.stacked = i > 0 ? true : false;
        series.columns.template.fontSize = 10;
        series.columns.template.strokeWidth = 0;
        series.columns.template.maxWidth = 50;
        if (window.formApp.computedForm.page == 2) {
            series.legendName = tempDataAttr.legendPre[i] + tempDataAttr.valuesNameShort[i];
            let legName = tempDataAttr.toolPre[i] + tempDataAttr.valuesName[i];
            series.tooltipHTML = "<div style='min-width:300px;max-width:500px;white-space:normal;word-break:break-all;font-weight:bold;height:auto'><div>" +
                legName + "</div><div>ランク : " + (parseInt(i) + 1) + "</div><div>" + (!parseInt(salesOrNum) ? "売上(千円)" : "販売数(個)") + ":{valueY}</div><div>&nbsp;</div></div>";
        } else {
            if (window.formApp.computedForm.page == 0) {
                series.legendName = tempDataAttr.legendPre[i] + tempDataAttr.valuesName[i];
                let legName = tempDataAttr.toolPre[i] + tempDataAttr.valuesName[i];
                series.tooltipHTML = "<div style='min-width:300px;max-width:500px;white-space:normal;word-break:break-all;font-weight:bold'>" +
                    legName + ":{valueY}" + tooltiptip + "</div>";
            } else {
                series.legendName = tempDataAttr.valuesName[i];
                let legName = tempDataAttr.valuesName[i];
                series.tooltipHTML = "<div style='min-width:300px;max-width:500px;white-space:normal;word-break:break-all;font-weight:bold'>" +
                    legName + ":{valueY}" + tooltiptip + "</div>";
            }

        }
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
        /* series.columns.template.tooltipText = tempDataAttr.valuesName[i] + ":{valueY}" + tooltiptip;
        series.tooltip.dom.setAttribute('display', 'none');
        series.tooltip.dom.style.transition = 'all 0.3s';
        series.tooltip.pointerOrientation = "down";
        //series.tooltip.dy = -15;
        series.events.on('over', function(ev){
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
    for (let i in tempDataAttr.region) {
        let range = categoryAxis.axisRanges.create();
        let k = tempDataAttr.range[i];
        if (i == 0) {
            range.category = 0;
            range.endCategory = parseInt(k) - 1;
        } else {
            let m = tempDataAttr.range[0];
            range.category = parseInt(m);
            range.endCategory = parseInt(m) + parseInt(k) - 1;
        }
        range.grid.stroke = am4core.color("#396478");
        range.grid.strokeWidth = 2;
        range.grid.strokeOpacity = 1;
        range.label.text = tempDataAttr.region[i];
        range.label.dy = 72;
        range.label.horizontalCenter = "middle";
        range.label.inside = true;
        range.label.rotation = 0;
        range.label.fontSize = 12;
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
    // Cursor
    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "panY";
    //Legend
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";
    /* chart.legend.position = "right";
    chart.legend.valign = "top"; */
    chart.legend.maxHeight = 100;
    chart.legend.innerWidth = 50;
    chart.legend.scrollable = true;

    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;

}