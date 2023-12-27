
if (Object.assign == undefined) {
    Object.assign = $.extend;
}

// "use strict";
$(document).ready(function () {

    Waves.init();
    //加载_params 和 config
    initParams();
    initUserConfig();
    //添加自定义事件
    initMyEvent();

});

function initParams() {
    let _body = $('body');
    let writableKeys = [];//window._params里面可以被改变的值，默认是不可以被修改的
    var _params = {
        explorer: getExplorer(),
        isIE: (getExplorer() == 'ie'),
        isPc: isPC(),
        fontFamily: "Hiragino Sans, \"ヒラギノ角ゴシック\", Hiragino Kaku Gothic ProN, \"ヒラギノ角ゴ ProN W3\", Roboto, \"Droid Sans\", YuGothic, \"游ゴシック\", Meiryo, \"メイリオ\", Verdana, \"ＭＳ Ｐゴシック\", sans-serif",
        errorMessage: "ご不便をおかけし申し訳ございません。<br>サーバーと通信エラーが発生しました。<br>しばらく時間をおいて再度確認してください。",
        pageLoadTime: new Date(), //记录界面加载的开始时间
        //ic 的 unicodes
        unicodes: {
            'heart': '&#xea26',
            'swords': '&#xeb5a',
            'yahoo-sm': '&#xeb5e;',
            'rakuten-sm': '&#xeb60;',
            'amazon-sm': '&#xeb5f;',
            'categroup-sm': '&#xeb5d;',
        },
        svgs: {
            //正三角
            'caretUp': "data:image/svg+xml,%3Csvg class='svg-caret-up icon' viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cpath fill='red' d='M858.9 689L530.5 308.2c-9.4-10.9-27.5-10.9-37 0L165.1 689c-12.2 14.2-1.2 35 18.5 35h656.8c19.7 0 30.7-20.8 18.5-35z'/%3E%3C/svg%3E",
            //倒三角
            'caretDown': "data:image/svg+xml,%3Csvg class='svg-caret-down icon' viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cpath fill='red' d='M840.4 300H183.6c-19.7 0-30.7 20.8-18.5 35l328.4 380.8c9.4 10.9 27.5 10.9 37 0L858.9 335c12.2-14.2 1.2-35-18.5-35z'/%3E%3C/svg%3E",
            //正方形
            'square': "data:image/svg+xml,%3Csvg transform='scale(0.8)' class='svg-square icon' viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cpath fill='red' d='M.01 0h1023.98v1023.979H.01V0z'/%3E%3C/svg%3E",
            //圆
            'circle': "data:image/svg+xml,%3Csvg class='svg-circle icon' viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cpath fill='red' d='M249.252 512a262.748 262.748 0 1 0 525.496 0 262.748 262.748 0 1 0-525.496 0z'/%3E%3C/svg%3E",
            //菱形
            "diamond": "data:image/svg+xml,%3Csvg class='svg-diamond icon' viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cpath fill='red' d='M517.172 10.343L1024 517.172 517.172 1024 10.343 517.172z'/%3E%3C/svg%3E",
            //五角星
            'star': "data:image/svg+xml,%3Csvg  class='svg-star icon' viewBox='0 0 1051 1024' xmlns='http://www.w3.org/2000/svg' width='131.375' height='128'%3E%3Cpath fill='red' d='M525.838 852.41l-326.573 149.45 41.513-357.017L0 381.924l351.481-69.189L525.838 0l174.357 312.735 351.48 69.19-240.778 262.918 41.514 357.016z' /%3E%3C/svg%3E",
            //选中全部
            'selectAll': "data:image/svg+xml,%3Csvg class='svg-select-all icon' viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cpath d='M0 512a512 512 0 1 0 1024 0A512 512 0 1 0 0 512z' fill='red'/%3E%3Cpath d='M548.538 725.41h-58.414l-41.891-118.923H277.41l-39.564 118.924h-58.414l156.16-434.502h56.552l156.393 434.502zM431.71 557.383l-61.905-180.597c-1.862-5.818-3.957-15.825-6.284-30.254h-1.396c-1.862 13.033-4.19 23.273-6.517 30.254l-61.44 180.597H431.71zM600.902 725.41V266.24H652.8v459.17h-51.898zm144.29 0V266.24h51.899v459.17h-51.898z' fill='%23FFF'/%3E%3C/svg%3E",
            //樂天
            //'rakuten': "data:image/svg+xml,%3Csvg style=%22background:%23bf1200%22 xmlns=%22http://www.w3.org/2000/svg%22 xmlns:xlink=%22http://www.w3.org/1999/xlink%22 version=%221.1%22 id=%22Isolation_Mode%22 x=%220px%22 y=%220px%22 viewBox=%220 0 120 120%22 xml:space=%22preserve%22%3E%3Cstyle type=%22text/css%22%3E	.st0%7Bfill:white;%7D%3C/style%3E%3Cg%3E	%3Cpolygon class=%22st0%22 points=%2234,107.2 21.5,96.7 108.8,96.7  %22/%3E	%3Cpath class=%22st0%22 d=%22M48.1,88.9V65.8h10l17.4,23.1h17.7L72.3,61c6.5-4.7,10.8-12.3,10.8-21c0-14.2-11.5-25.7-25.7-25.7H34v74.6   H48.1z M48.1,28.5h9.3C63.8,28.5,69,33.6,69,40c0,6.4-5.2,11.6-11.6,11.6h-9.3V28.5z%22/%3E%3C/g%3E%3C/svg%3E",
            'rakuten': 'data:image/svg+xml;base64,PCEtLSBHZW5lcmF0ZWQgYnkgSWNvTW9vbi5pbyAtLT4KPHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjEwMjQiIGhlaWdodD0iMTAyNCIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCI+Cjx0aXRsZT48L3RpdGxlPgo8ZyBpZD0iaWNvbW9vbi1pZ25vcmUiPgo8L2c+CjxwYXRoIGQ9Ik02NTUuNzg4IDYwMC4wNDV2LTAuNDY1Yy0xMS40OS0xMS45NC0yMy44ODgtMjMuODg4LTM4LjU4OC0zNS4zNzIgMTAwLjE0LTMxLjY5NSAxNTYuMTg5LTEwNy45NTMgMTU2LjE4OS0yMTQuOTkgMC05Ni40NjMtNTAuOTg1LTE3Ny43OC0xMjkuNTQtMjA4LjA5Ny0zNy42NjEtMTQuMjM1LTk0LjYzNS0yMS4xMzEtMTc0LjU2NS0yMS4xMzFoLTI5NC45MTN2Nzg0aDE5MC4xODV2LTMwOS40NjNjNTYuMjE3IDAgNTMuMzczIDkuMDMwIDczLjQ5OCAzMC43ODIgMjMuNDQ3IDI1LjYyNSAxMDIuNzMgMTUwLjc2MyAxODUuMTMyIDI3OC42OTFoMjI2LjQ3Yy05My4xOTgtMTU1LjM4MS0xNjAuMjU3LTI2Ny4wMzItMTkzLjg2Mi0zMDMuOTU1ek0zNjQuNTM1IDI5MC40MjhjNDAuMTI3LTAuMTIzIDE0MS4zNDItMC42NjQgMTU5LjQwMyAxLjgzOCAzNi4yODcgNi40MzUgNTQuNjYgMjguNDg1IDU0LjY2IDY2LjE1IDAgMzMuMDczLTEzLjc4NSA1NS41ODgtMzkuOTYgNjQuNzY4LTI5LjYyMyAxMC41ODQtMTMyLjM2NyA3LjM1Mi0xNzQuMTAzIDcuMzUyeiIgZmlsbD0icmVkIj48L3BhdGg+Cjwvc3ZnPgo=',
            //雅虎
            // 'yahoo': "data:image/png;base64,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",
            'yahoo': "data:image/svg+xml;base64,PCEtLSBHZW5lcmF0ZWQgYnkgSWNvTW9vbi5pbyAtLT4KPHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjEwMjQiIGhlaWdodD0iMTAyNCIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCI+Cjx0aXRsZT48L3RpdGxlPgo8ZyBpZD0iaWNvbW9vbi1pZ25vcmUiPgo8L2c+CjxwYXRoIGQ9Ik00MTQuMzk1IDkwNGgxOTQuMjEydi0zMjcuNjg2bDI4OS43MTItNDU2LjMxNGgtMjI2LjM1N2wtMTU2Ljg3MyAyNjguNTUyLTE2MC4xNTYtMjY4LjU1MmgtMjI5LjIxM2wyODguNjk2IDQ1NS4yODN6IiBmaWxsPSIjYjA2ZmFhIj48L3BhdGg+Cjwvc3ZnPgo=",
            //亞馬遜
            // 'amazon': "data:image/png;base64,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",
            'amazon': "data:image/svg+xml;base64,PCEtLSBHZW5lcmF0ZWQgYnkgSWNvTW9vbi5pbyAtLT4KPHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjEwMjQiIGhlaWdodD0iMTAyNCIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCI+Cjx0aXRsZT48L3RpdGxlPgo8ZyBpZD0iaWNvbW9vbi1pZ25vcmUiPgo8L2c+CjxwYXRoIGQ9Ik00MTYuMDI5IDEyMGwtMjk2LjAyOSA3ODRoMjAzLjgxNmw1OC41NjktMTY2Ljk1MWgyNTEuMzk1bDYxLjk1NiAxNjYuOTUxaDIwOC4yNzRsLTMwNC44MDQtNzg0ek00NDIuNTU3IDU2Ny4yNzZsNjMuNjU5LTE4MS4xMjkgNjQuOTExIDE4MS4xMjl6IiBmaWxsPSIjZjVhMjQ4Ij48L3BhdGg+Cjwvc3ZnPgo=",
        },
        //一些文本轉換
        text: {
            'msg': {
                'loading': 'Loading...',
                'nodata': 'ヒント：データがありません。条件を変更してみてください。',
                'nogrowth': 'ヒント：比較期間を設定すれば、成長率が閲覧できます。',
                'nogap': 'ヒント：比較期間を設定すれば、単価差分が閲覧できます。',
                'nomaker': 'ヒント：メーカーを選択してください。',
            },
            'bar': {
                'norange': '価格帯の範囲を設定してください。',
                'duplirange': '価格帯重複はできません。',
                'outofrange': '価格範囲内の数字を設定してください。',
                'tooltiptip': '(クリックで価格帯の詳細をもっと見る)',
            },
        },
        text_CN: {
            'msg': {
                'loading': '加载中...',
                'nodata': '提示：所选择的条件下没有数据。',
                'nogrowth': '提示：显示增长率需要选择两个时间段。',
                'nogap': '提示：显示单价差需要选择两个时间段。',
                'nomaker': '提示：需要选择Maker。',
            },
            'bar': {
                'norange': '请指定每一个价格段的最大和最小价格',
                'duplirange': '价格段不能重叠',
                'outofrange': '请在可执行范围内添加价格',
                'tooltiptip': '(点击显示该价格段的详细分布)',
            },
        }
    }
    //一些处理
    _body.addClass("is-" + _params['explorer']);
    _body.addClass('is-' + (_params['isPc'] ? 'Pc' : 'Mobile'));
    //提示IE
    if (_params['isIE']) {
        jBottomAlert("<span class='flex-block flex-center'><i class='fa  fa-exclamation-circle' style='font-size:18px'></i> 快適にご利用いただくために、Chrome Edge とMozilla Firefoxの最新バージョンをおすすめします(<a a target='_blank' href='https://www.google.co.jp/intl/ja/chrome/' class='ec-link standard-link top-arrow' style='color:#08a0e3'><i class='fa fa-chrome'> Chrome </i></a>&nbsp;\
        <a target='_blank' href='https://www.microsoft.com/ja-JP/edge' style='color:#08a0e3'><i class='fa fa-edge'>Edge</i></a>&nbsp;\
        |&nbsp;<a target='_blank' href='https://www.mozilla.org/ja/firefox/new/'class='ec-link standard-link top-arrow' style='color:#08a0e3'><i class='fa fa-firefox'> Firefox</i></a></span>) <a class='ec-link standard-link top-arrow' style='color:white' onclick='noMoreAlert(this)'> このヒントを隠す</a>", {
            duration: -1,// 10000=10s
            theme: 'danger',
            panelCss: { lineHeight: 3 }
        });
    }
    //赋值给window._params 并且设置为不可写
    for (var i in _params) {
        Object.defineProperty(_params, i, { writable: writableKeys.indexOf(i) > -1, value: _params[i] });
    }
    Object.defineProperty(window, '_params', {
        writable: false,
        value: _params,
    });
}


