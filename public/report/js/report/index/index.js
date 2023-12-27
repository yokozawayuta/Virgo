$(document).ready(function () {
    window.defaultUserDateRange = {};
    //表单 vue 实例 => formApp
    initReportForm();
    //report列表 vue 实例 index/_reportList.js/ => reportListApp
    initReportList();
    //类目选择 vue 实例 => categoryApp
    initCategorySelector();
    //如果没有取过类目数据则ajax获取用戶類目數據
    if (window.categoryApp.dataLoaded == false) {
        ajaxGetCategories();
    };

    //初始化maker-select vue => makerApp
    initMakerSelector();

    //取用戶的類目分組 现在用户类目分组不再异步加载
    // ajaxGetCategoryGroups();

    //取用户的Maker分组
    ajaxGetMakerGroups();

    //增加tip提示
    if (_params['isPc']) {
        initReportFormButtonTip();
    }

    //初始化topCategory topMaker
    initTopCategoryMaker();

    //控制滚动总是定位到#main
    // indexScrollControll();

    //.report-li 增加3d变换效果
    if (['Chrome', 'Firefox', 'Safari'].indexOf(_params['explorer']) >= 0) {
        addLi3dTransform();
    }
});

/**report 表單 
 * 報告表單的vue實例創建
 * window.formApp=new Vue()
 * Date.prototype.Format 和其他Date扩展在 myDatepicker.js这个文件中声明
 * 最終存儲的一些數據的格式：
 *  categories:cid cname key type market key_chain(数组) cname_chain（數組） 
 *  makers存儲：makercd makernm type
 * addCategory(category,needAlert) category对象的cid  cname market type cname_chain key key_chain 是必须设置的！！！
*/
function initReportForm() {
    let dateRange = ajaxGetCateDateRange();
    let maxDate = (dateRange['maxDate'] == "0000-00-00" || dateRange['maxDate'] == null || dateRange['maxDate'] == undefined) ? (new Date()).Format("yyyy-mm-dd") : (new Date(dateRange['maxDate'])).Format("yyyy-mm-dd");
    let minDate = (dateRange['minDate'] == "0000-00-00" || dateRange['minDate'] == null || dateRange['minDate'] == undefined) ? '2018-01-01' : (new Date(dateRange['minDate'])).Format("yyyy-mm-dd");
    minDate = minDate >= '2018-01' ? minDate : '2018-01';
    window.defaultUserDateRange.maxDate = maxDate;
    window.defaultUserDateRange.minDate = minDate;
    let date = new Date(),
        dateFormat = 'yyyy-mm',
        day = date.getDate(),
        month = date.getMonth();
    //10号前从两个月前开始，10号后从上个月开始
    if (day < 11) {
        date = new Date(date.getFullYear(), month - 2, 1);
    } else {
        date = new Date(date.getFullYear(), month - 1, 1);
    };
    let startDate = (new Date(date.getFullYear() - 1, date.getMonth() + 1)).Format(dateFormat);
    let endDate = date.Format(dateFormat);
    if (startDate < minDate) {
        startDate = minDate.slice(0, 7);
    }
    if (endDate > maxDate) {
        endDate = maxDate.slice(0, 7);
    }

    let aniFunc;//動畫函數
    //表單參數
    let formDatas = {
        editable: true,//表单是否可以编辑
        updating: false, //是否正在更新報告信息
        reportid: 0,
        name: '',
        originalName: 'レポート作成',//原始名
        startDate: startDate,
        endDate: endDate,
        markets: [0, 1, 2],
        categories: [],
        makers: [],
    },
        formJSON = JSON.stringify(formDatas);

    /**
     * 一些狀態datas 在切換報告（updateReportFormApp()調用）時會被重置
     * 所以vue 的 data 裡面是statusDatas的拷貝而非引用!!!
     */
    let statusDatas = {
        reportUpdating: false,//是否正在更新報告
        reportUploading: false, //是否正在上傳報告
        uploadingSuccess: false,//上傳是否成功。   
        reportChecking: false,//是否正在檢查數據格式,
        checkResults: { name: true, date: true, category: true, market: true },//true表示正確 false表示錯誤
    };

    //maker 分組 datas
    let makerGroupDatas = {
        makerGroupsDataLoaded: false,//用戶的maker分組信息是否加載完畢
        makerGroups: [
            //{id:1,name:'我的maker分組',allmaker:{'123':'製造商1','234':'製造商2'}}
        ],//用戶的maker分組 [id,name,makercds,allmaker:[makercd:makernm]];
        activeGroupMakers: {},//正在查看的Maker分組
    }

    //vue datas
    let datas = {
        reportConfig: window.reportConfig,
        dataLoaded: false,
        //類目信息是否加載完畢，因為要驗證類目，所以等待用戶類目加載完成後才能以模板添加報告
        categoryDataLoaded: false,
        //新作成表单缩放控制
        isEnlarged: false,
        isNew: true,
        marketNames: ['rakuten', 'yahoo', 'amazon'],
        //用戶無權限的類目 或類目組
        noAuthorityCategories: [],
        // 一些快捷输入的参数
        usefulDates: [
            {
                startDate: (new Date(date.getFullYear() - 1, date.getMonth() + 1)).Format(dateFormat),
                endDate: date.Format(dateFormat),
                text: '直近1年間'
            },
            {
                startDate: (new Date(date.getFullYear() - 2, date.getMonth() + 1)).Format(dateFormat),
                endDate: date.Format(dateFormat),
                text: '直近2年間'
            },
            {
                startDate: (new Date(date.getFullYear() - 3, date.getMonth() + 1)).Format(dateFormat),
                endDate: date.Format(dateFormat),
                text: '直近3年間'
            },
        ],
        usefulCategories: [],
        topMakers: [],
        // datepicker的默认range
        datePickRange: { minDate: '', maxDate: '' },
        // 当前最大区间范围
        minDate: '',
        maxDate: '',
    };
    //向usefulDates中添加几个dates
    for (var i = 1; i <= 2; i++) {
        let year = date.getFullYear() - i;
        datas.usefulDates.push({
            startDate: new Date(year, 0, 1).Format(dateFormat),
            endDate: new Date(year, 11, 1).Format(dateFormat),
            text: year,
        });
    }

    //合并datas
    Object.assign(datas, formDatas);
    Object.assign(datas, JSON.parse(JSON.stringify(statusDatas)));
    Object.assign(datas, makerGroupDatas);


    //methods
    let methods = {
        //调用categoryApp中生成类目标签html的方法
        getCategoryNameChainHtml: function (category) {
            return window.categoryApp.getCategoryNameChainHtml(category);
        },
        deleteCategory: function (index) {
            this.categories.splice(index, 1);
            //重置datepicker
            var startDateStack = $('#startDate').val();
            var endDateStack = $('#endDate').val();
            if (this.categories.length > 0) {
                var minDate = '0000-00-00';
                var maxDate = '9999-00-00';
                for (var i in this.categories) {
                    let category = this.categories[i];
                    if (category.dataStart != '0000-00-00' && category.dataStart != null && category.dataStart != undefined) {
                        // minDate = minDate<category.dataStart?minDate:category.dataStart;
                        minDate = minDate < category.dataStart ? category.dataStart : minDate;
                    }
                    if (category.dataEnd != '0000-00-00' && category.dataEnd != null && category.dataEnd != undefined) {
                        // maxDate = maxDate>category.dataEnd?maxDate:category.dataEnd;
                        maxDate = maxDate > category.dataEnd ? category.dataEnd : maxDate;
                    }
                }
                if (minDate == '0000-00-00') {
                    minDate = window.formApp.datePickRange.minDate;
                }
                if (maxDate == '9999-00-00') {
                    maxDate = window.formApp.datePickRange.maxDate;
                }
                if (startDateStack < minDate) {
                    startDateStack = minDate.slice(0, 7);
                }
                if (endDateStack > maxDate) {
                    endDateStack = maxDate.slice(0, 7);
                }
                $('#startDate').myDatePicker('destroy');
                $('#endDate').myDatePicker('destroy');
                let options = {
                    view: 1,
                    endDate: maxDate,
                    startDate: minDate,
                    parent: "$(this).parent()"
                };
                $("#startDate,#endDate").myDatePicker(options);
                window.formApp.minDate = minDate;
                window.formApp.maxDate = maxDate;
                $('#startDate').val(startDateStack);
                $('#endDate').val(endDateStack);
            } else {
                $('#startDate').myDatePicker('destroy');
                $('#endDate').myDatePicker('destroy');
                let options = {
                    view: 1,
                    endDate: window.formApp.datePickRange.maxDate,
                    startDate: window.formApp.datePickRange.minDate,
                    parent: "$(this).parent()"
                };
                $("#startDate,#endDate").myDatePicker(options);
                window.formApp.minDate = window.formApp.datePickRange.minDate;
                window.formApp.maxDate = window.formApp.datePickRange.maxDate;
                $('#startDate').val(startDateStack);
                $('#endDate').val(endDateStack);
            }

        },
        //添加類目 false 表示重複 true表示添加成功 category：cid,key,cname,market,type,cname_chain(數組形式),key_chain(数组)
        addCategory: function (category, alert) {
            let needAlert = arguments.length > 1 ? arguments[1] : true;
            let keyChainArr = category.key_chain; //這個類目的前面的所有父類目的key
            let market = category.market, type = category.type, key = category.key;
            //檢查是否有一個類目既單個添加，也添加到一個分組中
            let categoryAdded = false;
            if (type == 0) {
                if (this.allCategoryKeys.indexOf(key + '-' + market) >= 0) {
                    categoryAdded = true;
                }
            } else {
                let groupCategories = window.categoryApp.indexedCategoryGroups[key];
                for (var i in groupCategories.categories) {
                    let category = groupCategories.categories[i];
                    if (this.allCategoryKeys.indexOf(category.key + '-' + category.market) >= 0) {
                        categoryAdded = true;
                        break;
                    }
                }
            };
            if (categoryAdded) {
                if (needAlert) {
                    jBottomAlert('カテゴリー/親子カテゴリーも追加されてます。', { theme: 'danger', position: 'top' });
                }
                return false;
            }

            //檢查是否有他的父類目 或子類目
            for (var i in this.categories) {
                let checkingCategory = this.categories[i];
                //同市場 且 都是分組/單個類目
                if (checkingCategory.market != market || type != checkingCategory.type) {
                    continue;
                }
                let checkingKey = checkingCategory.key;
                let checkingKeyChainArr = checkingCategory.key_chain;
                if (keyChainArr.indexOf(checkingKey) >= 0 || checkingKeyChainArr.indexOf(key) >= 0) {
                    if (needAlert) {
                        jBottomAlert('カテゴリー/親子カテゴリーも追加されてます。', { theme: 'danger', position: 'top' });
                    }
                    return false;
                }
            };
            this.categories.push(category);
            return true;

        },
        //maker : makercd makernm type (表示是否為分組)
        addMaker: function (maker, alert) {
            let needAlert = arguments.length > 1 ? arguments[1] : true;
            //傳入-1表示全選
            if (typeof maker == 'number' && maker < 0) {
                //全選
                for (var i in this.topMakers) {
                    this.addMaker(this.topMakers[i], false);
                }
            } else {
                let key = maker.makercd;
                if (this.makerKeys.indexOf(key) >= 0) {
                    if (needAlert) {
                        jBottomAlert('メーカーも追加されてます。', { theme: 'danger', position: 'top' });
                    }
                    return false;
                }
                this.makers.push(maker);
            }
            return true;
        },
        //點擊maker分組信息的標籤，添加maker到maker selector
        addMakerToMakerSelector: function (makercd, makernm) {
            let addedMaker = {
                makercd: parseInt(makercd),
                makernm: makernm,
                type: 0,
            };
            window.formApp.addMaker(addedMaker, true);
            //window.makerApp.addMaker(addedMaker,true);
            //顯示mycomplete ul
            //window.makerApp.completeObj.showUl();
        },
        deleteMaker: function (index) {
            this.makers.splice(index, 1);
        },
        //根据makercd删除maker
        deleteMakerByMakercd: function (makercd) {
            for (var i = 0; i < this.makers.length; i++) {
                let maker = this.makers[i];
                if (makercd == maker.makercd) {
                    this.deleteMaker(i);
                    break;
                }
            }
        },
        setDate: function (startDate, endDate) {
            if (aniFunc != undefined) {
                return true;
            }
            let frame = 3, count = frame;
            //動畫渲染日期的值
            render();
            function render() {
                if (datas.startDate == startDate && datas.endDate == endDate) {
                    aniFunc = undefined;
                    return true;
                }
                datas.startDate = startDate.slice(0, 7);
                if (datas.startDate < window.formApp.minDate.slice(0, 7)) {
                    datas.startDate = window.formApp.minDate.slice(0, 7);
                }
                datas.endDate = endDate.slice(0, 7);
                if (datas.endDate > window.formApp.maxDate.slice(0, 7)) {
                    datas.endDate = window.formApp.maxDate.slice(0, 7);
                }
                count++;
                // aniFunc=requestAnimationFrame(render);
            }
        },
        //过渡效果
        listLeave: function (el, done) {
            let _container = $(el).parent(), _el = $(el);
            _el.css('height', $(el).outerHeight());
            _el.css({
                top: _el.offset()['top'] - _container.offset()['top'],
                left: _el.offset()['left'] - _container.offset()['left'],
                position: 'absolute',
                marginTop: '0px',
                marginLeft: '0px'
            });
            setTimeout(function () {
                done();
            }, 500);
        },
        //編輯表單並保存為新報告
        editReport: function () {
            this.editable = true;
            this.originalName = JSON.parse(formJSON).originalName;
            this.name = '';
            //将reportid = 0 的li显示为激活状态
            window.activateReportLi(0);
        },
        //更新報告的信息
        updateReport: function () {
            if (this.updating == false) {
                this.updating = true;
                setTimeout(function () {
                    $("#report-form input[name='startDate']").focus()
                });
            } else {
                //檢查報告格式
                let result = this.checkForm();
                if (result.flag == false) {
                    jBottomAlert(result.msg, { theme: 'danger', position: 'top' });
                    return true;
                };
                //更新報告
                this.reportUpdating = true;
                let updatingReportId = this.reportid;

                myAjax({
                    url: '/statPro/report/apidatas',
                    data: {
                        controller: 'reports',
                        method: 'put',
                        get: {
                            reportid: this.reportid,
                        },
                        post: {
                            startDate: this.startDate,
                            endDate: this.endDate,
                        }
                    },
                    success: function (data) {
                        if (data.success) {
                            jBottomAlert('内容を保存しました。 &nbsp; <i class="ic ic-check"></i> ', {
                                theme: 'success', position: 'top', panelCss: {
                                    fontWeight: 'bold'
                                }
                            });
                        } else {
                            jBottomAlert('保存できませんでした &nbsp; <i class="ic ic-frown"></i> ', {
                                theme: 'danger', position: 'top', panelCss: {
                                    fontWeight: 'bold'
                                }
                            });
                        };
                        //重置狀態 更新report ul
                        if (window.formApp.reportid == updatingReportId) {
                            window.formApp.updating = false;
                            window.formApp.reportUpdating = false;
                        }
                        window.updateReportById(window.formApp.reportid);
                    },
                    error: function (data) {
                    }
                });
            }

        },
        //根据maker显示top category
        showTopCategory: function (maker, $event) {
            let makercd = maker.makercd, makernm = maker.makernm;

            let _li = $event.currentTarget;
            if (this.editable == false || _li.tipObj != undefined) {
                return true;
            }
            if (this.topCategoryContainer == undefined) {
                this.topCategoryContainer = $("<div></div>");
            }
            let _container = this.topCategoryContainer,
                _topCategory = $("#top-category"),
                topCategoryApp = window.topCategoryApp;
            let _parent = $(_li).parent().parent().parent();
            if (_params['isPc']) {
                let jTipObj = $(_li).jTip(_topCategory, {
                    parent: _parent,
                    inheritContainer: _container,
                    theme: 'white',
                    hideDelay: 200,
                    showDelay: 500,
                    mouseover: function () {
                        $(_li).addClass('hover');
                        return window.formApp.editable;
                    },
                    onShow: function () {
                        //对齐swiper
                        setTimeout(function () {
                            topCategoryApp.alignSwiper();
                        });
                        topCategoryApp.makercd = makercd;
                        topCategoryApp.makernm = makernm;
                        topCategoryApp.updateCategory();
                    },
                    mouseout: function () {
                        $(_li).removeClass('hover');
                    },
                    containerCss: function (css) {
                        return {
                            width: '100%',
                            maxWidth: '95vw',
                            left: 0,
                            opacity: 0.95,
                            padding: "0px 0px",
                        }
                    },
                    angleCss: function (css) {
                        return {
                            left: $(_li).offset()['left'] - _parent.offset()['left'] + $(_li).outerWidth() / 2
                        }
                    }
                });
                _li.tipObj = true;
                _li.dispatchEvent(new Event('mouseover'));
            } else {
                if (window.formApp.editable) {
                    setTimeout(function () {
                        _topCategory.bottomBar({
                            title: "TOP Category",
                            height: 'calc(100vh - 100px)',
                            footerSpan: false,
                            headerCss: { fontSize: 12, color: "#999", fontWeight: 'bold', 'border-bottom': 'none', 'overflow': 'hidden' },
                            containerCss: { fontFamily: _params['fontFamily'] },
                            contentChildCss: { paddingBottom: '20px' },
                        });
                        topCategoryApp.updateCategory();
                    });
                }
            }
            topCategoryApp.makercd = makercd;
            topCategoryApp.makernm = makernm;
        },
        //市场选择变动
        marketChange: function (index, $event) {
            if (this.markets.length == 1 && this.markets.indexOf(index) == 0) {
                jBottomAlert("モールを指定してください。", { theme: 'danger', position: 'top' });
            }
        },
        //添加Maker分組到表單 group 要有 id name allmakers; Maker分组添加时需要拆开分组的maker逐个添加
        addMakerGroupToForm: function (group, $event) {
            var count = 0;
            if ($event != 'addflag') {
                if ($event.target != $event.currentTarget && !_params['isPc']) {
                    return true;
                }
            }
            if (group.allmaker == undefined) {
                return false;
            }
            //console.log(JSON.parse(JSON.stringify(group.allmaker)));
            //group.allmaker是個observer對象，無法直接枚舉
            let countJ = 0;
            for (var j in group.allmaker) {
                countJ++;
            }
            if (countJ + window.formApp.makers.length > 10) {
                jBottomAlert('メーカーは最大10社まで追加できます。', { theme: 'danger', position: 'top' });
                return false;
            }
            for (var i in group.allmaker) {
                let maker = {
                    makercd: parseInt(i),
                    makernm: group.allmaker[i],
                    type: group.type == undefined ? 0 : group.type,
                }
                if (this.addMaker(maker, false) == true) {
                    count++;
                };
            };
            if (count < countJ) {
                jBottomAlert("メーカー " + count + " 個追加できました。<br>(メーカーが重複してる場合は自動クリアされる仕様となります)", { theme: 'info', position: 'top' });
            } else {
                jBottomAlert("メーカー " + count + " 個追加できました。", { theme: 'info', duration: 3000, position: 'top' });
            }
        },
        //查看Maker分组信息
        viewMakerGroupInfo: function (index, $event) {
            let _target = $event.target;
            let _viewer = $("#maker-group-info-viewer"), _container = $("#maker-group-container");
            this.activeGroupMakers = this.makerGroups[index];
            if (this.tipContainer == undefined) {
                this.tipContainer = $("<div></div>");
            };
            if (_target.tipContainer != undefined) {
                return true;
            }
            //添加 jTip插件；
            _target.tipContainer = this.tipContainer;
            _target.tipObject = $(_target).jTip(_viewer, {
                theme: 'white',
                inheritContainer: this.tipContainer,
                parent: _container,
                showDelay: 200,
                hideDelay: 500,
                containerCss: function () {
                    var css = {
                        opacity: 0.9,
                        left: 0,
                        width: "100%",
                        top: $(_target).offset()['top'] - _container.offset()['top'] - 15,
                    };
                    return css;
                },
                angleCss: function () {
                    return {
                        left: $(_target).offset()['left'] - _container.offset()['left'],
                    };
                },
            }
            );
            _target.tipObject.show();
            // jConfirm(_viewer,{
            //     confirmText:'添加這個分組',
            //     title:this.activeGroupMakers.name,
            //     onClose:function(r){
            //         if(r){
            //             let activeGroupMakers=window.formApp.activeGroupMakers;
            //             window.formApp.addMakerGroupToForm(activeGroupMakers);
            //         }
            //         _parent.append(_viewer);
            //     }
            // });
        },
        //删除maker分组
        deleteMakerGroup: function (index, $event) {
            $event.stopPropagation();
            let makerGroup = this.makerGroups[index];
            if (makerGroup == undefined) {
                return true;
            }
            let options = {
                title: "メーカーを削除しますか？",
                confirmText: "メーカーを削除",
                cancelText: 'キャンセル',
            }
            jConfirm("保存したメーカーを削除しようとしています。", options, function (r) {
                if (r) {
                    window.formApp.makerGroups.splice(index, 1);
                    myAjax({
                        url: '/statPro/report/apidatas',
                        data: {
                            method: 'put',
                            controller: 'reports',
                            post: {
                                makergroup: makerGroup.id,
                                isDelete:1
                            }
                        },
                        success: function (data) {

                        }
                    });
                }
            });
        },
        //新增報告
        addReport: function () {
            let result = this.checkForm();
            if (result.flag == false) {
                switch (result.errorCode) {
                    // case 2:
                    //     //提示无权限
                    //     let _container = this.noAuthorityCategoryContainer==undefined ? $("#no-authority-category-container") : this.noAuthorityCategoryContainer;
                    //     this.noAuthorityCategoryContainer = _container;
                    //     jAlert(_container,{
                    //         title:'<span style="padding:0px 20px;">\
                    //                     <i class="ic ic-info-circle"></i>&nbsp;\
                    //                     <span>アクセス出来ないカテゴリーがあるので追加はできません</span>\
                    //                 </span>\
                    //             ',
                    //     });
                    //     break;
                    default:
                        jBottomAlert(result.msg, { theme: 'danger' });
                }
                return false;
            }
            this.reportChecking = false;
            if (window.reportListApp.reportList.length >= 20) {
                jBottomAlert('最大20個まで追加できます。', { theme: 'danger', position: 'top' });
                return false;
            }
            //不直接加入form中的屬性
            let excludeKeys = ['editable', 'originalName', 'reportid', 'name', 'makers', 'categories', 'updating'];
            let keys = Object.keys(JSON.parse(formJSON));//formJSON 存儲formData的原始拷貝
            let form = {};
            for (var i in keys) {
                let key = keys[i];
                if (excludeKeys.indexOf(key) >= 0) {
                    continue;
                }
                form[key] = this[key];
            }
            //過濾掉form中不需要的categories makers 的部分屬性
            let categories = this.categories, makers = this.makers;
            form.categories = [];
            form.makers = [];
            let TmpMarkets = [];
            for (var i in categories) {
                let category = categories[i], categoryMarket = parseInt(category.market), categoryCid = parseInt(category.cid);
                //js 解构赋值
                TmpMarkets.push(categoryMarket);
                // let {cid,cname,market,type,key,cname_chain,key_chain} = category ;
                form.categories.push({
                    cid: category.cid,
                    cname: category.cname,
                    market: category.market,
                    type: category.type,
                    key: category.key,
                    cname_chain: category.cname_chain,
                    key_chain: category.key_chain,
                });
            }
            form.markets = Array.from(new Set(TmpMarkets));
            for (var i in makers) {
                // let {makercd,makernm,type} = makers[i];
                form.makers.push({
                    makercd: makers[i].makercd,
                    makernm: makers[i].makernm,
                    type: makers[i].type
                });
            };
            let postData = {
                mid: _params['mid'],
                name: this.name,
                condition: JSON.stringify(form),
            };
            updateReportFormApp({ reportUploading: true, reportChecking: false });
            myAjax({
                url: '/statPro/report/apidatas',
                data: {
                    method: "POST",
                    controller: 'reports',
                    post: postData,
                },
                success: function (data) {
                    updateReportFormApp({ reportUploading: false });
                    if (data.success) {
                        jBottomAlert('内容を保存しました。<i class="text-lg-2x ic ic-check"></i>', { theme: 'success', panelCss: { fontWeight: 500 } });
                        window.getReportList();
                        //关闭form
                        $("#report-form .icon-close-form").click();
                    } else {
                        jAlert(data.data.message ? data.data.message : 'カテゴリー更新が必要で、ページをリロードしてください。', '注意');
                    }
                },
                error: function () {
                    updateReportFormApp({ reportUploading: false });
                    jAlert(_params['errorMessage'], 'ERROR');
                },
            });
        },
        //格式检查
        checkForm: function () {
            this.reportChecking = true;
            //全部置為true
            for (var i in this.checkResults) {
                this.checkResults[i] = true;
            }

            let flag = true;
            let errorCode = 1;
            let msg = 'レポート設定を再度確認してください。';
            let date = new Date(), day = date.getDate(), month = date.getMonth();
            //10号前从两个月前开始，10号后从上个月开始
            if (day < 11) {
                date = new Date(date.getFullYear(), month - 2, 1);
            } else {
                date = new Date(date.getFullYear(), month - 1, 1);
            };
            this.checkResults.name = (this.name.trim() != '');
            this.checkResults.date = (this.startDate.toDate().getTime() <= this.endDate.toDate().getTime()) && (this.startDate.toDate().getTime() >= '2018-01'.toDate().getTime()) && (this.endDate.toDate().getTime() <= date);
            this.checkResults.category = (this.categories.length > 0);

            for (var i in this.checkResults) {
                flag = this.checkResults[i] && flag;
            };
            //檢查市場和類目是否匹配
            for (var i in this.categories) {
                let category = this.categories[i];
                if (parseInt(category.type) == 0 && this.markets.indexOf(parseInt(category.market)) < 0) {
                    this.checkResults.market = false;
                    this.checkResults.category = false;
                    flag = false;
                    let marketName = ['Rakuten', 'Yahoo', 'Amazon'][category.market];
                    msg = marketName + 'モールにジャンルを追加してください。';
                    break;
                };
            };

            return { flag: flag, msg: msg, errorCode: flag ? 0 : errorCode };

        },
        //顯示類目選擇界面
        selectCategory: function () {
            if (this.categorySelector == undefined) {
                this.categorySelector = $(window.categoryApp.$el);
            };
            if (this._removeBtn == undefined) {
                this._removeBtn = $("<button id='btn-remove-category-bottom-bar' data-tip='選択完了'></button>");
            }


            this.categorySelector.bottomBar({
                title: "ジャンル設定",
                height: _params['isPc'] ? 'calc(100vh - 15px)' : 'calc(100vh - 100px)',
                footerSpan: false,
                headerCss: { fontSize: 12, color: "#999", fontWeight: 'bold', 'border-bottom': 'none', 'overflow': 'hidden' },
                containerCss: { fontFamily: _params['fontFamily'] },
                contentChildCss: { paddingBottom: '20px' },
                returnDom: false,//关闭时不返还dom
                removeBtn: this._removeBtn.css({
                    right: _params['isPc'] ? '' : '-50px',
                    boxShadow: _params['isPc'] ? '' : 'none',
                }),
            });
            $('#btn-remove-category-bottom-bar').click(function () {
                $("#search-category-input").val('');
            });
            //重置swiper
            resetSelector();

        },
        //放缩操作
        changeFormSize: function () {
            this.isEnlarged = !this.isEnlarged;
        }
    };
    let computed = {
        //選中的Maker和Maker分組的鍵值: makercd
        makerKeys: function () {
            let arr = [];
            for (var i in this.makers) {
                arr.push(parseInt(this.makers[i].makercd));
            }
            return arr;
        },
        //我的maker
        myMakers: function () {
            return this.makers.filter(function (v) {
                return v.type == undefined || v.type == 0;
            });
        },
        //競爭maker
        competitionMakers: function () {
            return this.makers.filter(function (v) {
                return v.type == 1;
            });
        },
        //選中的所有類目（包括分組中的類目）的 key + '-' + market
        allCategoryKeys: function () {
            let result = [];
            this.categories.forEach(function (v) {
                if (v.type == 0) {
                    result.push(v.key + '-' + v.market);
                } else {
                    //類目分組
                    let group = window.categoryApp.indexedCategoryGroups[v.key];
                    group.categories.forEach(function (v) {
                        result.push(v.key + '-' + v.market);
                    });
                }
            });
            return result;
        },
    };
    let watch = {
        isEnlarged: function () {
            //console.log('change');
            $('#icon-close-complete-ul').click();
            let _list = $('#report-list');
            let _form = $('#report-form');
            let _li = $('.form-list-li');
            if (this.isEnlarged) {
                _list.hide();
                _form.removeClass('animation-active');
                _form.addClass('form-enlarge');
                _li.addClass('enlarge');
                //下一帧重新渲染动画
                requestAnimationFrame(function () {
                    _form.addClass('animation-active');
                });
            } else {
                if (!this.categoryDataLoaded) {
                    return;
                }
                _list.show();
                _form.removeClass('animation-active');
                _form.removeClass('form-enlarge');
                _li.removeClass('enlarge');
                requestAnimationFrame(function () {
                    _form.addClass('animation-active');
                });
            }

        }
    };
    Object.assign(window, {
        formApp: new Vue({
            el: "#report-form",
            data: datas,
            methods: methods,
            computed: computed,
            watch: watch,
        }),
        updateReportFormApp: updateReportFormApp,
    });
    //初始化date picker
    initDatepicker(minDate, maxDate);
    //更新表单data 只接受json格式的obj
    function updateReportFormApp(obj) {
        let json;
        //重置表單的狀態
        Object.assign(datas, statusDatas);
        if (obj != undefined) {
            json = JSON.parse(JSON.stringify(obj));
        }
        //没有参数或传入undefined null 时 重置表单
        if (arguments.length == 0 || obj == undefined || obj == null) {
            //重置datas
            Object.assign(datas, JSON.parse(formJSON));
        } else {
            Object.assign(datas, json);
            if (json.name != undefined && json.name.trim() != '') {
                datas.originalName = datas.name;
            };
            //表单默认不可编辑 不在更新中
            if ((json.editable == undefined || json.editable == null) && json.reportid && json.reportid > 0) {
                datas.editable = false;
            };
            if ((json.updating == undefined || json.updating == null) && json.reportid && json.reportid > 0) {
                datas.updating = false;
            };
        }
    };
}

