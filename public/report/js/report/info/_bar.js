/**
 * 初始化bar图的vue实例
 */
function drawBarCharts() {
    var chartName = 'bar';
    var tempDatalist = [];
    var dataAttr = {
        dates: [],
    };
    let name = "#charts-bar";
    let titletext = "価格帯分布・"
    if (!document.querySelector(name)) {
        return false;
    };
    let userConfig = JSON.stringify({
        segmentNum: 10,
        segments: [],
        checking: false,
        checkResults: {
            segments: true,
        },
        priceRange: { max: 0, min: 0, maxFormat: 0, minFormat: 0 },//用戶自定義的價格範圍
        history: [], //存储用户的history（priceRange segmentNum）
    });
    var barCharts = new Vue({
        el: name,
        data: {
            tempDatalist: tempDatalist,
            datalist: tempDatalist,
            dataAttr: dataAttr,
            titletext: titletext,
            dataLoaded: false,
            chartRendering: false,
            //最多分成10段
            segmentNum: 10,
            //单位 百万 (后台sales-total 单位是千元)
            accuracy: 1,
            //划分价格段的类型 
            segmentType: 0,
            userConfig: JSON.parse(userConfig),
            seriesNumbers: ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'],
        },
        mounted: function () {
            //生成sidebar
            this.sideBar = $("#price-segment-config").sideBar({
                body: $("#charts-bar"),
                returnDom: false,
                width: '300px',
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
            });
            //生成tip
            let _container = $("<div></div>"), _content = $("<div style='min-width:6em;text-align:center'></div>");
            $("#price-range-buttons").children('button').each(function () {
                let _this = $(this);
                _this.jTip(_content, {
                    parent: $("#chartdiv_bar"),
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
            });;
            this.sideBar.removeBar();
        },
        watch: {
            datalist: function () {
                this.tempDatalist = JSON.parse(JSON.stringify(this.datalist));
                //切换销量销售额       
                if (window.infoApp.computedForm.salesOrNum == 1) {
                    let tempDatalist = this.tempDatalist;
                    for (var i = 0; i < tempDatalist.length; i++) {
                        let datas = tempDatalist[i];
                        for (var j = 0; j < datas.length; j++) {
                            this.tempDatalist[i][j].sales_total = datas[j].num_total;
                        }
                    }
                }
                this.checkedRk();
                this.resetForm();
                this.userConfig.priceRange = {
                    max: this.priceRange.max,
                    min: this.priceRange.min,
                }
                this.render();
            },
            segmentType: function () {
                if (this.segmentType == 2) {
                    return;
                }
                this.sideBar.removeBar();
                this.chartRedraw();
            },
            rkNeedRefresh: function () {
                if (window.formApp.computedForm.page == 2 &&
                    $('#toggle-chart-5:checked').length > 0 &&
                    this.rkNeedRefresh) {
                    this.chartRedraw();
                    this.userConfig.priceRange = {
                        max: this.priceRange.max,
                        min: this.priceRange.min,
                    }
                }
            },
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
                } else if (this.tempDatalist.length == 0 && this.dataLoaded) {
                    result.flag = false;
                    result.msg = _params['text']['msg']['nodata'];
                }
                return result;
            },
            rollbackInfo: function () {
                let history = this.userConfig.history;
                if (history.length <= 1) {
                    return '';
                }
                let datas = history[history.length - 2];
                return 'Rollback: ' + numFormat(datas.priceRange.min) + "~" + numFormat(datas.priceRange.max) + " X " + numFormat(datas.segmentNum);
            },
            //最大的價格段數目 return [];
            segmentList: function () {
                let priceRange = this.segmentType == 2 ? this.priceRange : this.priceRangeFilter;
                let maxNum = Math.min(priceRange.max - priceRange.min + 1, this.segmentNum);
                let segments = [];
                for (var i = 1; i <= maxNum; i++) {
                    segments.push(i);
                };
                return segments;
            },
            /**
             * 最大最小价格
             */
            priceRange: function () {
                let minPrice = null, maxPrice = 0;
                for (var i = 0; i < this.tempDatalist.length; i++) {
                    let priceDistribution = this.tempDatalist[i];
                    let pricesLength = priceDistribution.length;
                    if (pricesLength == 0) {
                        continue;
                    }
                    if (minPrice == null) {
                        minPrice = parseFloat(priceDistribution[0]['price']);
                    } else {
                        minPrice = Math.min(minPrice, parseFloat(priceDistribution[0]['price']));
                    };
                    maxPrice = Math.max(maxPrice, parseFloat(priceDistribution[pricesLength - 1]['price']));
                }
                return {
                    min: minPrice,
                    max: maxPrice,
                    minFormat: numFormat(minPrice),
                    maxFormat: numFormat(maxPrice),
                };
            },
            /**
             * 最大最小價格filter
             */
            priceRangeFilter: function () {
                let minPrice = null, maxPrice = 0;
                for (var i = 0; i < this.datalistFilter.length; i++) {
                    let priceDistribution = this.datalistFilter[i];
                    if (priceDistribution.length == 0) {
                        continue;
                    }
                    let pricesLength = priceDistribution.length;
                    if (minPrice == null) {
                        minPrice = parseFloat(priceDistribution[0]['price']);
                    } else {
                        minPrice = Math.min(minPrice, parseFloat(priceDistribution[0]['price']));
                    };
                    maxPrice = Math.max(maxPrice, parseFloat(priceDistribution[pricesLength - 1]['price']));
                }
                return {
                    min: minPrice,
                    max: maxPrice,
                };
            },
            //根据用户选定的价格定义的tempDatalist
            datalistFilter: function () {
                let priceRange = this.userConfig.priceRange;
                if (priceRange == null || priceRange == undefined) {
                    return this.tempDatalist;
                }
                let max = priceRange.max, min = priceRange.min;
                let datalistFilter;
                if (max == this.priceRange.max && min == this.priceRange.min) {
                    datalistFilter = this.tempDatalist;
                } else {
                    datalistFilter = this.tempDatalist.map(function (v) {
                        return v.filter(function (value, index) {
                            let price = parseFloat(value.price);
                            return price >= min && price <= max;
                        });
                    });
                }

                return datalistFilter;
            },
            computedDatas: {
                get: function () {
                    // console.time('bar 价格段计算');
                    //根据第一个price 分布来确定价格分段
                    // console.time('priceSegments 计算');
                    switch (this.segmentType) {
                        case 0:
                            return this.defaultSegments;
                        case 1:
                            return this.averageSegments;
                        case 2:
                            //userSegments 非 computed属性
                            return this.userConfig.segments;
                    }
                },
            },
            //获得平均分的价格段
            averageSegments: function () {
                let segments = this.getAverageSegments(this.userConfig.segmentNum);
                return segments;
            },
            //获得默认的价格段
            defaultSegments: function () {
                let segmentNum = this.userConfig.segmentNum;
                let tempDatalist = this.datalistFilter;
                let segmentIndex = 0;
                let priceSegments = [];
                for (segmentIndex = 0; segmentIndex < tempDatalist.length; segmentIndex++) {
                    priceSegments = getPriceSegment.call(this, tempDatalist[segmentIndex], segmentNum, segmentIndex);
                    if (priceSegments.length > 0) {
                        break;
                    };
                };
                if (priceSegments.length == 0) {
                    return priceSegments;
                };
                let segmentsLength = priceSegments.length;
                let minPrice = priceSegments[0]['start_price'],
                    maxPrice = priceSegments[segmentsLength - 1]['end_price'];
                // console.timeEnd('priceSegments 计算');

                let index = 0, datalistLength = tempDatalist.length;
                let salesKey, priceDistribution, pricesLength;
                //将剩余价格分段的值添加到priceSegments中
                for (var i = 0; i < datalistLength; i++) {
                    if (i == segmentIndex) {
                        continue;
                    }
                    salesKey = "sales_total_" + i;
                    priceDistribution = tempDatalist[i];
                    pricesLength = priceDistribution.length;
                    index = 0;
                    //这里用priceDistribution引用this.tempDatalist[i]，不要在嵌套循环里面写 this.tempDatalist[i][j] , 非常影响性能 （50ms => 10s）;
                    for (var j = 0; j < pricesLength; j++) {
                        let data = priceDistribution[j];
                        let price = (data.price);
                        if (price < minPrice) {
                            priceSegments[0]['start_price'] = price;
                            index = 0;
                        } else if (price > maxPrice) {
                            priceSegments[segmentsLength - 1]['end_price'] = price;
                            index = segmentsLength - 1;
                        } else {
                            //查询价格对应的价格段，可以用上一次查询到的index为start，如果后台的价格没有排序，用二分查询性能最高
                            for (var start = index; start < segmentsLength; start++) {
                                if (price <= priceSegments[start]['end_price'] && price >= priceSegments[start]['start_price']) {
                                    index = start;
                                    break;
                                }
                            }
                        }
                        priceSegments[index][salesKey] == undefined ? (priceSegments[index][salesKey] = parseFloat(data['sales_total'])) : (priceSegments[index][salesKey] += parseFloat(data['sales_total']))
                    }
                };
                //取百万
                for (var i = 0; i < segmentsLength; i++) {
                    for (var j = 0; j < datalistLength; j++) {
                        let salesKey = 'sales_total_' + j;
                        if (priceSegments[i][salesKey] == undefined || isNaN(priceSegments[i][salesKey])) {
                            priceSegments[i][salesKey] = 0;
                        } else {
                            priceSegments[i][salesKey] = Math.round(priceSegments[i][salesKey] / this.accuracy);
                        }
                    };
                }
                // console.timeEnd('bar 价格段计算');
                return priceSegments;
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
            //重置範圍
            checkedRk: function () {
                if (window.formApp.computedForm.page == 2) {
                    this.tempDatalist = JSON.parse(JSON.stringify(this.datalist));
                    //切换销量销售额       
                    if (window.infoApp.computedForm.salesOrNum == 1) {
                        let tempDatalist = this.tempDatalist;
                        for (var i = 0; i < tempDatalist.length; i++) {
                            let datas = tempDatalist[i];
                            for (var j = 0; j < datas.length; j++) {
                                this.tempDatalist[i][j].sales_total = datas[j].num_total;
                            }
                        }
                    }
                    let tempDatalist = JSON.parse(JSON.stringify(this.tempDatalist));
                    for (let i = 0; i < tempDatalist.length; i++) {
                        for (let j = 0; j < tempDatalist[i].length; j++) {
                            if ($.inArray(tempDatalist[i][j].rank, window.formApp.checkedRk) >= 0) {
                                tempDatalist[i][j].needDel = 0;
                            } else {
                                tempDatalist[i][j].needDel = 1;
                            }
                        }
                    }
                    for (let i = 0; i < tempDatalist.length; i++) {
                        for (let j = tempDatalist[i].length - 1; j >= 0; j--) {
                            if (tempDatalist[i][j].needDel == 1) {
                                tempDatalist[i].splice(j, 1);
                            }
                        }
                    }
                    this.tempDatalist = tempDatalist;
                } /* else {
                    this.tempDatalist = this.datalist;
                } */
            },
            chartRangeReset: function () {
                this.userConfig.priceRange.max = this.priceRange.max;
                this.userConfig.priceRange.min = this.priceRange.min;
                this.userConfig.segmentNum = this.segmentList.length;
                this.chartRedraw(false);
            },
            //segment 回退
            rollbackSegment: function () {
                let history = this.userConfig.history;
                if (history.length <= 1) {
                    return;
                }
                let datas = history[history.length - 2];
                this.userConfig.priceRange = JSON.parse(JSON.stringify(datas.priceRange));
                this.userConfig.segmentNum = datas.segmentNum;
                history.pop();
                this.chartRedraw(false);
            },
            //重新渲染
            chartRedraw: function (saveHistory) {
                this.checkedRk();
                var saveHistory = arguments.length > 0 ? arguments[0] : true;
                //存入userConfig.history
                if (this.segmentType != 2 && saveHistory) {
                    let newRecord = {
                        segmentNum: this.userConfig.segmentNum,
                        priceRange: {
                            max: this.userConfig.priceRange.max,
                            min: this.userConfig.priceRange.min,
                        },
                    };
                    let lastRecord = this.userConfig.history.slice(-1)[0];
                    if (JSON.stringify(lastRecord) != JSON.stringify(newRecord)) {
                        this.userConfig.history.push(newRecord);
                    }
                }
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
            //更新用户自定义的价格段
            submitConfig: function () {
                //检查用户的输入
                this.userConfig.checking = true;
                let results = this.checkUserConfig();
                if (results.flag == false) {
                    jBottomAlert(results.errorMessage, { theme: 'danger' });
                } else {
                    this.userConfig.checking = false;
                    this.getSalesTotal(this.userConfig.segments, true);
                    this.segmentType = 2;
                    this.chartRedraw();
                }
            },
            checkUserConfig: function () {
                let results = { flag: true, errorMessage: '' };
                let segments = this.userConfig.segments;
                for (var i in this.userConfig.checkResults) {
                    this.userConfig.checkResults[i] = true;
                }
                //检查start_price end_price
                for (var i = 0; i < segments.length; i++) {
                    var start_price = segments[i].start_price,
                        end_price = segments[i].end_price;
                    if (!isNumber(start_price) || !isNumber(end_price)) {
                        this.userConfig.checkResults['segments'] = false;
                        return {
                            flag: false,
                            errorMessage: _params['text']['bar']['norange'],
                        };
                    };
                    if (end_price > this.priceRange.max) {
                        this.userConfig.checkResults['segments'] = false;
                        return {
                            flag: false,
                            errorMessage: _params['text']['bar']['outofrange'],
                        }
                    }
                    if (start_price > end_price) {
                        segments[i]['start_price'] = end_price;
                        segments[i]['end_price'] = start_price;
                    };
                    segments[i]['segment'] = numFormat(segments[i].start_price) + "~" + numFormat(segments[i].end_price);
                }
                //按照start_price 排序
                this.userConfig.segments = this.userConfig.segments.sort(function (a, b) {
                    return a.start_price - b.start_price
                });
                var minPrice = this.priceRange.min, maxPrice = this.priceRange.max;
                //检查是否有价格段重叠
                for (var i = 1; i < segments.length; i++) {
                    let end_price = segments[i].end_price,
                        start_price = segments[i].start_price;
                    if (start_price <= segments[i - 1].end_price) {
                        this.userConfig.checkResults['segments'] = false;
                        return {
                            flag: false,
                            errorMessage: _params['text']['bar']['duplirange'],
                        }
                    };
                    if (start_price < minPrice || end_price > maxPrice) {
                        this.userConfig.checkResults['segments'] = false;
                        return {
                            flag: false,
                            errorMessage: _params['text']['bar']['outofrange'],
                        }
                    };
                };

                // this.userConfig.checking = false;
                return results;
            },
            deleteSegment: function (index) {
                this.userConfig.segments.splice(index, 1);
            },
            addSegment: function () {
                this.userConfig.segments.push({
                    start_price: '',
                    end_price: '',
                    index: this.userConfig.segments.length,
                });
            },
            //平均分价格段
            getAverageSegments: function (segmentNum) {
                let segments = [];
                var segmentNum = arguments.length > 0 ? arguments[0] : this.segmentList.length;
                segmentNum = Math.min(this.segmentNum, segmentNum);
                if (segmentNum <= 0) {
                    return [];
                };
                let minPrice = Math.max(this.priceRangeFilter.min, this.userConfig.priceRange.min),
                    maxPrice = Math.min(this.priceRangeFilter.max, this.userConfig.priceRange.max);
                let startPrice = 0, endPrice = 0, priceGap = Math.floor((maxPrice - minPrice) / segmentNum);
                for (var i = minPrice; i <= maxPrice; i = i + priceGap + 1) {
                    startPrice = i;
                    endPrice = Math.min(i + priceGap, maxPrice);
                    segments.push({
                        start_price: startPrice,
                        end_price: endPrice,
                        segment: numFormat(startPrice) + '~' + numFormat(endPrice),
                    });
                }
                return this.getSalesTotal(segments);
            },
            //
            getSalesTotal: function (segments, useOriginalData) {
                let index = 0, price;
                var useOriginalData = arguments.length > 1 ? arguments[1] : false;
                let tempDatalist = useOriginalData ? this.tempDatalist : this.datalistFilter;
                for (var i = 0; i < tempDatalist.length; i++) {
                    let salesKey = "sales_total_" + i;
                    let priceDistribution = tempDatalist[i];
                    index = 0;
                    for (var j = 0; j < priceDistribution.length; j++) {
                        price = parseFloat(priceDistribution[j]['price']);
                        //不初始化就会重复叠加
                        if (j == 0) {
                            for (var g = 0; g < segments.length; g++) {
                                segments[g][salesKey] = 0;
                            }
                        }
                        for (var start = index; start < segments.length; start++) {
                            if (segments[start][salesKey] == undefined) {
                                segments[start][salesKey] = 0;
                            }
                            if (price >= segments[start]['start_price'] && price <= segments[start]['end_price']) {
                                segments[start][salesKey] += parseFloat(priceDistribution[j]['sales_total']);
                                index = start;
                                break;
                            };
                        };
                    }
                };
                //取百万
                for (var i = 0; i < segments.length; i++) {
                    for (var j = 0; j < tempDatalist.length; j++) {
                        let salesKey = 'sales_total_' + j;
                        if (segments[i][salesKey] == undefined || isNaN(segments[i][salesKey])) {
                            segments[i][salesKey] = 0;
                        } else {
                            segments[i][salesKey] = Math.round(segments[i][salesKey] / this.accuracy);
                        }
                    };
                }
                return segments;
            },
            //重置
            resetForm: function () {
                this.userConfig = JSON.parse(userConfig);
                segmentType = 0;
            },
            showSidebar: function () {
                this.sideBar.showSideBar();
            },
            //reflow == true 表示强制更新
            render: function (reflow) {
                var reflow = arguments.length < 1 ? false : arguments[0];
                if (reflow && chartNeedRender.call(this)) {
                    // console.time(chartName + '-chart-render');
                    if (this.chart != undefined && !this.chart._disposed) {
                        this.chart.dispose();
                    }
                    barMounted.call(this);
                    this.hasRendered = true;
                    this.chartRendering = false;
                    // console.timeEnd(chartName + '-chart-render');
                }
            },
            //删除range动态效果
            rangeLeave: function (el, done) {
                $(el).slideUp(300, done);
            },
            rangeEnter: function (el, done) {
                $(el).css('cssText', 'display : none !important');
                $(el).mySlideUp({
                    time: 300,
                    afterSlide: function () {
                        done();
                    }
                });
            }
        },
    });
    window.setCharts(chartName, barCharts);
}


//bar图生成
function barMounted() {
    //chart的銷毀
    if (this.chart != undefined && !this.chart._disposed) {
        this.chart.dispose();
    }
    if (this.datalistFilter.length == 0) {
        return false;
    }

    let salesOrNum = window.infoApp.computedForm.salesOrNum;
    let arrcpu = parseInt(salesOrNum) == 0 ? "売上" : "販売数";
    let arrper = parseInt(salesOrNum) == 0 ? "(千円)" : "";
    let titletext = this.titletext + arrcpu;

    var chart = am4core.create(this.$refs.chartdiv_bar, am4charts.XYChart);
    let tempData = JSON.parse(JSON.stringify(this.computedDatas));
    if (salesOrNum == 0) {
        for (let k in tempData) {
            for (var b = 0; b < window.infoApp.computedForm.dates.length; b++) {
                tempData[k]['sales_total_' + b] = Math.round(tempData[k]['sales_total_' + b] / 1000);
            }
        }
    }
    chart.data = tempData;
    chart.scrollbarX = new am4core.Scrollbar();
    chart.scrollbarY = new am4core.Scrollbar();
    chart.scrollbarX.exportable = false;
    chart.scrollbarY.exportable = false;
    //由于数据组装逻辑重写，下载需要重做
    // chart.exporting.menu = new am4core.ExportMenu();

    // let export_item={
    //     'segment':"価格帯",
    // };
    // if(this.dataAttr.dates[0]){
    //     export_item['sales_0']=this.dataAttr.dates[0]+'売上(百万円)';
    // }
    // if(this.dataAttr.dates[1]){
    //     export_item['sales_1']=this.dataAttr.dates[1]+'売上(百万円)';
    // }
    // chart.exporting.dataFields = export_item;
    chart.exporting.filePrefix = titletext;
    chart.exporting.timeoutDelay = timeOutDelay
    chart.colors.list = this.dataAttr.colors.map(function (v) {
        return am4core.color(v);
    });
    // Create axes
    var categoryAxis = chart.yAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = this.dataAttr.category;
    categoryAxis.title.text = "単価(円)";
    categoryAxis.title.fontWeight = "bold";
    categoryAxis.title.align = "left";
    categoryAxis.renderer.inversed = true;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;
    //categoryAxis.renderer.labels.template.rotation = -45;
    //categoryAxis.renderer.labels.template.horizontalCenter = "right";
    categoryAxis.renderer.labels.template.fontSize = 10;
    //categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.renderer.grid.template.disabled = true;
    categoryAxis.tooltip.disabled = true;
    var valueAxis = chart.xAxes.push(new am4charts.ValueAxis());
    valueAxis.tooltip.exportable = false;
    valueAxis.renderer.opposite = false;
    valueAxis.renderer.labels.template.fontSize = 10;
    if (salesOrNum == 0) {
        valueAxis.title.text = "売上(千円)";
    } else {
        valueAxis.title.text = "販売数(個)";
    }
    valueAxis.title.fontWeight = "bold";
    valueAxis.title.align = "right";
    valueAxis.numberFormatter.numberFormat = "#,###";
    //valueAxis.renderer.minGridDistance = 1;
    let segmentType = this.segmentType, _this = this;
    let text = segmentType == 2 ? '' : _params['text']['bar']['tooltiptip'];
    for (let i in this.dataAttr.dates) {
        let series = chart.series.push(new am4charts.ColumnSeries());
        series.sequencedInterpolation = true;
        series.dataFields.valueX = 'sales_total_' + i;
        series.dataFields.categoryY = this.dataAttr.category;
        series.legendName = this.dataAttr.dates[i];
        series.strokeOpacity = 0;
        series.name = this.dataAttr.dates[i];
        series.tooltip.pointerOrientation = i % 2 == 0 ? "down" : "up";
        series.tooltip.dy = i % 2 == 0 ? -7 : 7;
        series.columns.template.tooltipText = arrcpu + ": [bold]{valueX.formatNumber('#,###.')}" + arrper + "[/]" + text;
        series.columns.template.height = am4core.percent(100);
        series.columns.template.maxHeight = 50;
        series.sequencedInterpolation = true;
        //点击划分下一级价格段
        if (segmentType != 2) {
            series.columns.template.events.on("hit", function (ev) {
                priceColumnHitHandler.call(_this, segmentType, ev);
            }, this);
        }
        //series.tooltip.exportable = false;
        //下载时分别隐藏每个series
        chart.exporting.events.on("exportstarted", function (ev) {
            series.tooltip.disabled = true;
        });
        chart.exporting.events.on("exportfinished", function (ev) {
            series.tooltip.disabled = false;
        });
    }
    //下载处理
    chart.exporting.events.on("exportstarted", function (ev) {
        valueAxis.tooltip.disabled = true;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        valueAxis.tooltip.disabled = false;
    });
    let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight = "bold";
    chart.cursor = new am4charts.XYCursor();
    //chart.cursor.behavior = "panY";
    chart.legend = new am4charts.Legend();
    chart.legend.labels.template.text = "{legendName}";
    /* let title = chart.titles.create();
    title.text = titletext;
    title.fontSize = 20;
    title.fontWeight="bold"; */

    addCopyRightsFooter4DL(chart, '6f6f6f');

    this.chart = chart;
}

/**
 * 点击柱状图划分下一级价格段
 */
function priceColumnHitHandler(segmentType, ev) {
    this.segmentType = segmentType;
    let index = ev.target.dataItem.index;
    let min = this.computedDatas[index].start_price,
        max = this.computedDatas[index].end_price;
    this.userConfig.priceRange.max = max;
    this.userConfig.priceRange.min = min;
    this.chartRedraw();
}


/**
 *                                                                                                                                                                                                                                                                                                          数据
 * datas:格式要求为[['price'=>1,'sales_total'=>2],...]
 * segmentNum:要分的段数
 */
function getPriceSegment(datas, segmentNum, segmentIndex) {
    "use strict";
    var segmentIndex = arguments.length > 2 ? arguments[2] : 0;
    var segmentNum = arguments.length > 1 ? arguments[1] : 10;
    var datas = arguments.length > 0 ? arguments[0] : [];
    if (datas == undefined || datas.length == 0 || datas[0].price == undefined || datas[0].sales_total == undefined) {
        return [];
    };
    let salesTotalKey = 'sales_total_' + segmentIndex;
    let trough = getTrough(datas);
    if (trough.length == 0) {
        let max = this.priceRangeFilter.max,
            min = this.priceRangeFilter.min;
        let sumSales = 0;
        for (var i = 0; i < datas.length; i++) {
            sumSales += parseFloat(datas[i].sales_total);
        };
        var obj = {
            'start_price': min,
            'end_price': max,
            'segment': numFormat(min) + "~" + numFormat(max),
        };
        obj[salesTotalKey] = sumSales;
        return [obj];
    };
    let start = 0,
        sum = 0,
        diff = [];
    for (let id = 0; id < trough.length; id++) {
        let diffSales = 0,
            count = 0,
            val = trough[id];
        for (let i = start; i <= val['key']; i++) {
            diffSales += parseFloat(datas[i]['sales_total']);
            count++;
        }
        val['diff_share'] = diffSales / count;
        diff.push(val['diff_share']);
        start = val['key'] + 1;
    };
    let troughKey = [];
    // 按照斜率倒序
    trough = trough.sort(function (a, b) {
        return b.diff_share - a.diff_share;
    });
    // 按照分的段数 segmentNum 取最大斜率的波谷数 segmentNum-2 个的key
    let maxNum;
    if (trough.length <= segmentNum - 2) {
        maxNum = trough.length;
    } else {
        maxNum = segmentNum - 1;
    }
    for (var i = 0; i < maxNum; i++) {
        troughKey.push(trough[i]['key']);
    };
    troughKey.push(datas.length); // 存取数据最大索引值+1，用来计算最后一个区间的数据 
    troughKey = troughKey.sort(function (a, b) {
        return a - b;
    });
    // 获取价格段
    let results = [],
        startPrice = parseFloat(datas[0]['price']),
        endPrice = 0;
    start = 0;
    for (var index = 0; index < troughKey.length; index++) {
        var val = troughKey[index];
        sum = 0;
        for (var i = start; i < val; i++) {
            sum += parseFloat(datas[i]['sales_total']);
        }
        start = val;
        if (index == troughKey.length - 1) {
            endPrice = parseFloat(datas[start - 1]['price']);
        } else {
            endPrice = parseFloat(datas[start]['price']) - 1;
        };
        var obj = {
            'start_price': startPrice,
            'end_price': endPrice,
            'segment': numFormat(startPrice) + '~' + numFormat(endPrice),
        };
        obj[salesTotalKey] = sum;
        results.push(obj);
        if (index != troughKey.length - 1) {
            startPrice = parseFloat(datas[start]['price']);
        }
    }
    return results;
}

/**
 * 计算数据的波谷
 */
function getTrough(datas) {
    "use strict";
    let trend = [],
        diffTrend = [];
    // 算出trend

    for (var id = 0; id < datas.length; id++) {
        let data = datas[id];
        if (id == 0) {
            continue;
        }
        let diff = parseFloat(data['sales_total']) - parseFloat(datas[id - 1]['sales_total']);
        if (diff > 0) {
            trend.push(1);
        } else if (diff < 0) {
            trend.push(-1);
        } else {
            trend.push(0);
        }
    };
    for (var id = 0; id < trend.length; id++) {
        let val = trend[id];
        if (val == 0 && trend[id + 1] >= 0) {
            trend[id] = 1;
        } else if (val == 0 && trend[id + 1] < 0) {
            trend[id] = -1;
        }
    }

    // 对trend做一阶差分
    for (var id = 0; id < trend.length; id++) {
        if (id == 0) {
            continue;
        }
        diffTrend.push(trend[id] - trend[id - 1]);
    }
    // 得出波谷，type: 0表示波谷，1表示波峰, 此处不需要波峰
    let trough = [];
    for (var id = 0; id < diffTrend.length; id++) {
        if (diffTrend[id] == 2) {
            trough.push({
                type: 0,
                key: id + 1,
                price: parseFloat(datas[id + 1]['price']),
            });
        }
    };
    return trough;
}