/**
 * 加載用戶的一些配置 nintUserStorage nintUserDb
 * nintUserDb从 indexedDb中取数据 暂时没有做相关js
 * 增加了对象更新的限制：
 * ① 不允许直接通过window.nintUserStorage={}来更新这个对象,但是可以window.nintUserStorage.attr=value来添加属性，但是不会自动同步到local
 *   可以通过setStorage(name,value)来增加属性（会同步更新到localStorage(其他clear,get,sync方法见代码)
 * ② 对于通过setStorage添加的属性，无法通过  window.nintUserStorage.attr=value来更新，只能通过setStorage来更新；
 *     
 */
function initUserConfig() {
    let storageName = 'user-storage';
    let nintUserStorage = JSON.parse(window.localStorage.getItem(storageName));
    let nintUserDb = {};
    if (nintUserStorage == null) {
        nintUserStorage = {};
    };
    //给nintUserStorage 设置get set方法
    for (var i in nintUserStorage) {
        listenStorage(i, nintUserStorage[i]);
    }
    //传递给window 并且禁止直接修改window.nintUserStorage;
    Object.defineProperty(window, 'nintUserStorage', {
        set: function (value) {
            if (window.nintUserStorage == undefined) {
                nintUserStorage = value;
            }
        },
        get: function () {
            return nintUserStorage;
        }
    });
    Object.assign(window, {
        setStorage: setStorage,
        syncStorage: function () {
            window.localStorage.setItem(storageName, JSON.stringify(nintUserStorage));
        },
        clearStorage: function (name) {
            window.setStorage(name, undefined);
        },
        deleteStorage: function (name) {
            window.setStorage(name, {});
        },
        getStorage: function (name, defaultValue) {
            var defaultValue = arguments.length < 2 ? undefined : arguments[1];
            return arguments.length == 0 ? nintUserStorage :
                (nintUserStorage[name] == undefined ? defaultValue : nintUserStorage[name]);
        },
    });
    window.nintUserStorage = nintUserStorage;
    window.nintUserDb = nintUserDb;
    function setStorage(name, value, sync) {
        var sync = arguments.length > 2 ? arguments[2] : true;
        if (Object.keys(nintUserStorage).indexOf(name) < 0) {
            listenStorage(name, value);
        } else {
            nintUserStorage[name] = value;
        }
        if (sync) {
            window.syncStorage();
        }
    }
    function listenStorage(name, value) {
        let oldValue = value;
        Object.defineProperty(nintUserStorage, name, {
            enumerable: true,
            get: function () {
                return oldValue;
            },
            set: function (newValue) {
                if (arguments.callee.caller != setStorage) {
                    return true;
                }
                oldValue = newValue;
            },
        });
    }
}


