function NintChart(inOptions) {
    if (this == null || this == undefined || this == window) {
        return null;
    };
    var options = {
        vueConfig: {},
        vueName: '',//对应vue实例的名称
        charts: [], //vue实例下有几个图表
        chartTitle: '',//中文名称
        slots: {},
        type: 'default', //影响ajax请求，决定chart在哪一个dataType
    };
    var slots = Object.assign({}, NintChart.prototype.slots);
    Object.assign(options, inOptions);
    Object.assign(options.slots, slots);
    let $chartContainer = $("#chart-container");
    let $dom = $(NintChart.prototype.template);

    //替换slot
    this.processDom(options, $dom, $chartContainer);
    $("#chart-container").append($dom);

};

Object.assign(NintChart.prototype, {
    chartList: [],
    chartTypes: ['default', 'yearTop10', 'quaterTop10'],
    slots: {
        'chartIcon': '<i class="ic ic-bar-chart"></i>',
    },
    template: ' \
        <div id="" data-vue="" class="panel sort-target margin-vertical-2x"> \
            <div class="panel-header display-block"> \
                <div class="chart-title show-after-hide"> \
                    <slot name="chartIcon"></slot> \
                </div> \
                <div class="right-operation-container"> \
                    <input type="checkbox"  name="toggle-chart" value="" id="" hidden checked > \
                    <label for="" class="my-switch" title=""></label> \
                </div> \
            </div> \
            <div class="panel-body"> \
                <div id=""  class="chart-container" :class="{"chart-loading":!dataLoaded}"> \
                    <slot name="charts"></slot> \
                </div> \
            </div> \
        </div> \
    ',
    //处理DOM
    processDom: function (options, $dom, $chartContainer) {
        //緩存全部的slots
        $slots = {}
        $dom.find("slot").each(function () {
            $slots[this.name] = $(this);
        });
        //添加
        $dom.attr({
            'id': 'chart-container-' + options.vueName,
            'data-vue': options.vueName,
        });
        let inputId = "toggle-chart-" + options.vueName;
        $dom.find("input[name='toggle-chart']").attr({
            'value': options.vueName,
            'id': inputId,
        }).next('label.my-switch').attr('for', inputId);
        //替换charIcon chartTitle
        $slots['chartIcon'].replaceWith(options.chartIcon + options.chartTitle);
        //chart container
    },
})




/**
 * 初始化charts vue 实例
 * !!!!通过 window.setCharts 添加的vue实例，无法被覆盖!!!!
 */
function initCharts() {
    //所有charts vue 实例的集合
    var charts = {};
    Object.defineProperty(window, 'charts', {
        set: function (value) {

        },
        get: function () {
            return charts;
        }
    });
    window.setCharts = setCharts;

    //amchart optimize
    am4core.options.queue = true;
    // am4core.options.onlyShowOnViewport = true;

    setTimeout(function () {
        initInfoTable();
        initParetoCharts();
        drawBubbleCharts();
        drawPareto2Charts();
        drawScatterCharts();
        drawBarCharts();
        drawGapCharts();
        drawStackCharts();
        drawStack2Charts();
        drawMonthbarCharts();
        drawMonthlineCharts();
        drawMonthcompareCharts();
        drawMonthdiffCharts();
        drawMonthdiffshareCharts();
        // 単価　四半期（メーカ単位）
        drawQuaterPriceCharts();
        //売上・対前年比単価差分 & 成長率
        drawItemYearSales();
        drawItemQuater();
        window.formApp.formSubmit();
    }, 0);
    //加载配置
    toggleCharts();
    //给图表排序
    sortCharts();
    //给图表排序功能添加一个提示
    tipForDrag();


    function setCharts(name, value) {
        if (Object.keys(charts).indexOf(name) >= 0) {
            charts[name] = value;
        } else {
            listenCharts(name, value);
        };
    };
    function listenCharts(name, value) {
        let oldValue = value;
        Object.defineProperty(charts, name, {
            enumerable: true,
            get: function () {
                return oldValue;
            },
            set: function (newValue) {
                // if(arguments.callee.caller != setCharts){
                //     return true;
                // };
                // oldValue=newValue;
            },
        });
    };
}
/**
 * 隐藏部分图表
 */