/**
 * 日期選擇
 */
function initDatepicker(minDate, maxDate) {
    window.formApp.datePickRange.minDate = minDate;
    window.formApp.datePickRange.maxDate = maxDate;
    window.formApp.minDate = minDate;
    window.formApp.maxDate = maxDate;

    let options = {
        view: 1,
        endDate: maxDate,
        startDate: minDate,
        parent: "$(this).parent()"
    };
    $("#startDate,#endDate").myDatePicker(options);
}


/**
 * ajax获取用户的购买的类目的date range
 */
function ajaxGetCateDateRange() {
    let result = { 'minDate': '0000-00-00', 'maxDate': '0000-00-00' }
    myAjax({
        url: '/statPro/report/catedaterange',
        data: null,
        context: result,
        async: false,
        success: function (data) {
            let msg = data['msg'][0];
            msg = Object.keys(msg).length == 0 ? { 'minDate': '0000-00-00', 'maxDate': '0000-00-00' } : msg;
            result = msg;
        },
    });

    return result;
}



/**
 * ajax获取categories
 */
function ajaxGetCategories() {
    myAjax({
        url: '/statPro/report/categories',
        data: null,
        success: function (data) {
            window.updateCatagoryApp({
                categories: data.msg.treeDatas,
                dataLoaded: true,
            });
            window.formApp.categoryDataLoaded = true;
        },
    });
}