Date.prototype.Format = function (fmt) {
    var o = {
        "m+": this.getMonth() + 1, //月份 
        "d+": this.getDate(), //日 
        "h+": this.getHours(), //小时 
        "i+": this.getMinutes(), //分 
        "s+": this.getSeconds(), //秒 
    };
    if (/(y+)/.test(fmt)) {
        fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
    }
    for (var k in o) {
        if (new RegExp("(" + k + ")").test(fmt)) {
            fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
        }
    }

    return fmt;
}

/**
 * 判断是否为移动设备
 */
var isPC = function () {
    var userAgentInfo = navigator.userAgent.toLowerCase();
    var Agents = new Array("android", "iphone", "symbianOS", "windows phone", "ipad", "ipod");
    var flag = true;
    for (var v = 0; v < Agents.length; v++) {
        if (userAgentInfo.indexOf(Agents[v]) > 0) { flag = false; break; }
    }
    return flag;
}


//自定义trim
function myTrim(x) {
    return x.replace(/^\s+|\s+$/gm, '');
}



function initDatetimePicker() {
    $("input.date-time-picker").each(function () {
        $(this).myDatePicker({
            view: $(this).data('view') ? parseInt($(this).data('view')) : 2, // 0 1 2 年 月 日
            format: $(this).data('format') ? $(this).data('format') : 'yyyy-mm-dd',
            startDate: $(this).data('startdate') ? $(this).data('startdate') : '2014-01-01 00:00:00',
            endDate: $(this).data('enddate') ? $(this).data('enddate') : (new Date()).Format("yyyy-mm-dd hh:ii:ss"),
            parent: $(this).data('date-parent') ? $(this).data('date-parent') : 'body',
        });
    });
}