function toggleCharts() {
    let toggleChartsUpdated = window.getStorage('toggleChartsUpdated', 0);
    let time = new Date('2020/05/25 13:22').getTime();
    let toggleCharts = window.getStorage('toggleCharts') == undefined ? {} : window.getStorage('toggleCharts');
    if (parseInt(toggleChartsUpdated) < time) {
        toggleCharts = {};
    }
    let _main = $("#chart-container");
    //合并toggleCharts
    let toggleChartsMerge = {};
    _main.find('input[name="toggle-chart"]').each(function () {
        let v = $(this);
        let key = v.attr('id').replace('toggle-', '');
        toggleChartsMerge[key] = v.is(":checked");
    });
    toggleCharts = Object.assign(toggleChartsMerge, toggleCharts);
    window.setStorage('toggleCharts', toggleCharts, false);
    //监听 toggle-chart 关闭或者打开chart
    _main.delegate("input[name='toggle-chart']", 'change', inputChangeHandler);
    //监听config-toggle-chart 关闭或打开chart
    $("#page-config").delegate('input[name="toggle-chart"]', 'change', function (e) {
        let input = document.getElementById(this.id.replace('config-', ''));
        if (input.checked != this.checked) {
            input.click();
        };
    });
    //隐藏部分图表
    for (let key in toggleCharts) {
        let chart = document.getElementById(key), input = chart == null ? null : document.getElementById('toggle-' + chart.id);
        let v = toggleCharts[key];
        if (input == null) {
            continue;
        };
        if (v == false) {
            //隐藏图表
            if (input.checked) {
                input.click();
            } else {
                inputChangeHandler.call(input);
            }
        } else {
            //显示图表
            $("#" + input.id.replace('toggle-', '')).addClass('use-animation');
        }
    }

    function inputChangeHandler(e) {
        //图表的jquery target
        let _target = $("#" + this.id.replace('toggle-', ''));
        if (this.checked == true) {
            //显示
            toggleCharts[this.id.replace('toggle-', '')] = true;
            //重新render這個圖表
            let vueName = _target.data('vue');
            let vueChart = window.charts[vueName];
            if (vueChart.needDisplay != false) {
                if (_target.hasClass('use-animation')) {
                    _target.mySlideUp({
                        time: 200,
                        afterSlide: function () {
                            if (vueChart != undefined && vueChart.render != undefined && vueChart.hasRendered != true) {
                                let _totop = _target[0].getBoundingClientRect().top;
                                let _bottomToTop = _target[0].getBoundingClientRect().bottom;
                                let _height = $(window).height();
                                //console.log(_totop,_height,_bottomToTop);
                                if (_totop < _height && _bottomToTop > 0) {
                                    vueChart.render(true);
                                }
                            };
                        }
                    });
                } else {
                    _target.show();
                    if (vueChart != undefined && vueChart.render != undefined && vueChart.hasRendered != true) {
                        let _totop = _target[0].getBoundingClientRect().top;
                        let _bottomToTop = _target[0].getBoundingClientRect().bottom;
                        let _height = $(window).height();
                        if (_totop < _height && _bottomToTop > 0) {
                            vueChart.render(true);
                        }
                    }
                }
            }
        } else if (this.checked == false) {
            //隐藏
            toggleCharts[this.id.replace('toggle-', '')] = false;
            if (_target.is(":visible")) {
                if (_target.hasClass('use-animation')) {
                    _target.mySlideUp();
                } else {
                    _target.hide();
                }
            }
        };
        _target.addClass('use-animation');
        //更新 page-config中的checkbox
        let configInput = document.getElementById('config-' + this.id);
        if (configInput != null) {
            configInput.checked = this.checked;
        }
        window.setStorage('toggleCharts', toggleCharts, arguments.length > 0);
        window.setStorage('toggleChartsUpdated', new Date().getTime(), arguments.length > 0);

    }
}

/**
 * 自定义图表顺序
 */
