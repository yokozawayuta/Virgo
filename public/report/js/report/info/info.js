$(document).ready(function () {
    //驗證success
    if (window.formDatas.success == false) {
        jAlert(window.formDatas.message);
        return true;
    }
    //侧边form
    initFormVue();
    //獲取用戶類目分組數據
    ajaxGetCategoryGroups();

    //界面信息（表单概覽 + 面包屑）
    initFormInfoVue();

    //初始化侧边栏
    initSideFormList();

    //初始化日期選擇
    initSideFormDatePicker();

    // //滾動控制
    // indexScrollControll();


    //初始化charts vue实例 执行后:window.charts={pareto:vue instance,bubble:vue instance,....}, 内部调用ajaxGetAllChartDatas()获取图表数据
    initCharts();

    //初始化chart label:hover 的 tip提示
    initChartsLabelTip();

    chartAutoUpdateConfig();
    window.formApp.allRk = Array.from(Array(100), (v, k) => k + 1);
});

/**
 * 是否自动更新图表
 */
function chartAutoUpdateConfig() {
    let auto = window.getStorage('chart-auto-update', true);
    $("#auto-update-chart,#config-auto-update-chart").prop('checked', auto);
    $("#auto-update-chart,#config-auto-update-chart").on('change', function () {
        $("#auto-update-chart,#config-auto-update-chart").prop('checked', this.checked);
        window.setStorage('chart-auto-update', this.checked);
    });
}



/**
 * 側邊表單
 */