/**
 * 是否为IE
 */
function getExplorer() {
    var explorer = window.navigator.userAgent,
        compare = function (s) { return (explorer.indexOf(s) >= 0); },
        ie11 = (function () { return ("ActiveXObject" in window) })();
    if (compare("MSIE") || ie11) {
        return 'ie';
    }
    else if (compare("Firefox") && !ie11) {
        return 'Firefox';
    }
    else if (compare("Chrome") && !ie11) {
        if (explorer.indexOf("Edge") > -1) {
            return 'Edge';
        } else {
            return 'Chrome';
        }
    }
    else if (compare("Opera") && !ie11) { return 'Opera'; }
    else if (compare("Safari") && !ie11) { return 'Safari'; }
}


//文件名只允许数字
function limitNumber(selector) {
    selector = arguments[0] ? arguments[0] : "input[type='number']";
    var reg = /[^0-9]*$/g;//edge用\d 不对
    arr = [32];
    $("main").delegate(selector, 'input', function (e) {
        $(this).val($(this).val().replace(reg, ''));
    });
    $("main").delegate(selector, 'compositionend', function (e) {
        $(this).val($(this).val().replace(reg, ''));
    });
}


// 自定义的slideUp 方法
function mySlideUp(dom, inOptions) {
    let options = {
        notInMobile: false, //只在pc下执行
        time: 500,
        afterSlide: null,
        limitTarget: false,
    }
    if ($(dom).hasClass('clicked')) {
        //防止连续点击造成的显示错误
        return true;
    }

    let _dom = $(dom);
    options = $.extend(options, inOptions);
    if (!_params['isPc'] && options['notInMobile']) {
        return true;
    }

    let arrDom = ["INPUT", "LABEL", 'H5', 'DIV', 'BUTTON'];
    if (event != undefined && event.target != event.currentTarget && options['limitTarget']) {
        return false;
    }

    //start

    selector = $(dom).data("slide-target");
    let length = $(selector).length
    if (length != 0) {
        $(dom).addClass('clicked');
        if ($(dom).hasClass('slideUp')) {
            _dom.removeClass('slideUp').addClass('slideDown');
        } else {
            _dom.removeClass('slideDown').addClass('slideUp');
        }
    }
    $(selector).each(function (index) {
        let _this = $(this);
        if (_this.is(":visible")) {
            _this.addClass('sliding');
            _this.slideUp(options['time'], function () {
                _this.removeClass("sliding").removeClass("slideDown").addClass("slideUp");
                if (typeof (options['afterSlide']) == 'function') {
                    options['afterSlide']();
                }
                if (index == (length - 1)) {
                    _dom.removeClass('clicked');
                }
            });
        } else {
            _this.addClass('sliding');
            _this.slideDown(options['time'], function () {
                _this.removeClass("slideUp").removeClass("sliding").addClass("slideDown");
                if (typeof (options['afterSlide']) == 'function') {
                    options['afterSlide']();
                }
                if (index == (length - 1)) {
                    _dom.removeClass('clicked');
                };
                _this.css('overflow', '');
            });
        }
    });
    return false;
}