function sortCharts() {
    let _main = $("#chart-container"), _config = $("#chart-setting-container");
    //监听图表拖拽变换顺序
    let startIndex = 0, targetIndex = 0;
    //reverse 会改变原数组 这里不能直接引用要复制
    let allCharts = [], allIndexes = [], allContainer = [],
        chartsOrder = window.getStorage('charts-order') ? window.getStorage('charts-order') : [];
    if (chartsOrder == undefined) {
        chartsOrder = [];
    }

    initDomArray();
    renderDomByOrder();
    listenDragCharts();
    _config.delegate(".icon-drag-chart", 'mouseover touchstart', function () {
        if (this.dragListen != undefined) {
            return true;
        }
        listenDragCharts();
    });
    //init array
    function initDomArray() {
        //初始化allCharts allIndexes
        allCharts = [];
        allIndexes = [];
        allContainer = [];
        document.querySelectorAll("#chart-setting-container div.chart-order-li").forEach(function (v, index) {
            let input = v.querySelector("input");
            let chart = document.getElementById(input.id.replace('config-toggle-', ''));
            if (chart != null) {
                allCharts.push(chart);
                allContainer.push(v);
                allIndexes.push(index);
            }
        });
    }
    //根据charts order 渲染 config list 和 图表顺序
    function renderDomByOrder() {
        //反向
        let reverseChartsOrder = JSON.parse(JSON.stringify(chartsOrder)).reverse();
        reverseChartsOrder.forEach(function (v) {
            let _chart = document.getElementById(v),
                index = allCharts.indexOf(_chart);
            if (index < 0) {
                return true;
            }
            //改变图表顺序
            if (_main[0].children[0]) {
                _main[0].insertBefore(_chart, _main[0].children[0]);
            } else {
                _main[0].appendChild(_chart);
            };
            //改变config列表顺序
            if (_config[0].children[0]) {
                _config[0].insertBefore(allContainer[index], _config[0].children[0]);
            } else {
                _config[0].appendChild(allContainer[index]);
            }
        });
    }

    function listenDragCharts() {
        _config.find('.icon-drag-chart').each(function () {
            let _this = $(this), _container = _this.parent().parent(), _targetContainer;
            _this.myDrag({
                moveTarget: $("body"),
                start: function (e) {
                    e.preventDefault();
                    initDomArray();
                    // _main.addClass('dragging-chart');
                    _this.addClass('dragging');
                    _container.addClass('dragging');
                    startIndex = allContainer.indexOf(_container[0]);
                },
                move: function (e) {
                    e.preventDefault();
                    //限制offset
                    if ($("#chart-setting-container").offset()['top'] > (_this.offset()['top'] + 100) && e.myDragY < 0) {
                        return true;
                    };
                    let matrix = new Matrix(_container.css('transform'));
                    let newMatrix = matrix.multi(new Matrix(1, 0, 0, 1, 0, e.myDragY));
                    _container.css('transform', newMatrix.toString());
                    let _offsetTarget = $(allContainer[startIndex]);
                    let offset = _container.offset()['top'] - _offsetTarget.offset()['top'] + new Matrix(_offsetTarget.css('transform')).f;
                    if (offset > 0) {
                        targetIndex = startIndex + 1;
                    } else {
                        targetIndex = startIndex - 1;
                    };


                    targetIndex = allIndexes[targetIndex];

                    if (allContainer[targetIndex] == undefined || Math.abs(offset) < 30) {
                        return true;
                    }

                    _targetContainer = $(allContainer[targetIndex]);
                    let translateY = _offsetTarget.offset()['top'] - new Matrix(_offsetTarget.css('transform')).f
                        - _targetContainer.offset()['top'] + new Matrix(_targetContainer.css('transform')).f;

                    _targetContainer.css('transform', new Matrix(1, 0, 0, 1, 0, translateY).toString());

                    allIndexes[allIndexes.indexOf(targetIndex)] = allContainer.indexOf(_container[0]);;
                    allIndexes[startIndex] = targetIndex;

                    if (offset > 0) {
                        startIndex++;
                    } else {
                        startIndex--;
                    }

                },
                end: function () {
                    _this.removeClass('dragging');
                    allContainer.forEach(function (v) {
                        $(v).removeClass('dragging').css('transform', '');
                    });
                    //给DOM重新排序
                    let ids = [];
                    allIndexes.forEach(function (v) {
                        ids.push(allCharts[v].id);
                    });
                    //保存到本地
                    window.setStorage('charts-order', ids);
                    chartsOrder = ids;
                    renderDomByOrder();
                }
            });
            this.dragListen = true;
        });
    }

}