function initFormVue() {
    let formDatas = JSON.parse(JSON.stringify(window.formDatas));
    let computedForm = JSON.parse(JSON.stringify(formDatas));
    let statusDatas = {
        //数据加载是否完成
        dataLoaded: false,
        //是否正在检查表单
        formChecking: false,
        checkResult: { date: true, category: false },
        //动态form
        computedForm: computedForm,
        //用戶類目數據是否加載完成
        categoryGroupLoaded: false,
        //用户top20Maker数据是否加载完成
        topMakerLoaded: false,
    };

    let watch = {
        //監聽topMakers，變化時，將topMakers中選中的maker添加到makers中
        topMakers: function (v, oldv) {
            let oldAllMakers = oldv;
            let checkedMakercds = this.checkedMakercds;
            let checkedTopMakers = oldAllMakers.filter(function (v) {
                return v.isUserChecked == false && checkedMakercds.indexOf(parseInt(v.makercd)) >= 0;
            });
            // this.makers.push.apply( this.makers , checkedTopMakers);
            checkedTopMakers.forEach(function (v) {
                this.push(v);
            }, this.makers);
        },
    }
    let computed = {
        //選中的類目
        checkedCategories: function () {
            return this.categories.filter(function (v) {
                return datas.checkedCategoryKeys.indexOf(v.key) >= 0;
            });
        },
        //选中的maker
        checkedMakers: function () {
            return this.allMakers.filter(function (v) {
                return datas.checkedMakercds.indexOf(v.makercd) >= 0;
            });
        },
        //用户选择的maker 和 topMaker 合并的结果
        allMakers: function () {
            let allMakers = [], indexedMakers = {};
            for (var i in this.makers) {
                let maker = this.makers[i];
                maker.makercd = parseInt(maker.makercd);
                //topRank = 0 表示不属于topMakers
                maker.topRank = 0;
                // isUserChecked 表示 是否爲用戶選中的maker
                maker.isUserChecked = maker.isUserChecked == undefined ? true : maker.isUserChecked;
                // fromReport 表示 maker 是否是用戶生成報告時候勾選的
                maker.fromReport = (maker.fromReport == undefined || maker.fromReport == true || maker.fromReport == 'true') ? true : false;
                allMakers.push(maker);
                indexedMakers[maker.makercd] = allMakers.length - 1;
            };
            for (var i in Object.keys(this.topMakers)) {
                let maker = this.topMakers[i];
                //來自top20Maker 的 fromReport 全部標記為false
                maker.fromReport = false;
                maker.makercd = parseInt(maker.makercd);
                if (indexedMakers[maker.makercd] != undefined) {
                    let index = indexedMakers[maker.makercd];
                    allMakers[index].topRank = parseInt(i) + 1;
                } else {
                    maker.topRank = parseInt(i) + 1;
                    // isUserChecked 表示 是否爲用戶選中的maker
                    maker.isUserChecked = false;

                    allMakers.push(maker);
                    indexedMakers[maker.makercd] = allMakers.length - 1;
                }
            };
            //special makers
            for (var i = 0; i < this.specialMakers.length; i++) {
                let maker = this.specialMakers[i];
                maker.makercd = parseInt(maker.makercd);
                maker.isSpecial = 1;
                if (indexedMakers[maker.makercd] != undefined) {
                    continue;
                };
                allMakers.push(maker);
                indexedMakers[maker.makercd] = allMakers.length - 1;
            }
            return allMakers;
        },
        allMakersFilter: function () {
            let allMakers = this.allMakers;
            let allMakersFilter = {
                //我的maker
                'myMakers': [],
                //競爭maker
                'competitionMakers': [],
                //top20maker (去重)
                'topMakers': [],
                //special maker
                'specialMakers': [],
            };
            allMakers.map(function (v) {
                if (v.isSpecial) {
                    allMakersFilter.specialMakers.push(v);
                } else if (v.fromReport && (v.type == undefined || v.type == 0)) {
                    allMakersFilter.myMakers.push(v);
                } else if (v.type == 1) {
                    allMakersFilter.competitionMakers.push(v);
                } else {
                    allMakersFilter.topMakers.push(v);
                }
            });
            return allMakersFilter;
        },
        //监听表单部分属性的变化 = > 刷新maker
        makerFormChangeHandler: function () {
            let obj = {
                //sales or num
                salesOrNum: this.computedForm.salesOrNum,
                //日期
                dates: this.computedForm.dates,
                //市场
                markets: this.computedForm.markets,
                shopType: this.computedForm.shopType,
                checkedCategories: this.checkedCategories,
            }
            let json = JSON.stringify(obj);
            if (this.getTopMakerTimeFunc != undefined) {
                clearTimeout(this.getTopMakerTimeFunc);
            };
            this.getTopMakerTimeFunc = setTimeout(function () {
                ajaxGetTop20Maker();
            }, 500);
            return json;
        },
        //监听表单部分属性变化 => 更新图表
        chartFormChangeHandler: function () {
            let _svgContainer = $("#update-chart-alert");
            let delay = 3000;
            let obj = {
                //sales or num
                salesOrNum: this.computedForm.salesOrNum,
                //日期
                dates: this.computedForm.dates,
                //市场
                markets: this.computedForm.markets,
                shopType: this.computedForm.shopType,
                checkedCategories: this.checkedCategories,
                checkedMakercds: this.checkedMakercds,
                // checkedRk:this.checkedRk,
                //触发器
                trigger: this.formChangeTrigger,
            };
            let json = JSON.stringify(obj);
            _svgContainer.hide();
            clearTimeout(this.updateChartFunc);
            //判斷是否正在選擇日期
            let _input = $("#side-form-list input[name='startDate']:focus,#side-form-list input[name='endDate']:focus");
            //查看是否需要自动更新
            if (!$("#auto-update-chart").is(":checked")  //关闭了自动更新
                || _input.length > 0        //正在选日期
            ) {
                return true;
            };
            setTimeout(function () {
                //第一次不刷新
                if (window.formApp.updateChartFunc == undefined) {
                    window.formApp.updateChartFunc = 1;
                } else {
                    _svgContainer.show();
                    window.formApp.updateChartFunc = setTimeout(function () {
                        if (!$("#auto-update-chart").is(":checked")) {
                            _svgContainer.hide();
                            return true;
                        };
                        window.formApp.formSubmit(undefined);
                    }, delay);
                }
            });
            return json;
        },
        //2020.10.26监听商品筛选的变化 => reRender图表，不刷新数据
        chartRkCheckHandler: function () {
            let _svgContainer = $("#update-chart-alert");
            let delay = 3000;
            let obj = {
                checkedRk: this.checkedRk,
                //rk4ComputedCharts:this.rk4ComputedCharts,
                //trigger:this.rkChangeTrigger,
            };
            let json = JSON.stringify(obj);
            _svgContainer.hide();
            this.rkNeedRefresh = false;
            if (this.refreshChartFunc != undefined) {
                clearTimeout(this.refreshChartFunc);
            };
            //查看是否需要自动更新
            if (!$("#auto-update-chart").is(":checked")  //关闭了自动更新
            ) {
                return true;
            };
            setTimeout(function () {
                //第一次不刷新
                if (window.formApp.refreshChartFunc == undefined) {
                    window.formApp.refreshChartFunc = 1;
                } else {
                    _svgContainer.show();
                    window.formApp.refreshChartFunc = setTimeout(function () {
                        if (!$("#auto-update-chart").is(":checked")) {
                            _svgContainer.hide();
                            return true;
                        };
                        $(window).scrollTop(0);
                        window.formApp.rkNeedRefresh = true;
                        _svgContainer.hide();
                    }, delay);
                }
            });
            return json;
        },
    };

    let datas = {
        //需要分析的是 销售额（默认 value = 0）还是销量（value = 1）
        salesOrNum: 0,
        formChangeTrigger: 0, //用来触发 chartFormChangeHandler
        //rkChangeTrigger: 0, //用来触发chartRKCheckHandler
        rkNeedRefresh: false,
        marketNames: ['rakuten', 'yahoo', 'amazon'],
        pageNames: ['ジャンル分析', 'メーカー分析', '商品分析'],
        //類目分組數據
        categoryGroups: [],
        //正在查看的類目
        viewingCategory: {},
        //checkType:0,
        checkedRk: Array.from(Array(100), (v, k) => k + 1),
        //rk4ComputedCharts:Array.from(Array(18), (v,k) =>k +1 ),
        synchronization: false
    };
    Object.assign(datas, formDatas);
    Object.assign(datas, statusDatas);
    //给每个category 的 key 加上市场 防止重复cid
    for (var i in formDatas.categories) {
        formDatas.categories[i]['key'] += ('-' + formDatas.categories[i]['market']);
    };
    //设置选中的类目， 默认全选
    datas.checkedCategoryKeys = formDatas.checkedCategoryKeys != undefined
        ? formDatas.checkedCategoryKeys
        : formDatas.categories.map(function (v) { return v.key; });
    datas.checkedMakercds = formDatas.checkedMakercds != undefined
        ? formDatas.checkedMakercds.map(function (v) { return parseInt(v); })
        //未设置checkedMakercds 时则默认选中全部maker,除非maker.checked == false;
        : formDatas.makers.filter(function (v) { return v.checked != false; }).map(function (v) { return v.makercd; });
    datas.computedForm.markets = formDatas.checkedMarkets ? formDatas.checkedMarkets : formDatas.markets;


    //设置是否跳过更新session 1表示不更新
    datas.computedForm.ignoreSession = formDatas.ignoreSession == undefined ? 0 : parseInt(formDatas.ignoreSession);

    let methods = {
        /**
         * 日期input focus
         */
        dateInputFocus: function ($event) {
            let _input = $event.target;
            //判断是否是js调用的focus 
            //2020/12/02:火狐不支持sourceCapabilities属性(safari未知) 所以不能区分datepicker的focus与click(js调用的focus)
            if (window.getExplorer() != 'Firefox' && window.getExplorer() != 'Safari') {
                if ($event.sourceCapabilities == null) {
                    return true;
                }
                _input.oldDateValue = _input.value;
            } else {
                //解决方法，锁
                if (_input.dateFocusLock == -1 || _input.dateFocusLock == undefined) {
                    _input.oldDateValue = _input.value;
                    _input.dateFocusLock = 1;
                } else {
                    return true;
                }
            }

        },
        /**
         * 日期input blur
         */
        dateInputBlur: function ($event) {
            let _input = $event.target;
            if (_input.oldDateValue == undefined || _input.oldDateValue == _input.value) {
                return true;
            };
            //触发 chartFormChangeHandler
            setTimeout(function () {
                window.formApp.formChangeTrigger++;
                //重置锁
                if (window.getExplorer() == 'Firefox' || window.getExplorer() == 'Safari') {
                    _input.dateFocusLock = -1;
                }
            });
        },
        //onlyShowName : 只显示该类目自己的名字
        getCategoryHtml: function (category, textBold, onlyShowName) {
            var onlyShowName = arguments.length < 3 ? false : arguments[2];
            var textBold = arguments.length > 1 ? arguments[1] : true;
            if (category.cname_chain == undefined) {
                category.cname_chain = [category.cname];
            }
            if (category.cname_chain_html != undefined) {
                return category.cname_chain_html;
            }
            //類目組
            if (category.type == 1) {
                return "<i class='icon-group margin-horizon'></i>" + "<span class='text-bold'>" + category.cname + "</span>";
            }
            //对string做html转义
            let chain = onlyShowName ? [htmlEncode(category.cname)] : JSON.parse(JSON.stringify(category.cname_chain)).map(function (v, index) {
                return htmlEncode(v);
            });
            let length = chain.length;
            if (textBold) {
                chain[length - 1] = "<span class='text-bold'>" + chain[length - 1] + "</span>";
            };
            let html = "<i class='"
                + "icon-" + ['rakuten', 'yahoo', 'amazon'][parseInt(category.market)] + "-sm'></i>"
                + chain.join("<i class='ic ic-right'></i>");
            return html;
        },
        //全選 type=0 全不選 type=0
        checkAllCategories: function (type, $event) {
            $event.stopPropagation();
            switch (type) {
                case 0:
                    this.categories.map(function (v) {
                        if (formApp.checkedCategoryKeys.indexOf(v.key) < 0) {
                            formApp.checkedCategoryKeys.push(v.key);
                        }
                    });
                    break;
                case 1:
                    this.checkedCategoryKeys = [];
                    break;
            }
        },
        //全選 type=0 全不選 type=0
        checkAllMakers: function (type, $event) {
            $event.stopPropagation();
            switch (type) {
                case 0:
                    this.allMakers.map(function (v) {
                        if (this.checkedMakercds.indexOf(v.makercd) < 0) {
                            this.checkedMakercds.push(v.makercd);
                        };
                    }, this);
                    break;
                case 1:
                    this.checkedMakercds = [];
                    break;
            }

        },
        checkAllRk: function (type, $event) {
            $event.stopPropagation();
            switch (type) {
                case 0:
                    // if(this.checkType){
                    //    jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;大量のデータ,お待ちください',{theme:'success',position:'top',duration:15000});
                    //     window.formApp.allRk.map(function(v){
                    //         if( formApp.rk4ComputedCharts.indexOf(v) < 0 ){
                    //             formApp.rk4ComputedCharts.push(v);
                    //         };
                    //     });
                    // }else{
                    window.formApp.allRk.map(function (v) {
                        if (formApp.checkedRk.indexOf(v) < 0) {
                            formApp.checkedRk.push(v);
                        };
                    });
                    // }
                    break;
                case 1:
                    // if(this.checkType){
                    //     formApp.rk4ComputedCharts = [];
                    // }else{
                    formApp.checkedRk = [];
                    // }
                    break;
            }
        },
        addDate: function () {
            //限制date數目
            if (this.computedForm.dates.length >= this.datesLimit) {
                return true;
            };
            //将当前时间拆成两份;
            let startDate = new Date(this.computedForm.dates[0]['startDate']),
                endDate = new Date(this.computedForm.dates[0]['endDate']);
            let format = 'yyyy-mm';
            let newStart, newEnd;
            if (startDate.Format() != endDate.Format()) {
                if (startDate.getTime() > endDate.getTime()) {
                    let temp = startDate.getTime();
                    startDate = new Date(endDate.getTime());
                    endDate = new Date(temp);
                }
                let monthGap = (endDate.getFullYear() - startDate.getFullYear()) * 12 + endDate.getMonth() - startDate.getMonth();
                let month = Math.floor(monthGap) / 2;
                this.computedForm.dates[0]['startDate'] = startDate.Format(format);
                this.computedForm.dates[0]['endDate'] = new Date(startDate.getFullYear(), startDate.getMonth() + month, 1).Format(format);
                newStart = new Date(startDate.getFullYear(), startDate.getMonth() + month + 1, 1).Format(format);
                newEnd = endDate.Format(format);
            } else {
                newStart = startDate.Format(format);
                newEnd = endDate.Format(format);
            }

            this.computedForm.dates.push({
                startDate: newStart,
                endDate: newEnd,
            });
            setTimeout(function () {
                window.initSideFormDatePicker();
            });
        },
        deleteDate: function (index) {
            if (this.computedForm.dates.length == 1) {
                jBottomAlert("対象期間を一個以上設定してください。", { theme: 'danger', position: 'topLeft' });
                return true;
            }
            this.computedForm.dates.splice(index, 1);
        },
        //是否為唯一選中的market
        marketIsOnly: function (market) {
            let singleFlag = this.computedForm.markets.length == 1 && this.computedForm.markets.indexOf(market) == 0;
            return singleFlag;
        },
        //是否為唯一選中的category
        categoryIsOnly: function (category) {
            let isChecked = false;
            for (var i in this.checkedCategories) {
                if (this.checkedCategories[i]['key'] == category.key) {
                    isChecked = true;
                    break;
                }
            };
            return isChecked && this.getCheckedCategoriesLength() == 1;
        },
        //是否为唯一选中的maker
        makerIsOnly: function (maker) {
            let isChecked = this.checkedMakercds.indexOf(maker.makercd) >= 0;
            return isChecked && this.checkedMakers.length == 1;
        },
        //获得有效的选中类目（选中了类目和市场）的数目
        getCheckedCategoriesLength: function () {
            return this.checkedCategories.filter(function (v) {
                return computedForm.markets.indexOf(parseInt(v.market)) >= 0 || parseInt(v.type) == 1;
            }).length;
        },
        //market label click
        marketClick: function ($event, market) {
            market = parseInt(market);
            //至少有一個不是這個市場的類目或類目組被選中
            let categoryChecked = false;
            if (this.marketIsOnly(market)) {
                jBottomAlert("対象モールを一個以上設定してください。", { theme: 'danger', position: 'topLeft' });
                $event.preventDefault();
                return true;
            };
            //如果是選中事件，則不用判斷其他市場類目是否選擇
            if (this.computedForm.markets.indexOf(market) < 0) {
                return true;
            }
            //未選擇其他市場的類目
            this.checkedCategories.forEach(function (v) {
                if (parseInt(v.market) != market || parseInt(v.type) != 0) {
                    categoryChecked = true;
                    return false;
                }
            }, this);
            if (!categoryChecked) {
                let markets = this.computedForm.markets.map(function (v) {
                    return v == market ? '' : this.marketNames[v];
                }, this);
                jBottomAlert("ジャンルを一個以上設定してください。", { theme: 'danger', position: 'topLeft' });
                return true;
            }
        },
        //market label click
        categoryClick: function (category) {
            if (this.categoryIsOnly(category)) {
                jBottomAlert("ジャンルを一個以上設定してください。", { theme: 'danger', position: 'bottomLeft' });
            };
        },
        //提示這個maker來自report
        reportMakerTip: function ($event) {
            if ($event.currentTarget != $event.target) {
                return true;
            };
            let _target = $event.target;
            if (_target.jTipContainer != undefined) {
                return true;
            }
            let _tipContent, _tipContainer;
            if (this.makerTipContent == undefined) {
                this.makerTipContent = $("<span>ベンチマークするメーカーから追加されてます。</span>");
                this.makerTipContainer = $("<div></div>");
            };
            _tipContent = this.makerTipContent;
            _tipContainer = this.makerTipContainer;

            $(_target).jTip(_tipContent, {
                inheritContainer: _tipContainer,
                parent: $("#maker-list"),
                hideDelay: 200,
                showDelay: 200,
                containerCss: function (css, _dom) {
                    return {
                        borderColor: 'transparent',
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                        padding: '5px',
                        left: _dom.offset()['left'] - $("#maker-list").offset()['left'] - _tipContainer.outerWidth() + _dom.outerWidth() + 5,
                    };
                },
                angleCss: function (css, _dom) {
                    return {
                        left: 'unset',
                        right: '6px',
                        borderWidth: '5px',
                    }
                }
            }).show();
        },
        //category 標籤 mouseover 顯示類目信息
        categoryLabelMouseover: function (category, $event) {
            if ($event.currentTarget != $event.target) {
                return true;
            }
            this.viewingCategory = category;
            let group = {};
            let _target = $event.currentTarget;
            if (category.groupInfo != undefined && Object.keys(category.groupInfo).length > 0) {
                return true;
            }
            //查詢分組信息
            for (var i in this.categoryGroups) {
                if (parseInt(this.categoryGroups[i].id) == parseInt(category.cid)) {
                    group = this.categoryGroups[i];
                    break;
                };
            };
            this.viewingCategory.groupInfo = group;
            //添加jTip插件
            var tipContainer = (this.tipContainer == undefined ? $("<div></div>") : this.tipContainer);
            var tipContent = (this.tipContent == undefined ? $("#category-info-viewer") : this.tipContent);
            this.tipContainer = tipContainer;
            this.tipContent = tipContent;

            if (_target.tipObject != undefined) {
                return true;
            };
            let _parent = $("#category-list");

            _target.tipObject = $(_target).jTip(tipContent, {
                parent: _parent,
                inheritContainer: tipContainer,
                showDelay: 1000,
                hideDelay: 200,
                containerCss: function (css, _dom) {
                    return {
                        opacity: 0.9,
                        width: 'calc(100% - 10px)',
                        top: _dom.offset()['top'] - _parent.offset()['top'] - 12,
                        left: 5,
                        backgroundColor: 'rgba(121, 125, 129, 1)',
                        border: 'none',
                    }
                },
                angleCss: function (css, _dom) {
                    return {
                        borderColor: 'rgba(121, 125, 129, 1) transparent transparent transparent',
                        left: _dom.offset()['left'] - _parent.offset()['left'] + _dom.outerWidth() / 2 - 8,
                    }
                }
            });

            _target.tipObject.show();
        },
        //点击maker
        makerClick: function (maker) {
            if (this.makerIsOnly(maker)) {
                jBottomAlert("メーカーを一個以上設定してください。", { theme: 'danger', position: 'bottomLeft' });
            }
        },
        //vue過度效果
        dateLeave: function (el, done) {
            let _el = $(el);
            _el.mySlideUp({
                time: 500,
            });
            setTimeout(function () {
                done();
            }, 500);
        },
        //更新圖表
        formSubmit: function (alertPosition, needSync) {
            clearTimeout(this.updateChartFunc);
            clearTimeout(this.refreshChartFunc);
            $('#caret-table').off('click');
            var needSync = arguments.length > 1 ? arguments[1] : true;
            if (needSync) {
                this.syncComputedForm();
            }
            var alertPosition = arguments.length > 0 ? arguments[0] : undefined;
            let result = this.checkForm();
            if (!result.flag) {
                jBottomAlert(result.msg, { theme: 'danger', position: alertPosition ? alertPosition : 'bottomLeft' });
                return true;
            };
            this.formChecking = false;
            window.updateInfoApp({
                computedForm: this.computedForm,
                checkedCategories: this.checkedCategories,
                checkedMakers: this.checkedMakers,
            });
            // return  ;
            $("#update-chart-alert").hide();
            ajaxGetAllChartDatas();
        },
        //更新computed form
        syncComputedForm: function () {
            this.computedForm.categories = this.checkedCategories;
            //设置选中的maker
            this.computedForm.makers = JSON.parse(JSON.stringify(this.checkedMakers));
            //設置page
            this.computedForm.page = window.infoApp ? window.infoApp.page : this.page;
            //传给后台不包含top20Maker的全部的makers
            this.computedForm.allMakersExceptTop20 = this.allMakers.filter(function (v) {
                return this.checkedMakercds.indexOf(v.makercd) >= 0 || v.isUserChecked;
            }, this);
        },
        //检查表单格式
        checkForm: function () {
            let flag = true, msg = '';
            this.formChecking = true;
            for (var i in this.checkResult) {
                this.checkResult[i] = true;
            };
            //檢查日期
            let arr = [];
            for (var i in this.computedForm.dates) {
                let date = this.computedForm.dates[i];
                //檢查重複日期
                if (arr.indexOf(date.startDate + date.endDate) >= 0) {
                    this.checkResult.date = false;
                    flag = false;
                    msg = 'レポート設定を再度確認してください。';
                    break;
                }
                //檢查開始結束日期的大小
                if (date.startDate.toDate().getTime() > date.endDate.toDate().getTime()) {
                    flag = false;
                    this.checkResult.date = false;
                    msg = 'レポート設定を再度確認してください。';
                    break;
                }
                arr.push(date.startDate + date.endDate);
            };
            //檢查是否選中了類目
            if (this.getCheckedCategoriesLength() == 0) {
                flag = false;
                this.checkResult.category = false;
                msg = 'ジャンルを一個以上設定してください。';
            }
            return { flag: flag, msg: msg };
        }
    };


    Object.assign(window, {
        formApp: new Vue({
            el: "#info-form",
            data: datas,
            methods: methods,
            computed: computed,
            watch: watch,
        }),
        //更新computed form
        updateComputedForm: function (obj) {
            Object.assign(computedForm, obj);
        }
    });

    SideFormScrollHandler();
}