//jquery mySlideup 方法
$.fn.mySlideUp = function (inOptions) {
    let options = {
        notInMobile: false, //只在pc下执行
        time: 500,
        afterSlide: null,
    }
    let _target = $(this);
    if (_target.hasClass('clicked')) {
        //防止连续点击造成的显示错误
        return true;
    }
    options = $.extend(options, inOptions);
    if (!_params['isPc'] && options['notInMobile']) {
        return true;
    }
    //start
    _target.each(function () {
        let _this = $(this);
        if (_this.is(":visible")) {
            _this.addClass('sliding');
            _this.slideUp(options['time'], function () {
                _this.removeClass("sliding").removeClass("slideDown").addClass("slideUp");
                if (typeof (options['afterSlide']) == 'function') {
                    options['afterSlide']();
                };
            });
        } else {
            _this.addClass('sliding');
            _this.slideDown(options['time'], function () {
                _this.removeClass("slideUp").removeClass("sliding").addClass("slideDown");
                if (typeof (options['afterSlide']) == 'function') {
                    options['afterSlide']();
                };
                _this.css('overflow', '');
            });
        }
    });
    return true;
}



/**
 * distance移动的距离;
 * dom：滚动条对应的元素
 */
function scrollAnimation(distance, dom, inOptions) {
    let options = {
        frame: 10,
    };
    options = $.extend(options, inOptions);
    let _dom = $(dom);
    let height = _dom.scrollTop();
    let count = 0;
    let limit = options['frame'];
    let num = (height - distance) / limit;
    let aniFunc;
    let result;
    move(height);
    result = {
        stop: function () {
            cancelAnimationFrame(aniFunc);
        }
    }
    listenMouseWheel();
    return result;

    function listenMouseWheel() {
        _dom.on('DOMMouseScroll mousewheel', function () {
            result.stop();
        });
    }
    function move() {
        if (count > limit || num == 0) {
            _dom.scrollTop(distance);
            return false;
        }
        _dom.scrollTop(height);
        height -= num;
        count++;
        aniFunc = requestAnimationFrame(move);
    }
}


/**
 * 判断是否为数组
 */
function isArray(a) {
    return Object.prototype.toString.call(a) == '[object Array]';
}