function noMoreConfigTip() {
    window.setStorage('alertConfig', false);
    $("#page-config-pointer div:eq(0)")[0].tipObj.hide();
}
//拖拽功能提示
function tipForDrag() {
    let storageName = 'alertConfig';
    let alertDrag = window.getStorage(storageName);
    if (alertDrag != undefined) {
        return true;
    }
    let content = $("<div> グラフ順番、表示/非表示、データ更新などの設定はこちら \
            <a href='###' style='text-decoration:underline;color:white !important' onclick='noMoreConfigTip()'>このヒントを表示しない</a>\
        </div>");
    let _container = $("<div></div>");
    let _target = $("#page-config-pointer div:eq(0)");
    _target[0].tipObj = _target.jTip(content, {
        inheritContainer: _container,
        parent: _target,
        theme: '',
        align: 'bottom',
        hideDelay: 500,
        showDelay: 500,
        onShow: function () {
            return window.getStorage(storageName) == undefined;
        },
        containerCss: function (css) {
            return {
                left: '',
                right: '2px',
                top: css.top + 10,
                borderColor: 'transparent',
                padding: '5px 7px',
                fontSize: '12px',
                width: '200px',
                background: 'rgb(88, 165, 182)',
            }
        },
        angleCss: function (css) {
            return {
                right: 8,
                left: '',
                borderBottomColor: 'rgb(88, 165, 182)',
            }
        }
    });
    setTimeout(function () {
        _target[0].tipObj.show().align();
    }, 1000);

}


//统一配置下载内容
//chart.exporting.menu.container = document.getElementById("tools");
var menuItem = [
    {
        "label": "...",
        "menu": [
            { "type": "png", "label": "PNG" },
            { "type": "jpg", "label": "JPG" },
        ],
    }];


var timeOutDelay = 30000;



/**
 * ajax获取图表数据
 */
function ajaxGetAllChartDatas() {
    RemoveVisbleHandler();
    let requestTypes = ['default', 'yearTop10'];
    ajaxGetChartDatas('default');
    let page = parseInt(window.formApp.computedForm.page);
    if (page == 2) {
        // ajaxGetChartDatas('yearTop10');
        //ajaxGetChartDatas('quaterTop10');
    }
}