function SideFormScrollHandler() {
    $(window).on('scroll', function () {
        let _top = $('#wrap')[0].getBoundingClientRect().top;
        requestAnimationFrame(function () {
            if (_top == 0) {
                $('#side-form-list').css('margin-top', '50px');
                $('#page-config').css('margin-top', '50px');
            }
            if (_top < 0 && _top > -100) {
                $('#side-form-list').css('margin-top', 100 + _top + 'px');
                $('#page-config').css('margin-top', 100 + _top + 'px');
            }
            if (_top <= -100) {
                $('#side-form-list').css('margin-top', '0px');
                $('#page-config').css('margin-top', '0px');
            }
        })
    });
}

/**
 * 界面信息展示
 */
function initFormInfoVue() {
    let computedForm = JSON.parse(JSON.stringify(window.formApp.computedForm));
    let checkedCategories = JSON.parse(JSON.stringify(window.formApp.checkedCategories))
    let checkedMakers = JSON.parse(JSON.stringify(window.formApp.checkedMakers))

    let datas = {
        computedForm: computedForm,
        checkedCategories: checkedCategories,
        checkedMakers: checkedMakers,
        page: window.formApp.page,
        marketNames: ['rakuten', 'yahoo', 'amazon'],
        //是否收起条件概览
        collapseResult: false,
        // collapseResult: window.getStorage('collapse-form-result') != undefined && window.getStorage('collapse-form-result')==true,
    };
    let methods = {
        //提交表單更新圖表
        formSubmit: function () {
            (window.formApp.formSubmit)();
        },
        //vue過度效果
        categoryLeave: function (el, done) {
            let _container = $(el).parent(), _el = $(el);
            _el.css({
                top: _el.offset()['top'] - _container.offset()['top'],
                left: _el.offset()['left'] - _container.offset()['left'],
                position: 'absolute',
                marginLeft: '0',
                marginBottom: '0',
            });
            setTimeout(function () {
                done();
            }, 500);
        },
        //展開收起form-result-container
        toggleResult: function () {
            $("#form-result-container").mySlideUp({
                afterSlide: function () {
                    window.setStorage('collapse-form-result', !$("#form-result-container").is(":visible"));
                }
            });
        },
        //比较字段变更
        pageChange: function () {
            window.formApp.formSubmit('top');
        },
        //刪除日期
        deleteDate: function (index) {
            window.formApp.deleteDate(index);
        },
        //刪除市場
        deleteMarket: function (market) {
            $("label[for='market-" + market + "']").click();
        },
        //刪除類目
        deleteCategory: function (category) {
            $("label[for='category-" + category.key + "']").click();
        },
        //刪除maker
        deleteMaker: function (maker) {
            $("label[for='maker-" + maker.makercd + "']").click();
        },
    };
    let watch = {
        salesOrNumChange: function () {
            let flag = this.computedForm.salesOrNum;
            let arr1 = parseInt(flag) == 1 ? '売上' : '販売数';
            let arr2 = parseInt(flag) == 1 ? '販売数' : '売上';
            $("#chart-container .chart-title").each(function () {
                this.innerHTML = this.innerHTML.replace(arr1, arr2);
            });
            $("#chart-setting-container .chart-config-list .chart-config-label").each(function () {
                this.innerHTML = this.innerHTML.replace(arr1, arr2);
            });
        },
    };
    let computed = {
        salesOrNumChange: function () {
            return this.computedForm.salesOrNum;
        },
        // computedForm:function(){
        //     return window.formApp.computedForm;
        // },
        // checkedCategories:function(){
        //     return window.formApp.checkedCategories;
        // },
        // checkedMakers:function(){
        //     return window.formApp.checkedMakers;
        // }
        //需要顯示的用戶選中的類目
        visibleCheckedCategories: function () {
            return this.checkedCategories.filter(function (v) {
                return parseInt(v.type) == 1 || this.computedForm.markets.indexOf(parseInt(v.market)) >= 0;
            }, this);
        }
    };
    Object.assign(window, {
        infoApp: new Vue({
            el: '#form-info',
            data: datas,
            methods: methods,
            computed: computed,
            watch: watch,
        }),
        updateInfoApp: function (obj) {
            var obj = JSON.parse(JSON.stringify(obj));
            Object.assign(window.infoApp, obj);
        }
    });



}