/**
 * 添加自定义事件
 */
function initMyEvent() {
    /**
     * start: drag开始
     * end:drag结束
     * move:drag移动
     * moveTarget(为了更好的拖拽体验，建议配置这个参数):监听鼠标移动的jquery对象是哪一个，因为拖拽目标可能会和鼠标指针有错位，所以拖拽时不一定要求鼠标指针要在目标上，保证在moveTarget上面即可
     * delegateTarget:jquery对象，指定后，监听将通过事件代理的方式绑定给delegateTarget;
     * 事件e: 即为jquery事件对象，常用的参数有e.pageX e.pageY,(其他自行查阅jquery文档 )  
     * myDrag方法兼容了移动端的touch事件,并在touch触发时计算出e.pageX,e.pageY
     * move:function(e)：在move触发时，计算出相对于上一次move移动的距离并且赋给事件e: e.myDragX, e.myDragY;
     */
    $.fn.myDrag = function (inOptions) {
        let options = {
            start: function (e) { return true },
            move: function (e) { },
            end: function (e) { },
            moveTarget: undefined,
            delegateTarget: '',//事件代理 设置的时侯this是用来代理事件的
        };
        options = $.extend(options, inOptions);
        _document = $(document);
        this.each(function () {
            let _this = $(this);
            let mousedownDrag = false;
            let indexX = 0, indexY = 0;
            let _moveTarget = options['moveTarget'] == undefined ? _this : options['moveTarget'];
            bindListen();
            function bindListen() {
                _document.on('mouseup touchend', mouseupHandler);
                if (options['delegateTarget'] == '') {
                    _moveTarget[0].addEventListener('mousemove', mousemoveHandler);
                    _moveTarget[0].addEventListener('touchmove', mousemoveHandler);
                    // _moveTarget[0].addEventListener('mouseout',mouseupHandler)
                    _this[0].addEventListener('mousedown', mousedownHandler);
                    _this[0].addEventListener('touchstart', mousedownHandler);
                } else {
                    _this.delegate(options['delegateTarget'], 'mousemove', mousemoveHandler);
                    _this.delegate(options['delegateTarget'], 'touchmove', mousemoveHandler);
                    _this.delegate(options['delegateTarget'], 'mousedown', mousedownHandler);
                    _this.delegate(options['delegateTarget'], 'touchstart', mousedownHandler);
                }


                function mousedownHandler(e) {
                    processEvent(e);
                    if (options['start'].call(_this[0], e) == false) {
                        return true;
                    }
                    mousedownDrag = true;
                    indexX = e.pageX;
                    indexY = e.pageY;
                }
                function mouseupHandler(e) {
                    if (mousedownDrag == false) {
                        return true;
                    }
                    //mouseout 到 moveTarget 外部
                    if (e.type == 'mouseout' && _moveTarget[0] != e.relatedTarget && _moveTarget[0].contains(e.relatedTarget)) {
                        return true;
                    }
                    //冒泡事件
                    processEvent(e);
                    options['end'].call(_this[0], e);
                    mousedownDrag = false;
                }
                function mousemoveHandler(e) {
                    if (mousedownDrag == false) {
                        return true;
                    }
                    processEvent(e);
                    e.myDragX = e.pageX - indexX;
                    e.myDragY = e.pageY - indexY;
                    options['move'].call(_this[0], e);
                    indexX = e.pageX;
                    indexY = e.pageY;
                }
            }
        });


    }


    //处理mobile 事件 将移动端event.targetTouches[0].pageX Y 给 jquery event.pageX Y
    function processEvent(e) {
        //非touch事件
        if (typeof TouchEvent != 'function' || !(e instanceof TouchEvent)) {
            return e;
        }
        let _touch = e.targetTouches[0] ? e.targetTouches[0] : e.changedTouches[0];
        e.pageX = _touch.pageX;
        e.pageY = _touch.pageY;
        return e;
    }
}



/**
 * 自定義的ajax方法
 */
function myAjax(options) {
    let defaultOptions = {
        type: "POST",
        dataType: 'json',
        url: "",
        data: {},
        success: function (data) {
        },
        error: function () { },
    };
    $.extend(defaultOptions, options);

    const errorFunc = options['error'] ? options['error'] : function () {
        jAlert(_params['errorMessage']);
    }

    defaultOptions['error'] = function (e) {
        //ajax中断时不视为error
        if (e.readyState <= 2) {
            return true;
        };
        errorFunc();
    };

    return $.ajax(defaultOptions);
};