//重置類目選擇 swiper
function resetSelector() {
    let _container = $(window.categoryApp.$el).find("#category-list-container");
    if (typeof _container[0].alignSwiper == 'function') {
        _container[0].swiperTo(0);
        _container[0].alignSwiper();
    }
}

/**
 * 类目选择vue实例
 */
function initCategorySelector() {
    //每一个类目checkbox的id  
    var getInputId = function (category, market) {
        return 'category-select-' + market + '-' + category.key + this.randomNumber;
    };
    //確認分組名的container
    var _groupNameConfirm = $("#category-group-name-confirm"), _groupNameInput = $("#category-group-name");
    // 类目树的vue component
    window.CategoryTreeComponent = Vue.component('category-tree', {
        data: function () {
            return {
                //正在加载子类目的类目cids
                loadingCids: [],
                randomNumber: Math.random(),
            };
        },
        props: ['categories', 'market', 'checked_keys'],
        template: "#category-tree-template",
        methods: {
            //判断一个类目是否有子类目  categories不为空，或者count_child > 0
            hasChild: function (category) {
                return Object.keys(category.categories).length > 0 || parseInt(category.count_child) > 0;
            },
            getInputId: getInputId,
            toggleUl: function ($event, category) {
                let _icon = $($event.target);
                let _checkIcon = $(_icon.parent().children()[3]);
                let _ul = _icon.nextAll('.category-ul-container');
                //设置needLoadChild = true
                if (!category.needLoadChild) {
                    if (category.needLoadChild == undefined) {
                        Vue.set(category, 'needLoadChild', true);
                    } else {
                        category.needLoadChild = true;
                    }
                }
                _ul.mySlideUp({
                    time: 300,
                    afterSlide: function () {
                        _icon.toggleClass('expand-ul');
                        _checkIcon.toggleClass('icon-show');
                        _ul.css('overflow', 'visible');
                    },
                });
                if (Object.keys(category.categories).length > 0) {
                    return true;
                };
                if (this.loadingCids.indexOf(category.cid) < 0) {
                    this.loadingCids.push(category.cid);
                } else {
                    return true;
                }
                let component = this;
                var successFunc = function (data) {
                    //处理多次请求只更新一次数据的情况
                    if (data == null || !data.msg.treeDatas || component.loadingCids.indexOf(category.cid) < 0) {
                        return true;
                    }
                    //从正在查询的cid中删除
                    component.loadingCids.splice(component.loadingCids.indexOf(category.cid), 1);
                    let market = parseInt(category.market);
                    //树状结构子类目
                    category.categories = data.msg.treeDatas[market];
                }
                //ajax加载类目信息
                myAjax({
                    url: '/statPro/report/categories',
                    data: category,
                    success: successFunc,
                });

            },
            changeHandler: function (category, key_chain, market, $event) {
                $event.preventDefault();
                this.$emit('change_category', category, key_chain, market, $event);
            },
            //判断是否选中
            isChecked: function (category) {
                return this.checked_keys.indexOf(category.key) >= 0;
            },
            //判断是否过期、超期
            isDateOutRange: function (category) {
                let dataStart = category.dataStart
                let dataEnd = category.dataEnd
                let flag = false
                if (dataStart == null || dataEnd == null || dataStart == undefined || dataEnd == undefined) {
                    return flag;
                }
                let startDate = window.formApp.startDate + '-01';
                let endDate = window.formApp.endDate + '-01';
                if (dataStart > startDate || dataEnd < endDate) {
                    flag = true;
                    window.categoryApp.deleteCategory(category.key, category.market)
                }
                return flag;
            },
            addChildHandler: function (category, $event) {
                let _target = $event.target;
                if (_target.className.indexOf('child-checked') > 0) {
                    for (var i in category.categories) {
                        let _category = category.categories[i];
                        let _key_chain = category.categories[i].key_chain;
                        let _market = category.categories[i].market;
                        window.categoryApp.deleteCategory(_category.key, _market);
                    }
                } else {
                    for (var i in category.categories) {
                        let _category = category.categories[i];
                        let _key_chain = category.categories[i].key_chain;
                        let _market = category.categories[i].market;
                        window.categoryApp.addCategory(_category, _key_chain, _market);
                    }
                }
                $(_target).toggleClass('child-checked');
            },
            //查看超期期类目信息
            viewOutDateInfo: function (category, $event) {
                let _path = getEventPath($event);
                let _viewer = $('#category-list-info-viewer');
                //let _container = $('#category-list-container');
                let _container = $(_path[4]);
                let _target = $event.target;
                window.categoryApp.activeCategory = category;
                window.categoryApp.checkedDate = {
                    startDate: $('#startDate').val(),
                    endDate: $('#endDate').val(),
                }
                if (this.tipContainer == undefined) {
                    this.tipContainer = $("<div></div>");
                }
                if (_target.tipContainer != undefined) {
                    return true;
                }
                _target.tipContainer = this.tipContainer;
                _target.tipObject = $(_target).jTip(_viewer, {
                    theme: 'white',
                    inheritContainer: this.tipContainer,
                    parent: _container,
                    showDelay: 200,
                    hideDelay: 500,
                    align: 'bottom',
                    containerCss: function () {
                        var css = {
                            opacity: 0.9,
                            left: 0,
                            //width:"30%",
                            // top: $(_target).offset()['top'] - _container.offset()['top'] - 15,
                            top: $(_target).offset()['top'] - _container.offset()['top'] + $(_target).outerHeight() + 15,

                        };
                        return css;
                    },
                    angleCss: function () {
                        return {
                            left: $(_target).offset()['left'] - _container.offset()['left'],
                        };
                    },
                });
                _target.tipObject.show();
            }
        },
    });
    //用户的全部类目
    var categories = {
        0: [],
        1: [],
        2: [],
    };
    var datas = {
        dataLoaded: false,
        categories: categories, //用户拥有的全部类目 樹狀結構
        checkedKeys: {
            0: [], 1: [], 2: []
        }, //用户选择的类目cid 分三个平台
        checkedCategories: [],//用户选择的全部类目不分平台 键值为0 1 2 ...
        marketNames: ['rakuten', 'yahoo', 'amazon'],

        groupLoaded: true,//用戶分組數據是否加載
        groupSaveStatus: 0,//是否正在保存分組 0 1 2 ： 默認，保存中，保存完畢
        categoryGroups: window.reportConfig.userCategoryGroups,//用戶設定的類目分組 [id:'',name:'',...]
        activeGroup: {},//用户正在查看的分组
        activeCategory: {},//用户正在查看的失效类目
        checkedDate: {},//用户正在查看类目时选择的时间区间
    }
    var methods = {
        getIconClass: function (market) {
            return "icon-" + this.marketNames[market];
        },
        //从表单中删除一个类目
        deleteCategoryFromForm: function (index) {
            window.formApp.deleteCategory(index);
        },
        //添加類目到表單
        addCategoryToForm: function () {
            var count = 0;
            var tempC = 0;
            var startDateStack = window.formApp.startDate;
            var endDateStack = window.formApp.endDate;
            var minDate = '0000-00-00';
            var maxDate = '9999-00-00';
            //批量添加
            for (var i in this.checkedCategories) {
                if (window.formApp.categories.length >= 50) {
                    jBottomAlert('最大50個まで追加できます。', { theme: 'danger', position: 'top' });
                    break;
                }
                let category = this.checkedCategories[i];
                let dataStart = category.dataStart;
                let dataEnd = category.dataEnd;
                if (dataStart != '0000-00-00' && dataStart != null && dataStart != undefined) {
                    // minDate = minDate<dataStart?minDate:dataStart;
                    minDate = minDate < dataStart ? dataStart : minDate;
                }
                if (dataEnd != '0000-00-00' && dataEnd != null && dataEnd != undefined) {
                    // maxDate = maxDate<dataEnd?maxDate:dataEnd;
                    maxDate = maxDate > dataEnd ? dataEnd : maxDate;
                }
                let result = window.formApp.addCategory({
                    cid: category.cid,
                    cname: category.cname,
                    cname_chain: category.cname_chain,
                    dataStart: category.dataStart,
                    dataEnd: category.dataEnd,
                    key: category.key,
                    key_chain: category.key_chain,
                    cname_chain_html: this.getCategoryNameChainHtml(category),
                    market: category.market,
                    type: 0,//type = 0 表示這是單個類目 type = 1表示這是一個類目分組 cid cname 為分組id 分組名
                }, false);//false:去重不提示
                if (result) {
                    count++;
                }
                tempC++;
            }
            if (minDate == '0000-00-00') {
                minDate = window.formApp.datePickRange.minDate;
            }
            if (maxDate == '9999-00-00') {
                maxDate = window.formApp.datePickRange.maxDate;
            }
            if (minDate < window.formApp.minDate) {
                minDate = window.formApp.minDate;
            }
            if (maxDate > window.formApp.maxDate) {
                maxDate = window.formApp.maxDate;
            }

            /* jBottomAlert("<span class='text-bold text-lg'>"+count+"</span>\
                個カテゴリーを追加しました,<span class='text-bold'>(重複/親子カテゴリーは</span>自動クリアされます)。",
            {theme:'info',duration:3000,position:'top'}); */
            if (count < tempC) {
                jBottomAlert("ジャンル " + count + " 個追加できました。<br>(親ジャンルと子ジャンルでジャンルが重複してる場合は自動クリアされ子ジャンルを優先する仕様となります)", { theme: 'info', duration: 3000, position: 'top' });
            } else {
                jBottomAlert("ジャンル " + count + " 個追加できました。", { theme: 'info', duration: 3000, position: 'top' });
            }
            //清空checkedCategory 無參數默認刪除全部
            setTimeout(function () {
                window.categoryApp.deleteCategory();
                //根据已选的类目给datepicker加range,
                //由于已经init,需要destroy重新init才会有修改range的效果
                if (startDateStack < minDate) {
                    startDateStack = minDate.slice(0, 7);
                }
                if (endDateStack > maxDate) {
                    endDateStack = maxDate.slice(0, 7);
                }
                $('#startDate').myDatePicker('destroy');
                $('#endDate').myDatePicker('destroy');
                let options = {
                    view: 1,
                    endDate: maxDate,
                    startDate: minDate,
                    parent: "$(this).parent()"
                };
                $("#startDate,#endDate").myDatePicker(options);
                window.formApp.minDate = minDate;
                window.formApp.maxDate = maxDate;
                $('#startDate').val(startDateStack);
                $('#endDate').val(endDateStack);
            });

        },
        //添加類目到分組
        addCategoryToGroup: function () {
            if (this.groupSaveStatus == 1) {
                return true;
            }
            jConfirm(_groupNameConfirm, {
                onClose: function (r) {
                    if (!r) {
                        return true;
                    }
                    window.categoryApp.groupSaveStatus = 1;
                    //获取时间range
                    var minDate = '0000-00-00';
                    var maxDate = '9999-00-00';
                    for (var i in window.categoryApp.checkedCategories) {
                        let category = window.categoryApp.checkedCategories[i];
                        let dataStart = category.dataStart;
                        let dataEnd = category.dataEnd;
                        if (dataStart != '0000-00-00' && dataStart != null && dataStart != undefined) {
                            minDate = minDate < dataStart ? dataStart : minDate;
                        }
                        if (dataEnd != '0000-00-00' && dataEnd != null && dataEnd != undefined) {
                            maxDate = maxDate > dataEnd ? dataEnd : maxDate;
                        }
                    }
                    if (minDate == '0000-00-00') {
                        minDate = window.formApp.datePickRange.minDate;
                    }
                    if (maxDate == '9999-00-00') {
                        maxDate = window.formApp.datePickRange.maxDate;
                    }
                    let name = myTrim(_groupNameInput.val());
                    //TO DO check
                    let postData = {
                        name: name,
                        categories: window.categoryApp.checkedCategories.map(function (v) {
                            // let {cid,cname,cname_chain,key,key_chain,market} = v;
                            return {
                                cid: v.cid,
                                cname: v.cname,
                                cname_chain: v.cname_chain,
                                key: v.key,
                                key_chain: v.key_chain,
                                market: v.market,
                            };
                        }),
                        start: minDate,
                        end: maxDate,
                    };
                    if (minDate < window.formApp.minDate) {
                        minDate = window.formApp.minDate;
                    }
                    if (maxDate > window.formApp.maxDate) {
                        maxDate = window.formApp.maxDate;
                    }
                    var datePickArr = { minDate: minDate, maxDate: maxDate };
                    ajaxAddCategoryGroup(postData, datePickArr);
                },
                title: "ジャンルグループ作成",
                confirmText: '保存して選択',
                cancelText: 'キャンセル',
            });
            _groupNameInput.focus();
        },//addCategoryToFormEnd

        //獲取添加的所有類目的keys
        getAllKeys: function () {
            let arr = [];
            for (var i in this.checkedKeys) {
                let keys = this.checkedKeys[i];
                for (var j in keys) {
                    arr.push(keys[j]);
                }
            }
            return arr;
        },
        //类目变化
        changeCategoryHandler: function (category, key_chain, market, $event) {
            //cid 转为number
            category.market = market;
            let _target = $event.target;
            let _checkIcon = $($(_target).parent().children()[3]);
            if (_target.checked) {
                this.addCategory(category, key_chain, market);
                _checkIcon.removeClass('child-checked');
            } else {
                this.deleteCategory(category.key, market);
            }
        },
        //category {cid,key,market}
        addCategory: function (category, key_chain, market) {
            // if(category.noAuthority == true){
            //     jBottomAlert('アクセス出来ないカテゴリーがあるので追加はできません',{theme:'danger',position:'top'});
            //     return false;
            // }
            //检查已选择类目分组中，是否包含了这个类目；
            if (window.formApp.categories.length >= 50) {
                jBottomAlert('最大50個まで追加できます。', { theme: 'danger', position: 'top' });
                return;
            }
            let keys = key_chain;
            let deleteKeys = [];//要删除的cid
            //去除父类目
            for (var i in keys) {
                if (keys[i] == category.key || this.checkedKeys[market].indexOf(keys[i]) < 0) {
                    continue;
                }
                deleteKeys.push(keys[i]);
            }
            //去除子类目
            for (var i in this.checkedCategories) {
                let checkingCategory = this.checkedCategories[i];
                if (checkingCategory.market != market) {
                    continue;
                }
                keys = checkingCategory.key_chain;
                if (keys.indexOf(category.key) >= 0) {
                    deleteKeys.push(checkingCategory.key);
                };
            }
            //统一删除
            for (var i in deleteKeys) {
                this.deleteCategory(deleteKeys[i], market);
            }
            //添加
            this.checkedKeys[market].push(category.key);
            this.checkedCategories.push(category);
        },
        deleteCategory: function (key, market) {
            //無參數時默認刪除全部
            if (arguments.length == 0) {
                for (var i in this.checkedKeys) {
                    this.checkedKeys[i].splice(0);
                }
                this.checkedCategories.splice(0);
                return true;
            }
            let index = this.checkedKeys[market].indexOf(key);
            if (index < 0) {
                return true;
            }
            this.checkedKeys[market].splice(index, 1);
            //从checkedCategories中删除
            for (var i in this.checkedCategories) {
                let checkingCategory = this.checkedCategories[i];
                if (checkingCategory.market != market) {
                    continue;
                }
                if (checkingCategory.key == key) {
                    this.checkedCategories.splice(i, 1);
                }
            }
        },
        getCategoryNameChainHtml: function (category, textBold) {
            var textBold = arguments.length > 1 ? arguments[1] : true;
            if (category.cname_chain == undefined) {
                category.cname_chain = [category.cname];
            }
            if (category.cname_chain_html != undefined) {
                return category.cname_chain_html;
            }
            //類目組
            if (category.type == 1) {
                return "<i class='icon-group margin-horizon'></i>" + "<span class='" + (textBold ? 'text-bold' : '') + "'>"
                    + category.cname + "</span>";
            }
            //对string做html转义
            let chain = JSON.parse(JSON.stringify(category.cname_chain)).map(function (v, index) {
                return htmlEncode(v);
            });;
            let length = chain.length;
            chain[length - 1] = "<span class='" + (textBold ? 'text-bold' : '') + "'>" + chain[length - 1] + "</span>";
            category.cname_chain_html = "<i class='"
                + window.categoryApp.getIconClass(category.market) + "-sm'></i>"
                + chain.join("<i class='ic ic-right'></i>");
            return category.cname_chain_html;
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
        //点击分组标签
        groupClickHandler: function ($event, index) {
            if ($event.target != $event.currentTarget && !_params['isPc']) {
                return true;
            }
            let group = this.categoryGroups[index];
            this.addGroupByObject(group)
        },

        //传入一个group对象并且添加到form中去
        addGroupByObject: function (group) {
            // if(this.checkCategoryGroupNoAuthority(group)){
            //     jBottomAlert("アクセス出来ないカテゴリーがあるので追加はできません",{theme:'danger',position:'top'});
            //     return false;
            // };
            let category = {
                cid: parseInt(group.id),
                key: group.id,
                dataStart: group.dataStart,
                dataEnd: group.dataEnd,
                cname: group.name,
                key_chain: [group.id],
                cname_chain: [group.name],
                market: -1,
                type: 1,
            };
            if (window.formApp.addCategory(category, false) == false) {
                jBottomAlert("ジャンル追加できませんでした。<br>(親ジャンルと子ジャンルでジャンルが重複してる場合は自動クリアされ子ジャンルを優先する仕様となります)", { theme: 'info', duration: 3000, position: 'top' });
                //jBottomAlert("<span class='text-bold'>0</span>個メーカーを追加しました(重複メーカーは自動クリアされます)。",{theme:'info',duration:3000,position:'top'});
            } else {
                if (group.dataEnd != '0000-00-00' && group.dataEnd != null && group.dataEnd != undefined && group.dataStart != '0000-00-00' && group.dataStart != null && group.dataStart != undefined) {
                    var startDateStack = $('#startDate').val();
                    var endDateStack = $('#endDate').val();
                    $('#startDate').myDatePicker('destroy');
                    $('#endDate').myDatePicker('destroy');
                    let options = {
                        view: 1,
                        endDate: group.dataEnd,
                        startDate: group.dataStart,
                        parent: "$(this).parent()"
                    };
                    $("#startDate,#endDate").myDatePicker(options);
                    window.formApp.minDate = group.dataStart;
                    window.formApp.maxDate = group.dataEnd;
                    $('#startDate').val(startDateStack);
                    $('#endDate').val(endDateStack);
                }
            }
        },
        //查看category group信息
        viewGroupInfo: function (group, $event) {
            let _viewer = $("#category-group-info-viewer"), _container = $("#category-group-container");
            this.activeGroup = group;
            let _target = $event.target;
            if (this.tipContainer == undefined) {
                this.tipContainer = $("<div></div>");
            };
            if (_target.tipContainer != undefined) {
                return true;
            }
            //添加 jTip插件;
            _target.tipContainer = this.tipContainer;
            _target.tipObject = $(_target).jTip(_viewer, {
                theme: 'white',
                inheritContainer: this.tipContainer,
                parent: _container,
                showDelay: 200,
                hideDelay: 500,
                align: 'bottom',
                containerCss: function () {
                    var css = {
                        opacity: 0.9,
                        left: 0,
                        width: "100%",
                        // top: $(_target).offset()['top'] - _container.offset()['top'] - 15,
                        top: $(_target).offset()['top'] - _container.offset()['top'] + $(_target).outerHeight() + 15,

                    };
                    return css;
                },
                angleCss: function () {
                    return {
                        left: $(_target).offset()['left'] - _container.offset()['left'],
                    };
                },
            }
            );
            _target.tipObject.show();
        },
        //2020/11/13删除类目组
        deleteCategoryGroup: function (index, $event) {
            $event.stopPropagation();
            let categoryGroup = this.categoryGroups[index];
            let _cid = parseInt(categoryGroup.id);
            if (categoryGroup == undefined) {
                return true;
            }
            let options = {
                title: "ジャンルを削除しますか？",
                confirmText: "ジャンルを削除",
                cancelText: 'キャンセル',
            }
            jConfirm("保存したジャンルを削除しようとしています。", options, function (r) {
                if (r) {
                    window.categoryApp.categoryGroups.splice(index, 1);
                    //从表单中删除类目组
                    for (var i = 0; i < window.formApp.categories.length; i++) {
                        let cate = window.formApp.categories[i];
                        if (_cid == cate.cid) {
                            window.formApp.deleteCategory(i);
                            break;
                        }
                    }
                    myAjax({
                        url: '/statPro/report/apidatas',
                        data: {
                            method: 'put',
                            controller: 'reports',
                            post: {
                                categorygroup: _cid,
                                isDelete: 1
                            }
                        },
                        success: function (data) {

                        }
                    });
                }
            });
        },
    };


    var computed = {
        checkedMarkets: function () {
            return window.formApp.markets;
        },
        formCategories: function () {
            return window.formApp.categories;
        },
        //用户查看的group下的全部category
        activeGroupCategories: function () {
            let activeGroup = this.activeGroup;
            return activeGroup.categories;
        },
        //key 為 id 的 用戶類目分組
        indexedCategoryGroups: function () {
            let result = {};
            this.categoryGroups.forEach(function (v) {
                result[v.id] = v;
            });
            return result;
        },
        //用户查看的失效category
        OutDateCategory: function () {
            let activeCategory = this.activeCategory;
            return activeCategory;
        },
        CheckedDateNow: function () {
            let checkedDate = this.checkedDate;
            return checkedDate;
        }
    };
    //新建一个vue实例
    Object.assign(window, {
        categoryApp: new Vue({
            el: '#category-select',
            data: datas,
            methods: methods,
            components: {
                'category-tree': CategoryTreeComponent,
            },
            computed: computed,
        }),
        updateCategories: function (obj) {
            updateCatagoryApp({ categories: obj });
        },
        updateCatagoryApp: function (obj) {
            Object.assign(datas, obj);
        }
    });

    //添加swiper axis 插件
    addCategorySwiperAxis();
    //添加my complete 插件
    addCategorySearch();

    //initOutRangeCategory();
    /**
     * 將DOM從document樹中刪除
     * 这样处理是为了类目树在渲染时速度更快且不容易阻塞窗口
     * 若在其他地方需要获取 #category-select 或者他的子节点可以通过 window.categoryApp.$el 来获取
     */
    $("#category-select").detach();
}


/**
 * 根据所选日期禁用过期类目
 */
function initOutRangeCategory() {
    let startDate = $('#startDate').val();
    let endDate = $('#endDate').val();
    myAjax({
        url: '/statPro/report/outcategory',
        data: {
            method: 'POST',
            post: {
                startDate: startDate,
                endDate: endDate
            }
        },
        success: function (data) {
            // console.log(data);
        }
    });
}


/**
 * ajax 添加類目分組
 */
function ajaxAddCategoryGroup(postData, datePickArr) {
    postData.type = 'categorygroup';
    myAjax({
        url: '/statPro/report/apidatas',
        data: {
            context: datePickArr,
            method: 'POST',
            controller: 'reports',
            get: {
                type: 'categorygroup',
            },
            post: postData,
        },
        success: function (data) {
            //添加成功
            if (data.success) {
                let category = {
                    cid: parseInt(data.data),
                    cname: postData.name,
                    cname_chain: [postData.name],
                    dataStart: datePickArr.minDate,
                    dataEnd: datePickArr.maxDate,
                    key: data.data,
                    key_chain: [data.data],
                    type: 1,//type = 1 表示這是分組
                    market: -1,
                };
                category.cname_chain_html = window.categoryApp.getCategoryNameChainHtml(category);
                //添加到類目分組中
                window.categoryApp.categoryGroups.push({
                    id: category.cid,
                    name: postData.name,
                    categories: postData.categories,
                });
                //2020/11/09添加类目分组到表单中
                let _group = category;
                _group.categories = postData.categories;
                _group.name = postData.name;
                _group.id = category.cid;
                window.categoryApp.addGroupByObject(_group);
                //刪除待添加類目
                window.categoryApp.deleteCategory();
                //狀態置爲0
                window.categoryApp.groupSaveStatus = 0;
                //更新分組
                ajaxGetCategoryGroups();
                //添加這個分組到form
                if (window.formApp.addCategory(category, false)) {
                    jBottomAlert('カテゴリーグループを保存しました。', { theme: 'success', position: 'top' });
                    var startDateStack = $('#startDate').val();
                    var endDateStack = $('#endDate').val();
                    $('#startDate').myDatePicker('destroy');
                    $('#endDate').myDatePicker('destroy');
                    let options = {
                        view: 1,
                        endDate: datePickArr.maxDate,
                        startDate: datePickArr.minDate,
                        parent: "$(this).parent()"
                    };
                    $("#startDate,#endDate").myDatePicker(options);
                    window.formApp.minDate = datePickArr.minDate;
                    window.formApp.maxDate = datePickArr.maxDate;
                    $('#startDate').val(startDateStack);
                    $('#endDate').val(endDateStack);
                } else {
                    jBottomAlert("ジャンル追加できませんでした。<br>(親ジャンルと子ジャンルでジャンルが重複してる場合は自動クリアされ子ジャンルを優先する仕様となります)", { theme: 'info', duration: 3000, position: 'top' });
                }
            } else {
                window.updateCatagoryApp({ groupSaveStatus: 0 });
                //添加失敗
                jBottomAlert(data.data.message, { theme: 'danger', position: 'top' });
            }
        },
        error: function () {
            window.categoryApp.groupSaveStatus = 0;
            jAlert(_params['errorMessage'], 'ERROR');
        }
    });
}




/**
 * 添加swiper axis 给category select
 */
function addCategorySwiperAxis() {
    let _container = $(window.categoryApp.$el).find("#category-list-container");

    // //拖拽左右移动
    _container.swiperAxis({
        fixLimit: function () {
            let correctMax = 0,
                correctMin = Math.min(0, -_container[0].scrollWidth + _container.outerWidth());
            return {
                minX: correctMin - 20,
                maxX: correctMax + 20,
                correctMax: correctMax,
                correctMin: correctMin,
            };
        },
        onScroll: function () {
            return false;
        },
        resize: function () {
            return true;
        },
        onResize: function () {
            _container[0].swiperTo(0);
        },
        disabled: function () {
            return _container.outerWidth() >= _container[0].scrollWidth && _container[0].getX() == 0;
        },
        preventTouchDefault: false,//不阻止touch事件的默認行為
    });
}





/**
 * 手動搜索類目
 */
function addCategorySearch() {
    let _input = $("#search-category-input");
    let inputCount = 0, timeFunc;
    let _checkBoxs = $("#search-category-market-select")
    if (_input.length == 0) {
        return true;
    }
    var completeObj = _input.myComplete({
        url: "/statPro/report/searchCategories",
        minLength: 1,//最少字符
        useAjax: true,
        ulCss: { borderRadius: '10px' },
        parent: _input.parent(),
        innerHtml: _checkBoxs,
        height: 400,
        ajaxData: function () {
            let markets = [];
            _checkBoxs.find("input[type='checkbox']:checked").each(function () {
                markets.push(this.value);
            });
            return {
                name: _input.val(),
                markets: markets,
                startDate: $('#startDate').val(),
                endDate: $('#endDate').val(),
            }
        },
        onClose: function () {
            //調試可以打開禁止關閉ul
            //return false;
        },
        //不需要ajax時 參數為回調函數 renderUl的參數可以為html也可以為數組。。詳情myComplete.js
        success: function (data) {
            if (timeFunc != undefined) {
                clearTimeout(timeFunc);
            }
            //处理data
            let categories = [];
            //删除空的数据
            for (var i in data) {
                for (var j in data[i]) {
                    let category = data[i][j];
                    categories.push({
                        html: window.categoryApp.getCategoryNameChainHtml(category),
                        value: category['cname'],
                        category_obj: JSON.stringify(category),
                    });
                }
            };
            data.splice(0);
            //处理data
            Object.assign(data, categories);
            inputCount++;
        },
        liCss: { fontSize: 12, padding: "10px 1em 10px 10px" },
        onClick: function (_target) {
            _input.focus();
            let categoryObj = _target.data('category_obj');//$.fn.data自动parse JSON string;
            window.categoryApp.addCategory(categoryObj, categoryObj.key_chain, categoryObj.market);
        },
    });

    //监听checkbox 變化 , 变化时重新检索
    _checkBoxs.delegate('input', 'change', completeObj.myComplete);

}




/**
 * maker vue
 */
function initMakerSelector() {
    //Maker 名稱的 confirm container
    var _makerConfirm = $("#maker-group-name-confirm"), _input = $("#maker-group-name");

    var datas = {
        makers: [],//makernm makercd
        groupSaveStatus: 0, // 0 1 2 表示 空閑，保存中 保存成功
        makerType: 0 //0 1 表示 我的Maker,竞争Maker
    };

    var methods = {
        //maker:makercd makernm
        addMaker: function (maker, alert) {
            var needAlert = arguments.length > 1 ? arguments[1] : true;
            var makercd = parseInt(maker.makercd);
            if (this.makers.length + window.formApp.makers.length >= 10) {
                if (needAlert) {
                    jBottomAlert('メーカーは最大10社まで追加できます。', { theme: 'danger', position: 'top' });
                }
                return false;
            }
            for (var i in this.makers) {
                if (this.makers[i].makercd == makercd) {
                    if (needAlert) {
                        jBottomAlert('メーカーも追加されてます。', { theme: 'danger', position: 'top' });
                    }
                    return false;
                }
            };
            this.makers.push({
                makercd: parseInt(maker.makercd),
                makernm: maker.makernm,
                type: this.makerType,
            });
            //tag container 滾動到底部
            setTimeout(function () {
                let _dom = $("#maker-search-tag-container");
                if (_dom.length > 0) {
                    _dom.scrollTop(_dom[0].scrollHeight);
                }
            }, 100);
            return true;
        },
        //無參數默認全刪
        deleteMaker: function (index) {
            if (arguments.length == 0) {
                this.makers.splice(0);
            } else {
                this.makers.splice(index, 1);
            }
        },

        //添加maker到form
        addMakerToForm: function () {
            var count = 0;
            var total = 0;
            for (var i in this.makers) {
                total++;
                let maker = this.makers[i];
                let r = window.formApp.addMaker({
                    makernm: maker.makernm,
                    makercd: parseInt(maker.makercd),
                    type: this.makerType,
                }, false);//不提示重複 type=0表示我的maker 1表示競爭maker
                if (r) {
                    count++;
                };
            };
            if (count < total) {
                jBottomAlert("メーカー " + count + " 個追加できました。<br>(メーカーが重複してる場合は自動クリアされる仕様となります)", { theme: 'info', duration: 3000, position: 'top' });
            } else {
                jBottomAlert("メーカー " + count + " 個追加できました。", { theme: 'info', duration: 3000, position: 'top' });
            }
            this.deleteMaker();
            //關閉ul
            completeObj.closeUl(false);
        },
        //添加Maker分組
        addMakerToGroup: function () {
            jConfirm(_makerConfirm, {
                title: "メーカーグループ作成",
                confirmText: "保存して選択",
                cancelText: "キャンセル",
                onClose: function (r) {
                    if (!r) {
                        return true;
                    }
                    window.makerApp.groupSaveStatus = 1;
                    /**
                     * ajax 添加maker分組
                     * 回調執行 window.makerApp.groupSaveStaus = 0 //不管error success都重置groupSaveStatus
                     * 添加成功執行： ajaxGetMakerGroups方法刷新window.formApp.makerGroups
                     * jBottomAlert提示'添加成功'參考Category分組添加
                     */
                    let makers = window.makerApp.makers;
                    let _allmaker = {};
                    let postData = {
                        type: window.makerApp.makerType, // 0 1 表示是我的maker還是競爭maker
                        name: myTrim(_input.val()),
                        maker: makers.map(function (v) { return v.makercd }).join(',')
                    }
                    for (var i in makers) {
                        _allmaker[makers[i].makercd] = makers[i].makernm;
                    }
                    let params_1 = {
                        controller: 'reports',
                        method: 'POST',
                        get: { type: 'makergroup' },
                        post: postData
                    }
                    GetApiData(params_1, function (data) {
                        window.makerApp.groupSaveStatus = 0;
                        ajaxGetMakerGroups();
                        if (data.success) {
                            jBottomAlert('グループを保存しました。', { theme: 'success', position: 'top' });
                            let _group = {
                                allmaker: _allmaker,
                                id: parseInt(data.data),
                                name: postData.name,
                                makercds: postData.maker,
                                type: window.makerApp.makerType,
                            }
                            window.formApp.addMakerGroupToForm(_group, 'addflag');
                        } else {
                            jBottomAlert(data.data.message, { theme: 'danger', position: 'top' })
                        }
                    }, function (data) {
                        window.makerApp.groupSaveStatus = 0;
                        jBottomAlert('グループ追加できませんでした。', { theme: 'danger', position: 'top' });
                    });
                },
            });
            //auto focus
            _input.focus();
        },
        //vue過度效果
        makerLeave: function (el, done) {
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
        }

    };
    window.makerApp = new Vue({
        el: "#maker-select",
        data: datas,
        methods: methods,
    });
    //添加檢索
    var completeObj = addMakerSearch();
    window.makerApp.completeObj = completeObj;

}


function addMakerSearch() {
    let _input = $("#maker-search");
    let _makerSelector = $("#maker-select");
    //let myWidth = window.formApp.isEnlarged?1000:600;
    var completeObj = _input.myComplete({
        url: '/statPro/report/searchMakers',
        ajaxData: function () {
            return { name: _input.val(), markets: window.formApp.markets }
        },
        parent: _input.parent(),
        liCss: { paddingLeft: '15px', fontSize: '12px' },
        ulCss: { boxShadow: 'rgba(28, 10, 121, 0.1) 0px 0px 10px 6px', borderRadius: '10px', },
        height: 140,//最大高度140px
        //width:myWidth,//根据放缩来设置宽度
        ulPosition: 'top',
        innerHtml: _makerSelector,
        onClick: function (el) {
            window.makerApp.addMaker({
                makernm: $(el).data('value'),
                makercd: $(el).data('makercd'),
            });
        },
        /* success:function(data){
            console.log(data)
        }, */
        onClose: function () {
            return false;
        }
    });
    _makerSelector.delegate("#icon-close-complete-ul", 'click', function () {
        completeObj.closeUl(false, 0, 500);//false 不需要執行回調onClose; 0:立即执行关闭 500：fadeOut的time
    });
    return completeObj;
}


/**
 * 獲取用戶的category maker 分組
 */

function ajaxGetCategoryGroups() {
    window.categoryApp.groupLoaded = false;
    myAjax({
        url: '/statPro/report/apidatas',
        type: 'POST',
        data: {
            method: 'GET',
            controller: 'reports',
            get: {
                type: 'categorygroup'
            }
        },
        success: function (data) {
            window.updateCatagoryApp({
                groupLoaded: true,
                categoryGroups: (data != null && data.data) ? data.data : [],
            });
        }
    });
}


function ajaxGetMakerGroups() {
    //加載maker數據
    window.formApp.makerGroupsDataLoaded = false;
    /**
     * ajax加載maker分組數據
     * 取到數據後調用方法更新formApp:
     *  window.updateReportFormApp({
     *      makerGroups:[...],
     *      makerGroupsDataLoaded:true,
     * });
     */
    var params_1 = {
        controller: 'reports',
        method: 'GET',
        get: {
            type: 'makergroup',
        },
        post: {}
    }
    GetApiData(params_1, function (data) {
        window.updateReportFormApp({
            makerGroups: (data != null && data.data) ? data.data : [],
            makerGroupsDataLoaded: true,
        });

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
 * .report-li 增加3d旋转效果
 */
function addLi3dTransform() {
    let limitAngleY = 8 * Math.PI / 180, limitAngleX = 10 * Math.PI / 180;//最大的倾斜角 
    let _main = $("#main");
    //仅限pc
    if (!_params['isPc']) {
        return true;
    }
    $("#report-ul").delegate(".report-li:not(#add-report-li)", 'mouseover', mouseoverHandler);
    $("#report-ul").delegate(".report-li:not(#add-report-li)", 'mousemove', mousemoveHandler);
    $("#report-ul").delegate(".report-li:not(#add-report-li)", 'mouseout', mouseoutHandler);

    function mouseoverHandler(e) {
        $(".report-li.mouseover").removeClass('mouseover');
        if (_main.hasClass('show-report-form')) {
            return true;
        }
        let _this = $(this).addClass('mouseover transition-excuting');
        setTimeout(function () {
            _this.removeClass('transition-excuting');
        }, 300);
    }

    function mousemoveHandler(e) {
        if (_main.hasClass('show-report-form')) {
            return true;
        }
        let _this = $(this).addClass('mouseover');
        let width = this.getBoundingClientRect().width,
            height = this.getBoundingClientRect().height;
        let offsetY = e.pageX - _this.offset()['left'] - width / 2,
            offsetX = e.pageY - _this.offset()['top'] - height / 2;
        let maxX = height / 2, maxY = width / 2;
        let angleX = (offsetX / maxX) * limitAngleX,
            angleY = (offsetY / maxY) * limitAngleY;
        //初始matrix
        let matrix = new Matrix3d("matrix3d(1.06, 0, 0, 0, 0, 1.06, 0, 0, 0, 0, 1.06, -0.002, 0, 0, 0, 1)");
        let rMatrixX = new Matrix3d([
            1, 0, 0, 0,
            0, Math.cos(angleX), -Math.sin(angleX), 0,
            0, Math.sin(angleX), Math.cos(angleX), 0,
            0, 0, 0, 1
        ]),
            rMatrixY = new Matrix3d([
                Math.cos(angleY), 0, -Math.sin(angleY), 0,
                0, 1, 0, 0,
                Math.sin(angleY), 0, Math.cos(angleY), 0,
                0, 0, 0, 1
            ]);
        _this.css('transform', matrix.multi(rMatrixY).multi(rMatrixX).toString());
    }

    function mouseoutHandler(e) {
        if (_main.hasClass('show-report-form')) {
            return true;
        }
        if (e.currentTarget.contains(e.relatedTarget)) {
            return true;
        }
        $(this).removeClass('mouseover transition-excuting').css('transform', 'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -0.002, 0, 0, 0, 1)');
    }
}




/**
 * 增加tip提示
 */
function initReportFormButtonTip() {
    let inheritContainer = $("<div></div>");
    let tip = $("<span style='padding:5px 10px;font-size:13px'></span>");
    let config = {
        offset: 15,
        inheritContainer: inheritContainer,
        parent: $("#report-form-btn-group"),
        hideDelay: 200,
        showDelay: 300,
        theme: 'default',
        mouseover: function (e, dom) {
            var html = "";
            switch (dom[0].id) {
                case "btn-edit-report":
                    html = "<i class='ic ic-info-circle'></i>&nbsp;このレポートの設定をコビーして新レポートを作成する";
                    break;
                case "btn-update-report":
                    html = "<i class='ic ic-info-circle'></i>&nbsp;レポート編集：対象期間のみ変更できます";
                    break;
                case "btn-add-category-to-group":
                    html = "<i class='ic ic-info-circle'></i>&nbsp;複数のジャンルを１つにまとめます";
                    break;
                case "btn-add-category-to-form":
                    html = "<i class='ic ic-info-circle'></i>&nbsp;ジャンルを選択する";
                    break;
                case "btn-add-maker-to-group":
                    html = "<i class='ic ic-info-circle'></i>&nbsp;メーカーを保存して選択する";
                    break;
                case "btn-add-maker-to-form":
                    html = "<i class='ic ic-info-circle'></i>&nbsp;メーカーを選択する";
                    break;
            }
            if (html != '') {
                tip.html(html);
            }
        },
        containerCss: function (css, _dom) {
            return {
                borderColor: 'transparent',
                maxWidth: '100%',
                whiteSpace: 'normal',
            }
        }
    };
    $("#btn-edit-report").jTip(tip, config);
    $("#btn-update-report").jTip(tip, config);

    //類目tip
    let _categorySelector = $(window.categoryApp.$el);
    let _categoryTipParent = _categorySelector.find("#btn-add-category-to-form").parent().addClass('position-relative');
    let categoryConfig = Object.assign(config, { parent: _categoryTipParent });

    _categorySelector.find("#btn-add-category-to-form").jTip(tip, categoryConfig);
    _categorySelector.find("#btn-add-category-to-group").jTip(tip, categoryConfig);

    //maker tip
    let _makerTipParent = $("#btn-add-maker-to-form").parent();
    let makerTipConfig = Object.assign(config, { parent: _makerTipParent });
    $("#btn-add-maker-to-form").jTip(tip, makerTipConfig);
    $("#btn-add-maker-to-group").jTip(tip, makerTipConfig);
}