/**
 * window 滚动控制
 */
function indexScrollControll() {
    let _window = $(window), _main = $("#main"),
        timeFunc, timeGap = 400;
    _window.on('scroll', function () {
        if (timeFunc != undefined) {
            clearTimeout(timeFunc);
        }
        timeFunc = setTimeout(controllScroll, timeGap);
    });

    function controllScroll() {
        let offset = parseInt(_main.offset()['top']), scrollTop = parseInt(_window.scrollTop());
        if (Math.abs(offset - scrollTop) < (offset * 2 / 3)) {
            _window.scrollTop(offset);
        }
    }

}






/**
 * 初始化侧边表单列表
 * firefox edge ie 添加滾動插件
 */
function initSideFormList() {
    let _window = $(window);
    let _sideList = $("#side-form-list");
    if (_sideList.length == 0) {
        return true;
    }
    let top = _sideList.offset()['top'];
    let _ul = _sideList.children('#info-form');
    if ($.inArray(_params['explorer'], ['Chrome', 'Safari', 'Firefox']) == -1 && _params['isPc']) {
        initScroll();
    }
    if (window.getExplorer() == 'Firefox' || window.getExplorer() == 'Safari') {
        $('#info-form').css('overflow-x', 'hidden');
    }
    if (!_params['isPc']) {
        _sideList.addClass('collapse-horizon');
    } else {
        _sideList.removeClass('collapse-horizon');
    }

    onScrollHandler();
    bindListen();

    //讀取是否收起//展開side-list
    let storageName = 'collapse-side-form-list' + window.location.pathname,
        collapse = window.getStorage(storageName);
    if (collapse != undefined && collapse == 'true') {
        _sideList.addClass('collapse-horizon');
    }


    _sideList.css('visibility', 'visible');
    $("#main-container").css('visibility', 'visible').addClass('animation-active');;

    function bindListen() {
        _window.on('scroll', function () {
            onScrollHandler();
        });
        //收起展开侧边栏
        _sideList.find('button.btn-remove-side-form-list').on('click', function () {
            toggleSideFormList();
            setTimeout(function () {
                _window[0].dispatchEvent(new Event('scroll'));
            }, 500);
            setTimeout(function () {
                window.charts.table.align();
            }, 3000)
        });
        $("#chartsToTop").on('click', function () {
            $("#main-container").scrollTop(0);
            $(window).scrollTop(0);
        });
        $('#side-scroll-bottom').on('click', function () {
            $('#info-form').scrollTop(1200);
        });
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
    }

    var handlerTimeFunc;
    function onScrollHandler() {
        clearTimeout(handlerTimeFunc);
        handlerTimeFunc = setTimeout(function () {
            if (_window.scrollTop() >= top && !_sideList.hasClass('position-fixed')) {
                $("#page-config").addClass('position-fixed');
                _sideList.addClass('position-fixed');
            } else if (_window.scrollTop() < top && _sideList.hasClass('position-fixed')) {
                $("#page-config").removeClass('position-fixed');
                _sideList.removeClass('position-fixed');
            }
        });
    }

    function initScroll() {
        //源码: myScroll.js $.fn.addScroll=function(){...};
        _ul.css({ 'overflow-y': 'hidden', 'padding-bottom': '0px' }).addScroll({
            x: false,
            y: {
                'maxHeight': 'calc(100% - 200px)',
                fixHeight: false,
                onScroll: function (data) {
                },
                observe: true,
                scrollTopButton: true,
                showScrollTopButton: true,
                toTopRaf: true,
            },
            common: {
                observe: true, //自動監聽DOM 變化
            }
        });
    };

    /**
     * 側邊欄的展開/收起
     */
    window.toggleSideFormList = function () {
        _sideList.toggleClass('collapse-horizon');
        window.setStorage(storageName, _sideList.hasClass('collapse-horizon').toString());
    };
}