/**
 * 界面滾動到指定位置
 */
function initScrollPosition() {
    setTimeout(function () {
        $(window).scrollTop($("#main").offset()['top'])
    });
}

/**
 * 向后端API请求数据的统一方法
 */
function GetApiData(params, callback, error) {
    var callback = arguments.length >= 2 ? arguments[1] : function () { };
    var callerror = arguments.length >= 3 ? arguments[2] : function () { jAlert(_params['errorMessage']); };
    $.ajax({
        url: '/statPro/report/apidatas',
        type: "POST",
        data: params,
        dataType: 'json',
        success: callback,
        error: function (e) {
            //终止时不视为error
            if (e.readyState <= 2) {
                return true;
            }
            callerror(e);
        }
    });
}



//自定义transform Matrix 类
/**
 *  a  c  e  
 *  b  d  f
 *  0  0  1
 */
(function (w) {
    if (w.isArray == undefined) {
        w.isArray = function (a) {
            return Object.prototype.toString.call(a) == '[object Array]';
        }
    }
    w.Matrix = function (a, b, c, d, e, f) {
        let params;
        if (arguments.length === 0 || arguments[0] === 'none' || arguments[0] === '') {
            return new Matrix(1, 0, 0, 1, 0, 0);
        } else if (isArray(a)) {
            params = a;
        } else if (typeof a === 'string') {
            a = a.replace(/[^\d,.-]/g, '');
            params = a.split(',');
            for (var i in params) {
                params[i] = parseFloat(params[i]);
            }
        } else {
            params = [a, b, c, d, e, f];
        }
        if (this == window) {
            return "matrix(" + params.join(',') + ")";
        }
        this.a = params[0];
        this.b = params[1];
        this.c = params[2];
        this.d = params[3];
        this.e = params[4];
        this.f = params[5];
        return this;
    };
    Matrix.prototype = {
        clone: function (obj) {
            if (this instanceof Matrix) {
                Object.keys(this).forEach(function (v) {
                    this[v] = obj[a];
                }, this);
                return this;
            }
            return new Matrix(obj.a, obj.b, obj.c, obj.d, obj.e, obj.f);
        },
        multi: function (m) {
            if (!(m instanceof Matrix)) {
                return false;
            }
            let arr = [
                this.a * m.a + this.c * m.b,
                this.b * m.a + this.d * m.b,
                this.a * m.c + this.c * m.d,
                this.b * m.c + this.d * m.d,
                this.a * m.e + this.c * m.f + this.e,
                this.b * m.e + this.d * m.f + this.f,
            ];
            return new Matrix(arr);
        },
        add: function (m) {
            if (!(m instanceof Matrix)) {
                return false;
            }
            return new Matrix([
                this.a + m.a,
                this.b + m.b,
                this.c + m.c,
                this.d + m.d,
                this.e + m.e,
                this.f + m.f,
            ]);
        },
        sub: function (m) {
            if (!(m instanceof Matrix)) {
                return false;
            }
            return new Matrix([
                this.a - m.a,
                this.b - m.b,
                this.c - m.c,
                this.d - m.d,
                this.e - m.e,
                this.f - m.f,
            ]);
        },
        toString: function () {
            let params = [this.a, this.b, this.c, this.d, this.e, this.f];
            return "matrix(" + params.join(',') + ")";
        }
    }

})(window);


/**
 * 自定义css 3d 变换矩阵
 * a d g j
 * b e h k
 * c f i l
 * 0 0 0 1
 */
