/**
 * 初始化 report list vue
 */
function initReportList() {
    var data = {
        dataLoaded: false,
        reportList: [],
        reportConfig: window.reportConfig,
    };
    Vue.component('report-item', {
        props: ['content', 'index'],
        template: "#report-item-template",
        methods: {
            //刪除報告
            deleteReport: function (index) {
                let reportid = window.reportListApp.reportList[index].reportid;
                let options = {
                    title: "レポートを削除しますか？",
                    confirmText: "レポートを削除",
                    cancelText: 'キャンセル',
                }
                jConfirm("作成したレポートを削除しようとしています。", options, function (r) {
                    if (r) {
                        window.reportListApp.reportList.splice(index, 1);
                        myAjax({
                            url: '/statPro/report/apidatas',
                            data: {
                                method: 'put',
                                controller: 'reports',
                                post: {
                                    reportid: reportid,
                                    isDelete: 1
                                }
                            },
                            success: function (data) {
                            }
                        });
                    }
                }
                );
            },
            getDeMonths: function (startDate, endDate) {
                //用-分成数组
                date1 = startDate.split("-");
                date2 = endDate.split("-");
                //获取年,月数
                var year1 = parseInt(date1[0]),
                    month1 = parseInt(date1[1]),
                    year2 = parseInt(date2[0]),
                    month2 = parseInt(date2[1]),
                    //通过年,月差计算月份差
                    months = (year2 - year1) * 12 + (month2 - month1) + 1;
                return months;
            }
        }
    });
    //vue实例
    Object.assign(window, {
        reportListApp: new Vue({
            el: "#report-ul",
            data: data,
            watch: {
                reportList: function () {
                    alignIcon();
                    //輪詢report的狀態
                    this.queryReportStatus();
                },
            },
            methods: {
                queryReportStatus: function () {
                    let timeDelay = 10000;
                    if (this.queryFunc != undefined) {
                        return true;
                    };
                    //等待或者執行中的報告
                    let reports = this.reportList.filter(function (v) {
                        return ['0', '1'].indexOf(v.status) >= 0;
                    });
                    if (reports.length > 0) {
                        jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;レポート更新出来たらお知らせします', { theme: 'info', duration: 2000, position: 'top' });
                    } else {
                        return true;
                    }
                    queryStatus(this);
                    this.queryFunc = setInterval(queryStatus, timeDelay, this);
                    //查詢status
                    function queryStatus(reportListApp) {
                        let rids = [];
                        for (var i in reportListApp.reportList) {
                            let report = reportListApp.reportList[i];
                            if ([0, 1].indexOf(parseInt(report.status)) >= 0) {
                                rids.push(report.reportid);
                            };
                        }
                        if (rids.length == 0) {
                            clearInterval(reportListApp.queryFunc);
                            reportListApp.queryFunc = undefined;
                            return true;
                        };
                        myAjax({
                            url: '/statPro/report/apidatas',
                            data: {
                                controller: 'reports',
                                method: 'get',
                                get: {
                                    reportid: rids.join(','),
                                    type: 'status',
                                },
                            },
                            success: function (data) {
                                if (!data.success || !data.data) {
                                    return true;
                                };
                                let statusDatas = data.data;
                                let flag = false;
                                window.reportListApp.reportList.map(function (v) {
                                    if (statusDatas[v.reportid] != undefined && statusDatas[v.reportid] != v.status) {
                                        flag = true;
                                        v.status = statusDatas[v.reportid];
                                    }
                                });
                                if (flag) {
                                    jBottomAlert('<i class="ic ic-info-circle"></i>&nbsp;レポート更新されました！', { theme: 'success', position: 'top', duration: 5000 });
                                }
                            },
                            error: function () {

                            }
                        });
                    }

                },
            }
        }),
        updateReportListApp: function (obj) {
            Object.assign(data, obj);
        },
        //ajax 獲取 report 列表
        getReportList: getReportList,
        //把某一個li 標記為active
        activateReportLi: activateReportLi,
        //更新某一個report
        updateReportById: updateReportById,
    });

    //获取report 列表
    getReportList();

    //点击report li的切换效果
    let _main = $("#main"), _ul = $("#report-ul"), _form = $("#report-form"), _icon = $("#active-report-pointer");
    let activeReport = undefined, //activeReport:正在查看的report id
        _activeLi = undefined,  //正在查看的report
        toggleClassName = 'show-report-form', //切换效果使用的html类名称 
        isAnimation = false; //动画执行标记

    bindListen();

    function bindListen() {
        _ul.delegate('.btn-view-form', 'click', function (e) {
            let _btn = $(e.currentTarget);
            //报告数满的时候不允许添加报告
            let _rid = _btn.data('index');

            let formData = data.reportList[_rid];

            //更新window.formApp 的 data
            updateReportFormApp(formData);

            activateReportLi(_btn.data('reportid'));
        });

        //window resize 重新对齐指针
        $(window).on('resize', alignIcon);

        //点击表单关闭按钮 关闭表单
        $("#report-form .icon-close-form").on('click', function () {
            //需要重新给form的datetimepicker设置range
            $('#startDate').myDatePicker('destroy');
            $('#endDate').myDatePicker('destroy');
            let maxDate = window.defaultUserDateRange.maxDate;
            let minDate = window.defaultUserDateRange.minDate;
            initDatepicker(minDate, maxDate);
            activateReportLi();
        });


    }

    function getReportList() {
        var params_1 = {
            flag: 0,//用于后台处理数据识别
            controller: 'reports',
            method: 'GET',
            get: {},
            post: {}
        };
        updateReportListApp({
            dataLoaded: false,
        });
        GetApiData(params_1, function (data) {
            updateReportListApp({
                reportList: (data != null && data.data != undefined && data.data != null) ? data.data : [],
                dataLoaded: true
            });
        });
    }


    function activateReportLi(reportId) {
        //动画执行时禁止点击
        if (isAnimation) {
            return true;
        }

        if (window.reportForms == undefined) {
            window.reportForms = {};
        }
        isAnimation = true;
        if (_activeLi != undefined) {
            _activeLi.removeClass('active');
        }
        //無參數的時候 執行關閉form的行為
        if (reportId == undefined || reportId == null) {
            _icon.fadeOut(500);
            //隐藏
            activeReport = undefined;
            _form.fadeOut(500, function () {
                if (window.formApp.isEnlarged) {
                    window.formApp.isEnlarged = false;
                }
                _form.hide();
                _main.removeClass(toggleClassName);
                isAnimation = false;
            });
        } else {
            //显示
            if (reportId == 0) {
                window.formApp.isNew = true;
            } else {
                window.formApp.isNew = false;
            }
            activeReport = reportId;
            _activeLi = _ul.find('.report-li[data-reportid="' + activeReport + '"]').addClass('active');
            alignIcon();
            _main.addClass(toggleClassName);
            _form.removeClass('animation-active');
            //下一帧重新渲染动画
            requestAnimationFrame(function () { _form.addClass('animation-active'); });
            if (_params['isPc']) {
                //pc端 显示_form
                setTimeout(function () {
                    _form.show();
                    _icon.show();
                    isAnimation = false;
                }, 500);
            } else {
                //mobile端 显示form
                _form.show().bottomBar({
                    title: '',
                    onClose: function () {
                        _form.hide();
                        isAnimation = false;
                        activeReport = undefined;
                    },
                    height: _params['icPc'] ? 'calc(100vh - 15px)' : 'calc(100vh - 100px)',
                    containerCss: { fontFamily: _params['fontFamily'] }
                })
            }
        };
    }

    //對齊icon pointer
    function alignIcon() {
        if (_activeLi == undefined) {
            return true;
        };
        let reportIds = window.reportListApp.reportList.map(function (v) { return parseInt(v.reportid); });
        if (_activeLi.data('reportid') != '0' && reportIds.indexOf(parseInt(_activeLi.data('reportid'))) < 0) {
            //報告刪除
            activateReportLi(undefined);
        } else {
            setTimeout(function () {
                _activeLi = _ul.find('.report-li[data-reportid="' + activeReport + '"]').addClass('active');
                if (_activeLi.length == 0) {
                    return true;
                }
                _icon.css({
                    top: _activeLi.offset()['top'] - _ul.offset()['top'] + _activeLi.outerHeight() / 2 - _icon.outerHeight() / 2,
                });
                _activeLi.addClass('active');
            }, window.reportListApp.reportList.length <= 1 ? 400 : 0);
        }

    };


    //更新某一個report
    function updateReportById(reportid, sync) {
        //sync 是否 同步vue
        var sync = arguments.length > 1 ? arguments[1] : true;
        myAjax({
            url: '/statPro/report/apidatas',
            data: {
                mid: false,
                controller: 'reports',
                method: 'get',
                get: {
                    mid: 0,
                    reportid: reportid,
                }
            },
            success: function (data) {
                //更新report
                for (var i in window.reportListApp.reportList) {
                    let report = window.reportListApp.reportList[i];
                    if (report.reportid == reportid) {
                        if (sync) {
                            Vue.set(window.reportListApp.reportList, i, data.data)
                        } else {
                            window.reportListApp.reportList[i] = data.data;
                        }
                        break;
                    }
                }
            }
        });
    }
}