function ajaxGetChartDatas(requestType) {
    var requestType = arguments.length > 0 ? arguments[0] : 'default';
    //对应的vue
    var chartIndexes = {
        'yearTop10': ['itemYearSales', 'itemQuaterSales'],
    };
    if (window.chartDataQueryRequest == undefined) {
        window.chartDataQueryRequest = {};
    } else {
        //終止前一次ajax請求
        if (window.chartDataQueryRequest[requestType] != undefined) {
            window.chartDataQueryRequest[requestType].abort();
        };
    };
    let charts = window.charts;
    window.formApp.syncComputedForm();
    switch (requestType) {
        case 'default':
            window.formApp.computedForm['dataType'] = undefined;
            let chartsExcept = [];
            for (var i in chartIndexes) {
                chartsExcept.concat(chartIndexes[i]);
            };
            for (var i in charts) {
                if (chartsExcept.indexOf(i) >= 0) {
                    continue;
                };
                processChart(charts[i]);
            }
            break;
        default:
            for (var i in chartIndexes[requestType]) {
                let key = chartIndexes[requestType][i];
                if (charts[key] == undefined) {
                    continue;
                }
                processChart(charts[key]);
            };
            window.formApp.computedForm['dataType'] = requestType;
            break;
    };
    function processChart(chart) {
        chart['dataLoaded'] = false;
        let container = $(chart.$el);
        if (container.children('charts').length > 0) {
            container = container.children('charts');
        }
        $(container).fadeIn();
    }
    var computeData = window.formApp.computedForm;
    var markets = window.formApp.computedForm.markets;
    var postCategories = Array();
    var postMakers = Array();
    for (var i in computeData.categories) {
        let category = {};
        category['cid'] = computeData.categories[i].cid;
        category['cname'] = computeData.categories[i].cname;
        category['market'] = computeData.categories[i].market;
        category['type'] = computeData.categories[i].type;
        category['key'] = computeData.categories[i].key;
        if (markets.indexOf(parseInt(category['market'])) >= 0 || parseInt(category['market']) == -1) {
            postCategories.push(category);
        }
    }
    for (var i in computeData.makers) {
        let maker = {};
        maker['makercd'] = computeData.makers[i].makercd;
        maker['makernm'] = computeData.makers[i].makernm;
        postMakers.push(maker);
    }
    postCategories.sort(function (a, b) {
        if (a.market == b.market) {
            return a.cid - b.cid;
        } else {
            return a.market - b.market;
        }
    });
    postMakers.sort(function (a, b) {
        return a.makercd - b.makercd;
    });
    var postChData = {
        categories: postCategories,
        makers: postMakers,
        dataType: computeData.dataType,
        salesOrNum: computeData.salesOrNum,
        dates: computeData.dates,
        markets: computeData.markets,
        shopType: computeData.shopType,
        page: computeData.page,
        ignoreSession: computeData.ignoreSession,
        reportid: computeData.reportid,
    }
    window.chartDataQueryRequest[requestType] = myAjax({
        url: '/statPro/report/chartDatas',
        //toadd: 条件data
        data: postChData,
        success: function (data) {
            if (data == null) {
                data = { data: [] };
            }
            let date = new Date(), delay = 700; //延迟delayms更新图表
            if (data.success == false) {
                jAlert(data.message);
                return true;
            }
            setTimeout(function () {
                successFunc(data.data);
            }, delay - date.getTime() + _params['pageLoadTime'].getTime());
        },
    });

    function successFunc(data) {
        if (data == undefined || data == null || data.length == 0) {
            jBottomAlert('<i class="text-bold ic ic-info-circle ic-scale"></i>&nbsp; レポートデータロード失敗、ページをリロードしてください。', { theme: 'danger', position: 'top', duration: 2000 });
            data = {
                data: [],
            };
        };
        let delay = 0; // delay * index ms的延迟
        let chartData = data;
        for (let i in chartData) {
            if (charts[i] == undefined) {
                continue;
            }
            charts[i].hasRendered = false;
            charts[i]['dataLoaded'] = true;
            charts[i].chartRendering = true;

            if (chartData[i]) {
                setTimeout(function () {
                    if (chartData[i].dataAttr) {
                        charts[i]['dataAttr'] = chartData[i].dataAttr;
                    };
                    if (chartData[i].datalist) {
                        charts[i]['datalist'] = chartData[i].datalist;
                    };
                }, delay * i);
            } else {
                if (!charts[i]['keepDataAttr']) {
                    charts[i]['dataAttr'] = [];
                };
                if (!charts[i]['keepDataList']) {
                    charts[i]['datalist'] = [];
                };
            }
        };
        setTimeout(function () {
            $('#caret-table').on('click', function () {
                let _type = window.formApp.computedForm.page;
                if ($(this).hasClass('ic-down-circle')) {
                    $(this).removeClass('ic-down-circle');
                    $(this).addClass('ic-up-circle');
                    $('#table-1-container').css('max-height', '');
                    $('#real-table-container').css('max-height', '');
                } else {
                    $(this).removeClass('ic-up-circle');
                    $(this).addClass('ic-down-circle');
                    if (_type == 2) {
                        $('#table-1-container').css('max-height', '600px');
                        $('#real-table-container').css('max-height', '500px');
                    } else {
                        $('#table-1-container').css('max-height', '400px');
                        $('#real-table-container').css('max-height', '300px');
                    }
                }
                //window.charts.table.align();
            });
            ChartIsVisibleHandler();
        }, 500);
    }
}

function toPoint(percent) {
    if (percent == undefined || percent == null) {
        return 0;
    }
    percent = '' + percent;
    var str = percent.replace(/[%\,]/g, "");
    //小數計算要保留兩位小數 存在誤差。
    str = parseInt(str * 100) / 10000;
    return str;
}

function toPercent(point) {
    if (point == null || point == 0 || point == undefined) {
        return 0;
    }
    var str = Number(point * 100).toFixed();
    str += "%";
    return str;
}

function RemoveVisbleHandler() {
    $('#table-download').hide();
    $('#table-xlsx-download').hide();
    $(window).off('scroll');
    //$(window).scrollTop(0);
    SideFormScrollHandler();
}