/**
 * 日期選擇
 */
function initSideFormDatePicker() {
    //添加datepicker 插件
    window.formApp.computedForm.dates.map(function (v, index) {
        $("#form-date-container-" + index).find("input[type='text']").each(function () {
            if ($(this).hasClass('add-date-picker')) {
                return true;
            };
            $(this).addClass('add-date-picker').myDatePicker({
                view: 1,
                parent: $(this).parent(),
                startDate: window.formApp.startDate,
                endDate: window.formApp.endDate,
            });
        });
    });
}

/**
 * 用戶類目分組數據獲取
 */
function ajaxGetCategoryGroups() {

    myAjax({
        url: '/statPro/report/apidatas',
        data: {
            method: 'GET',
            controller: 'reports',
            get: {
                type: 'categorygroup'
            },
        },
        success: function (data) {
            if (data != null && data.success) {
                window.formApp.categoryGroups = data.data;
            } else {
                jBottomAlert('<i class="text-bold ic-info-circle ic ic-scale"></i>&nbsp;ジャンルデータロード失敗、ページをリロードしてください。', { theme: 'danger', duration: 10000, position: 'top' });
            }
            window.formApp.categoryGroupLoaded = true;
        },
        error: function (data) {
            window.formApp.categoryGroupLoaded = true;
        }
    });
}