(function (w) {
    w.Matrix3d = function (params) {
        if (arguments.length == 0 || arguments[0] == null || arguments[0] == '' || arguments[0] == 'none' || arguments[0] == undefined) {
            return new Matrix3d([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
        }
        if (typeof arguments[0] == 'string') {
            return new Matrix3d(params.split(',').map(function (v) { return v = parseFloat(v.replace(/matrix.*\(/, '')); }));
        }
        for (var index in params) {
            let v = params[index];
            let x = index % 4, y = parseInt(index / 4);
            if (this[x] == undefined) {
                this[x] = [];
            }
            this[x][y] = v;
        }
        return this;
    };
    Object.assign(Matrix3d.prototype, {
        multi: function (m) {
            if (!m instanceof Matrix3d) {
                return this;
            };
            let matrix3d = new Matrix3d();
            for (var i in matrix3d) {
                for (j in matrix3d[i]) {
                    matrix3d[i][j] =
                        this[i][0] * m[0][j] +
                        this[i][1] * m[1][j] +
                        this[i][2] * m[2][j] +
                        this[i][3] * m[3][j];
                }
            }
            return matrix3d;
        },
        toString: function () {
            let arr = [];
            for (var i = 0; i < 4; i++) {
                for (var j = 0; j < 4; j++) {
                    if (arr[j] == undefined) {
                        arr[j] = [];
                    }
                    arr[j][i] = this[i][j];
                }
            };
            return 'matrix3d(' + arr.map(function (v) { return v.join(','); }).join(',') + ")";
        }
    });
})(window);


/**
 * 获取屏幕缩放比例
 */
function detectZoom() {
    var ratio = 0,
        screen = window.screen,
        ua = navigator.userAgent.toLowerCase();

    if (window.devicePixelRatio !== undefined) {
        ratio = window.devicePixelRatio;
    }
    else if (~ua.indexOf('msie')) {
        if (screen.deviceXDPI && screen.logicalXDPI) {
            ratio = screen.deviceXDPI / screen.logicalXDPI;
        }
    }
    else if (window.outerWidth !== undefined && window.innerWidth !== undefined) {
        ratio = window.outerWidth / window.innerWidth;
    }

    if (ratio) {
        ratio = Math.round(ratio * 100);
    }
    return ratio;
}

/**
 * 转义html
 */
function htmlEncode(html) {
    var temp = document.createElement("div");
    (temp.textContent != null) ? (temp.textContent = html) : (temp.innerText = html);
    var output = temp.innerHTML;
    temp = null;
    return output;
}


/**
 * svg 转义 成兼容ie的编码
 */
function svgEncode(str, hasPrefix) {
    var hasPrefix = arguments.length > 1 ? arguments[1] : true;
    let a = str.split('');
    var arr = ['"', "%", "#", "{", "}", "<", ">"];
    var prefix = hasPrefix ? "data:image/svg+xml," : '';
    return prefix + a.map(function (v) {
        return arr.indexOf(v) >= 0 ? encodeURIComponent(v) : v;
    }).join('');
}

/**
 * 批量设置DOM属性
 * abcDef 会被拆开为 abc-def;
 */
function setAttrs(dom, obj) {
    for (var i in obj) {
        let attr = (i + '').split('').map(function (v) {
            return v.toLowerCase() == v ? v : ('-' + v.toLowerCase());
        }).join('');
        dom.setAttribute(attr, obj[i]);
    };
    return dom;
}

/**
 * 创建一个svg元素节点
 */
function createSvgEl(name) {
    return document.createElementNS("http://www.w3.org/2000/svg", name);
}


/**
 * 16进制颜色获取rgb
 */
function HexToRgb(color) {
    color = color.replace(/[^0-9A-Fa-f]/g, '');
    let rgb = { r: '', g: '', b: '' }, keys = Object.keys(rgb);
    for (let i = 0; i < 3; i++) {
        rgb[keys[i]] = parseInt('0x' + color.slice(i, 2), 16);
    }
    return rgb;
}
function HexToRgbStr(color) {
    let rgb = HexToRgb(color);
    return 'rgb(' + Object.values(rgb).join(',') + ")";
}


function isNumber(a) {
    return typeof a == 'number' && !isNaN(a);
}


function isNull(obj) {
    return Object.prototype.toString.call(obj) == "[object Null]"
}


/** 
*对格式化的数字进行处理 
*/
function Thous2Int(str) {
    if (str) {
        str = str.replace(/,/g, '');
    } else {
        str = 0;
    }
    return parseInt(str);
}


function Percent2Float(str) {
    if (str) {
        str = str.replace(/%/g, '');
    } else {
        str = 0;
    }
    return parseFloat(str);
}



/** 
* 需要获取事件冒泡的所有元素,Chrome有$event.path属性，FireFox和Safari没有
*/
function getEventPath($event) {
    //let path = ($event.composedPath && $event.composedPath()) || $event.path 2020/12/10不知道为什么composedPath()实装了但是返回值都是[]
    const path = $event.path,
        target = $event.target;
    if (path != null) {
        return (path.indexOf(window) < 0) ? path.concat(window) : path;
    }
    if (target === window) {
        return [window];
    }
    function getParents(node, memo) {
        memo = memo || [];
        const parentNode = node.parentNode;
        if (!parentNode) {
            return memo;
        } else {
            // console.log(memo);
            return getParents(parentNode, memo.concat(parentNode));
        }
    }
    return [target].concat(getParents(target), window);
}


/* js模拟sleep */
function sleep(millisecond) {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve()
        }, millisecond)
    })
}