var checkScrollFlag = false;
//图表数据加载完以后的滚动监听
function ChartIsVisibleHandler() {
    $('#table-download').show();
    $('#table-xlsx-download').show();
    var _num = $("div[id^='Amchart-']").length;
    for (let i = 1; i <= _num; i++) {
        let vueName = $('#chart-' + i).data('vue');
        let _totop = $('#chart-' + i)[0].getBoundingClientRect().top;
        let _bottomToTop = $('#chart-' + i)[0].getBoundingClientRect().bottom;
        let _height = $(window).height();
        window.charts[vueName].chartRendering = true;
        if (_totop < _height && _bottomToTop > 0 && chartNeedRender.call(window.charts[vueName])) {
            window.charts[vueName].chartRendering = true;
            //这里是setTimeout的进阶用法
            setTimeout(function (vueName) {
                window.charts[vueName].render(true);
            }, i * 1000, vueName);
        }
    }
    $(window).on('scroll', function () {
        var _num = $("div[id^='Amchart-']").length;
        if (checkScrollFlag) {
            return;
        }
        checkScrollFlag = true;
        for (var i = 1; i <= _num; i++) {
            let vueName = $('#chart-' + i).data('vue');
            let _totop = $('#chart-' + i)[0].getBoundingClientRect().top;
            let _bottomToTop = $('#chart-' + i)[0].getBoundingClientRect().bottom;
            let _height = $(window).height();
            if (_totop < _height && _bottomToTop > 0 && chartNeedRender.call(window.charts[vueName])) {
                window.charts[vueName].chartRendering = true;
                window.charts[vueName].render(true);
            }
        }
        checkScrollFlag = false;
    });


}

//pareto图点击series后的handler
function paretoHitHandler(ev) {
    switch (parseInt(window.formApp.computedForm.page)) {
        //maker分析
        case 1:
            //添加一个maker到表单
            let formApp = window.formApp;
            let data = this.datalist[ev.target.dataItem.index];
            if (data.info) {
                let makersCopy = JSON.parse(JSON.stringify(formApp.makers));
                let allMakercds = makersCopy.map(function (v) { return parseInt(v.makercd); });
                if (allMakercds.indexOf(parseInt(data.info.makercd)) < 0) {
                    //如果不存在则添加这个maker 
                    data.info.makernm = (data.info.makernm != undefined ? data.info.makernm : data.info.makername);
                    makersCopy.push(Object.assign(
                        { fromReport: false },
                        data.info
                    ));
                };
                //只选中这个maker
                let checkedMakercdsCopy = JSON.parse(JSON.stringify([data.info.makercd]));
                let postData = {
                    makers: makersCopy,
                    checkedMakercds: checkedMakercdsCopy,
                    //新窗口的表单一律不存session
                    ignoreSession: 1,
                    //跳转到商品分析
                    page: 2,
                };
                $("#post-form textarea[name='json']").val(JSON.stringify(postData));
                $("#post-form").submit();
            }
            break;
    }
}

/**
 * 獲取一個maker的類型
 * 返回值 ： -1 0 1
 * -1 普通maker
 * 0 myMaker
 * 1 competitionMaker
 */
function getMakerType(makercd) {
    if (makercd == null || makercd == undefined || makercd == 0) {
        return -1;
    }
    let allMakers = window.formApp.allMakersFilter;
    let type = -1;
    allMakers.myMakers.forEach(function (v) {
        if (v.makercd == makercd) {
            type = 0;
            return false;
        }
    });
    allMakers.competitionMakers.forEach(function (v) {
        if (v.makercd == makercd) {
            type = 1;
            return false;
        }
    });

    return type;
}


/**
 * 检查这个图表是否需要渲染
 */
function chartNeedRender() {
    let isVisible = true, //判斷是否在显示范围内
        hasRendered = false, //是否已经渲染过一次了
        isClosed = false; //是否已经关闭这个图表了
    //判斷是否滾動到這個$el
    // let _el = $(this.$el) , _container = $("#main-container");
    // let _elTop = _el.offset()['top'] , _elHeight = _el.outerHeight(),
    //     _containerTop = _container.offset()['top'] , _containerHeight = _container.outerHeight();
    // if(_elTop > (_containerHeight + _containerTop) || (_elTop + _elHeight) < _containerTop ){
    //     isVisible = false;
    // };
    //判断是否已经生成过一次了
    hasRendered = this.hasRendered;

    isClosed = chartClosed.call(this);

    return !hasRendered && isVisible && !isClosed;
};