function ajaxGetTop20Maker() {

    //更新computedForm
    window.formApp.syncComputedForm();
    let form = window.formApp.computedForm;
    form.reportid = parseInt(form.reportid);
    window.formApp.topMakerLoaded = false;

    //計數防止重複生成topMaker
    if (window.getTopMakerCount == undefined) {
        window.getTopMakerCount = 0;
    } else {
        //終止前一次ajax請求
        window.prevTopMakerQuery.abort();
    }
    window.getTopMakerCount++;

    let count = window.getTopMakerCount;
    window.prevTopMakerQuery = myAjax({
        url: "/statPro/report/apidatas",
        data: {
            controller: "reports-data/top20maker",
            mid: false,
            post: form,
            method: 'post',
        },
        success: function (data) {
            if (window.getTopMakerCount != count) {
                return true;
            }
            if (data && data.success) {
                window.formApp.topMakers = data.data;
            } else if (window.hasAlertMakerFail == undefined || window.hasAlertMakerFail < 10) {
                window.hasAlertMakerFail = window.hasAlertMakerFail == undefined ? 0 : window.hasAlertMakerFail;
                jBottomAlert('<i class="text-bold ic-info-circle ic ic-scale"></i>&nbsp;メーカーデータロード失敗、ページをリロードしてください。', { theme: 'danger', position: 'top', duration: 5000 });
                window.hasAlertMakerFail++;
            }
            window.formApp.topMakerLoaded = true;
        }
    });

}


// 重置表单
function formReset() {
    jConfirm('フォーム内容をリセットしますか?', {
        confirmText: 'リセット',
        onClose: function (r) {
            if (r) {
                window.location.href = window.location.href.replace('info', 'resetSession');
            };
        },
        panelCss: {
            marginBottom: 200
        }
    });
}

function numFormat(num) {
    if (!num) {
        return num;
    }
    var c = (num.toString().indexOf('.') !== -1) ? num.toLocaleString() : num.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,');
    return c;
}


//前端数据下载
function downloadCsv(header, body, ElementID) {
    body.unshift(header);  // 添加表头
    // 处理数据为csv的格式
    let csvString = "";
    body.map(item => {
        Object.keys(header).map(key => {
            let value = item[key]
            csvString += value + ','
        });
        csvString += '\r\n';
    })
    // 保存为csv文件并添加下载按钮
    csvString = "data:application/csv," + encodeURIComponent(csvString);
    let btn = $('#' + ElementID)[0];
    btn.setAttribute("href", csvString);
    btn.setAttribute("download", "統計表.csv");
}


//xlsx下载
function tableXlsxDownload() {
    var aoa = window.charts.table.xlsxArr;
    var sheet = XLSX.utils.aoa_to_sheet(aoa);
    var reportName = window.formApp.name;
    var dates = window.formApp.dates;
    var startDate = "";
    var endDate = "";
    for (let i = 0; i < dates.length; i++) {
        if (dates[i].startDate < startDate || startDate === '') {
            startDate = dates[i].startDate;
        }
        if (dates[i].endDate > endDate || endDate === '') {
            endDate = dates[i].endDate;
        }
    }
    startDate = startDate.substring(2, 4) + "年" + startDate.substring(5) + "月";
    endDate = endDate.substring(2, 4) + "年" + endDate.substring(5) + "月";
    var tableName = reportName + "_" + startDate + "_" + endDate + "_ジャンル別_期間月別_統計表.xlsx";
    //表头单元格合并
    /* if(window.infoApp.computedForm.dates.length>1){
        sheet['!merges'] = window.charts.table.mergeArr; 
    } */
    let nArr = ['ジャンル', 'メーカー', '商品'];
    let page = window.infoApp.page;
    let sheetname = nArr[page] + "_" + startDate + "_" + endDate + "_期間累計_統計表";
    openDownloadDialog(sheet2blob(sheet, sheetname), tableName);
}