/**
 * 检查图表是否设置了关闭
 */
function chartClosed() {
    let parentId = $(this.$el).parent().parent().attr('id');
    let toggleCharts = window.getStorage('toggleCharts') ? window.getStorage('toggleCharts') : [];
    let isClosed = toggleCharts[parentId] == false;
    return isClosed;
}




/**
 * chart svg-inner-span mouseover時顯示全名
 */
function initChartsLabelTip() {
    $("#main-container").delegate("foreignObject .svg-inner-span", 'mouseover', function (e) {
        let _span = $(e.target);
        _span.parent().parent()[0].dispatchEvent(new Event('mouseover'));
    });
    $("#main-container").delegate('foreignObject', 'mouseover', chartLabelMouseoverHandler);
}

/**
 * chart AxisLabel mouseover时添加监听
 * @param {*} e ： mouseover event 
 * @param {*} g : AxisLabel 对应的 DOM
 */
function AxisLabelOverHandler(e, g) {
    let tspan = g.querySelector('tspan');
    if (tspan == null) {
        return;
    }
    setAttrs(tspan, {
        class: 'svg-inner-span',
        dataId: 'chart-container'
    });
    chartLabelMouseoverHandler({ target: tspan }, g);
    //解绑
    g.removeEventListener('mouseover', AxisLabelOverHandler);
    //标记成已经绑定过一次
    g.tipListen = true;
}



/**
 * chart svg-inner-span mouseover時顯示全名
 * mouse over event handler 
 * target : svg-inner-span or g > .. > svg-inner-span
 */
function chartLabelMouseoverHandler(e) {
    let _target = e.target;
    let _span, _chartContainer;
    if ($(_target).is('.svg-inner-span')) {
        _span = $(_target);
        _target = _target.parentNode.parentNode;
    } else {
        _span = $(_target).find('.svg-inner-span');
    };
    _chartContainer = document.getElementById($(_span).data('id'))

    if (_target.jTipObj != undefined || _span.length == 0 || _chartContainer == null) {
        return true;
    };
    let _tipContainer, _tipContent;
    if (_chartContainer.tipContainer == undefined) {
        _chartContainer.tipContainer = $("<div></div>");
        _chartContainer.tipContent = $("<div style='white-space:normal;padding:5px;min-width:60px;max-width:200px;\
            display:inline-block;text-align:center;'></span>");
    }
    _tipContainer = _chartContainer.tipContainer;
    _tipContent = _chartContainer.tipContent;

    let $chartContainer = $(_chartContainer);

    let getTipText = function () {
        return _span.data('text') ? _span.data('text') : _span.html();
    }

    _target.jTipObj = $(_target).jTip(_tipContent.html(getTipText()), {
        parent: $(_chartContainer),
        inheritContainer: _tipContainer,
        showDelay: 0,
        hideDelay: 500,
        mouseover: function (e, _dom) {
            //svg標簽不能使用addClass removeClass
            _dom.attr('class', 'hover');
            _tipContent.html(getTipText());
        },
        mouseout: function (e, _dom) {
            _dom.attr('class', '');
        },
        containerCss: function (css, _dom) {
            //用来计算offset的dom, svg foreignObject 的 offset 在缩放时取得的值不是预期的结果
            let offsetTarget = _span.parent();
            let left = Math.max(0,
                offsetTarget.offset()['left']
                - $chartContainer.offset()['left']
                - _tipContainer.outerWidth() / 2
                + Math.cos(Math.PI / 4) * offsetTarget[0].getBoundingClientRect()['width']
            );
            return {
                top: offsetTarget.offset()['top'] - $chartContainer.offset()['top'] - 20,
                left: left,
                borderColor: 'transparent',
                userSelect: 'text',
                fontFamily: "'ic'," + _params['fontFamily'],
            };
        }
    });
    _target.jTipObj.show();
};