function openDownloadDialog(url, saveName) {
    if (typeof url == 'object' && url instanceof Blob) {
        url = URL.createObjectURL(url); // 创建blob地址
    }
    var aLink = document.createElement('a');
    aLink.href = url;
    aLink.download = saveName || ''; // HTML5新增的属性，指定保存文件名，可以不要后缀，注意，file:///模式下不会生效
    var event;
    if (window.MouseEvent) event = new MouseEvent('click');
    else {
        event = document.createEvent('MouseEvents');
        event.initMouseEvent('click', true, false, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    }
    aLink.dispatchEvent(event);
}


// 将一个sheet转成最终的excel文件的blob对象，然后利用URL.createObjectURL下载
//https://www.cnblogs.com/liuxianan/p/js-excel.html
function sheet2blob(sheet, sheetName) {
    sheetName = sheetName || 'sheet1';
    var workbook = {
        SheetNames: [sheetName],
        Sheets: {}
    };
    workbook.Sheets[sheetName] = sheet;
    // 生成excel的配置项
    var wopts = {
        bookType: 'xlsx', // 要生成的文件类型
        bookSST: false, // 是否生成Shared String Table，官方解释是，如果开启生成速度会下降，但在低版本IOS设备上有更好的兼容性
        type: 'binary'
    };
    var wbout = XLSX.write(workbook, wopts);
    var blob = new Blob([s2ab(wbout)], { type: "application/octet-stream" });
    // 字符串转ArrayBuffer
    function s2ab(s) {
        var buf = new ArrayBuffer(s.length);
        var view = new Uint8Array(buf);
        for (var i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xFF;
        return buf;
    }
    return blob;
}