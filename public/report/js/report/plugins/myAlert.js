
/**
 * jAlert jConfirm jBottomAlert
 * jBulletin : 公告栏
 * sideBar : 侧边栏
 * bottomBar : 底端栏
 * jLoading : 添加loading样式
 * myIntro  : 引导插件
 * jTip : tooltip
 */

//自定义trim
function myTrim(x) {
    return x.replace(/^\s+|\s+$/gm, '');
}
function isArray(o) {
    return Object.prototype.toString.call(o) == '[object Array]';
}
/**
 * 判断是否为移动设备
 */
var checkPC = function () {
    var userAgentInfo = navigator.userAgent.toLowerCase();
    var Agents = new Array("android", "iphone", "symbianOS", "windows phone", "ipad", "ipod");
    var flag = true;
    for (var v = 0; v < Agents.length; v++) {
        if (userAgentInfo.indexOf(Agents[v]) > 0) { flag = false; break; }
    }
    return flag;
};
/**
 * $()[0].removeBar
 * {}.removeBar
 */
; (function ($) {
    $.fn.bottomBar = function (inOptions) {
        var options = {
            body: "body",
            hasBackground: true,
            title: "",
            topTitle: "· Nint ·",
            height: "70vh",
            onClose: (function () { }),//关闭后的回调函数
            footerSpan: false,//是否显示footerSpan
            headerCss: {},
            headerClass: "",
            contentChildCss: {},
            contentChildClass: "",
            containerCss: {},
            returnDom: true, // 将DOM返回给他原来的父元素
            removeBtn: null,//指定后替换原有的removeBtn
        }
        $.extend(options, inOptions);
        var _this = $(this);
        _this.addClass('active');
        _this.css({ position: "relative" });
        var _container = $(document.createElement("div")).css(options['containerCss']);
        var _content = $(document.createElement("div"));
        var _header = $(document.createElement("div")).css(options['headerCss']);
        var _removeBtn = options['removeBtn'] == null ? $(document.createElement("button")) : options['removeBtn'];
        // var _parent=_this.parent();
        var _parents = [];//支持多个dom添加
        var _contentChild = $(document.createElement("div")).css(options['contentChildCss']);
        initDom();
        bindListen();
        if (_this[0]) {
            _this[0].removeBar = removeContainer;
        }

        let bar = new Object();
        bar.removeBar = _container[0].removeBar = removeContainer;
        bar.container = _container;
        bar.contentChild = _contentChild;
        return bar;

        function initDom() {
            _this.each(function (index) {
                _parents[index] = $(this).parent();
            });
            _container.addClass('bottom-bar-container');
            _content.addClass("bottom-bar-content");
            _header.addClass("bottom-bar-header" + options['headerClass']);
            _contentChild.addClass("bottom-bar-content-child" + options['contentChildClass']);

            //remove-btn
            if (options['removeBtn'] == null) {
                _removeBtn.addClass("bottom-bar-remove-btn ");
                _removeBtn.append("×");
            };
            _header.append(_removeBtn);



            if (!options['hasBackground']) {
                _container.addClass('no-background');
            }

            //title
            if (myTrim(options['title']) != '') {
                _header.append("<span class='bottom-bar-title'>" + options['title'] + "</span>");
            }
            //top-title
            if (myTrim(options['topTitle']) != "") {
                _container.addClass('top-titled');
                _content.attr('top-title', options['topTitle']);
            }

            //header
            _content.append(_header);
            //content
            _container.append(_content);
            //this
            _contentChild.append(_this);
            //content-child
            if (options['footerSpan']) {
                _contentChild.append("<span class='bottom-bar-title ' style='margin-top:5px;color:#eee !important'>最後に</span>");
            }
            _content.append(_contentChild);
            //containter
            $(options['body']).append(_container);
            _content.css('height', options['height']);
        }

        function bindListen() {
            //监听
            _removeBtn.on('click', function () {
                removeContainer();
            });
            _container.on('click', function (e) {
                if (e.target == e.currentTarget) {
                    removeContainer();
                }
            });
        }
        //高度设置
        function removeContainer() {
            _container.addClass('removed');
            //执行回调函数
            (options['onClose']());
            setTimeout(function () {
                _this.removeClass('active');
                // _parent.append(_this);
                //多个parent
                if (options['returnDom']) {
                    _this.each(function (index) {
                        _parents[index].append($(this));
                    })
                }
                _container.detach();
            }, 400);
        }

    };
})(jQuery);


/**
 * 说明：配置见options
 * ① hasBackground=true时，剩余部分会被偏黑色的颜色覆盖，点击此区域会关闭sidebar
 * ② 关闭时会把jquery对象返回给他原来的parent,使用的是append()方法， 所以不一定会返回到原来DOM树的位置，如果jquery对象返还后是可见的，
 * 为了不使位置发生变化尽量使parent只有这一个子元素
 * ③执行后返回sidebar的jquery对象，方便执行你的query操作
 * ④关闭sidebar的方法例子：$(selector).sideBar(); 关闭sidebar:$(selector)[0].removeSidebar()；（注意必须是js对象，不能是jquery对象）
 */
; (function ($) {
    $.fn.sideBar = function (inOptions) {
        let options = {
            body: $("body"),
            direction: 'right',//侧边栏位于左边还是右边
            hasBackground: false,//container是否有背景，如果true，则container的宽度是100%;如果false则container的宽度等于设置的sidebar 宽度
            title: "Nint China",
            width: "40vw",//sidebarcontent的宽度
            maxWidth: '90vw',//尽量不要改这个
            contentOpacity: 1,//透明度设置
            onClose: (function () { }),//关闭后的回调函数
            opacityChangeHover: false,//hover时提高opacity
            fullOpacity: false,//是否不透明
            leftShadow: true,//是否给sidebar边上添加阴影
            footerSpan: false,//注意用户这是sidebar的底部 <span class='jside-bar-title '>最後に</span>
            containerCss: {},
            contentChildCss: {},
            headerCss: {},
            returnDom: true,
            buttonClass: ""
        }
        $.extend(options, inOptions);
        let _this = $(this);
        _this.addClass('active');
        _this.css({ position: "relative" });
        let _container = $(document.createElement("div"));
        let _content = $(document.createElement("div"));
        let _header = $(document.createElement("div"));
        let _removeBtn = $(document.createElement("button"));
        // let _parent=_this.parent();
        let _parents = [];//支持多个dom添加
        let _contentChild = $(document.createElement("div"));
        _this.each(function (index) {
            _parents[index] = $(this).parent();
            this.removeSidebar = removeContainer;
        });
        _container.addClass('jside-bar-container ' + options['direction'] + '-sidebar ' + (options['returnDom'] ? '' : 'no-return-dom'));
        _content.addClass("jside-bar-content");
        _header.addClass("jside-bar-header");
        _contentChild.addClass("jside-bar-content-child");
        _removeBtn.addClass("jside-bar-remove-btn");
        if (options['buttonClass'] != "") {
            _removeBtn.addClass(options['buttonClass']);
        }

        if (!options['hasBackground']) {
            _container.addClass('no-background');
        }
        
        let cssClass = '';
        //title
        if (myTrim(options['title']) != '') {
            _header.append("<span class='jside-bar-title text-muted '>" + options['title'] + "</span>");
        }
        //opacity
        if (options['opacityChangeHover']) {
            cssClass += " opacity-change "
        }
        if (options['fullOpacity']) {
            cssClass += " full-opacity ";
        }
        if (!options['leftShadow']) {
            cssClass += " no-shadow"
        }
        _container.addClass(cssClass);
        //remove-btn
        _removeBtn.append("<i class='fa fa-angle-" + (options['direction']) + "'></i>");
        _content.append(_removeBtn);
        //header
        _content.append(_header);
        //content
        _container.append(_content);
        //this
        _contentChild.append(_this);
        //content-child
        if (options['footerSpan']) {
            _contentChild.append("<span class='jside-bar-title '>最後に</span>");
        }
        _content.append(_contentChild);
        //containter
        options['body'].append(_container);

        //高度设置
        _content.css('width', options['width']).css('max-width', options['max-width']);
        //清晰度设置
        _content.css('opacity', options['contentOpacity']);
        //Css Customize
        _container.css(options['containerCss']);
        _contentChild.css(options['contentChildCss']);
        _header.css(options['headerCss']);
        //监听
        if (options['buttonClass'] != "") {
            $("." + options['buttonClass']).on('click', function () {
                if (_container.hasClass('removed')) {
                    showSideBar();
                } else {
                    removeContainer();
                }
            });
        } else {
            _removeBtn.on('click', function () {
                if (_container.hasClass('removed')) {
                    showSideBar();
                } else {
                    removeContainer();
                }
            });
        }
        
        _container.on('click', function (e) {
            if (e.target == e.currentTarget) {
                if (_container.hasClass('removed')) {
                    showSideBar();
                } else {
                    removeContainer();
                }
            }
        });
        //返回sidebar
        let bar = new Object();
        bar.removeBar = _container[0].removeBar = removeContainer;
        bar.showSideBar = showSideBar;
        bar.container = _container;
        bar.contentChild = _contentChild;
        return bar;


        //funtions
        /**
         * 移除sidebar
         */
        function removeContainer() {
            _container.addClass('removed');
            _container.children().css('width', '0px');//2020/11/03防止侧边栏收回溢出
            //执行回调函数
            options['onClose']();
            if (!options['returnDom']) {
                return 0;
            }
            setTimeout(function () {
                _this.removeClass('active');
                // _parent.append(_this);
                //多个parent
                _this.each(function (index) {
                    _parents[index].append($(this));
                })
                _container.remove();
            }, 300);
        }

        /**
         * 显示bar
         */
        function showSideBar() {
            _container.children().css('width', options['width']);//2020/11/03侧边栏展开回复
            _container.removeClass('removed');
        }
    };
})(jQuery);



/**
 * jAlert 
 */
function jAlert(content, inOptions, func) {
    inOptions = arguments[1] != undefined ? arguments[1] : {};
    if (typeof inOptions != 'object') {
        inOptions = { title: inOptions };
    }
    if (arguments[2] != undefined) {
        inOptions['onClose'] = arguments[2];
    }
    var options = {
        onClose: null,
        parent: $("body"),
        title: "注意",
        removeTime: 300,
        whiteImgHeader: false,//使用nint_white.png (.white-img-header)
        alignTop: false, //panel 的位置是否靠上
        panelCss: {}, //panel css
        containerCss: {},
        btnText: "OK"//按钮显示的text
    }
    $.extend(options, inOptions);
    var _container = $(document.createElement("div")).css(options['containerCss']);
    var _panel = $(document.createElement("div")).css(options['panelCss']);
    var _panelHeading = $(document.createElement("div"));
    var _panelBody = $(document.createElement("div"));
    var _panelFooter = $(document.createElement("div"));
    var _removeBtnTop = $(document.createElement("button"));
    var _removeBtnBottom = $(document.createElement("button"));

    _container.addClass("alert-container" + (options['alignTop'] ? " align-panel-top" : ""));
    _panel.addClass("alert-panel");
    _panelHeading.addClass("alert-panel-heading");
    _panelBody.addClass("alert-panel-body");
    _panelFooter.addClass("alert-panel-footer");
    _removeBtnTop.addClass("alert-remove-button-top btn-remove btn");
    _removeBtnBottom.addClass("alert-remove-button-bottom btn-remove btn btn-sm btn-primary btn-gradient-primary light-hover btn-china btn-ec  ").html(options['btnText']);

    _panelHeading.html("<span class='alert-title-span title-span-pc low-weight-line'>" + (options['title']) + "</span>").append(_removeBtnTop);
    _panelBody.append(content);
    _panelFooter.append(_removeBtnBottom);
    _panel.append(_panelHeading).append(_panelBody).append(_panelFooter);
    _container.append(_panel);

    //添加class
    if (options['whiteImgHeader']) {
        _container.addClass('white-img-header');
    }

    options['parent'].append(_container);
    _container.delegate("button.btn-remove", 'click', remove);
    _container.on('click', function (e) {
        if (e.target == e.currentTarget) {
            remove(false);
        }
    });
    function remove() {
        var result = true;
        _panelBody.css({ height: _panelBody.outerHeight(), width: _panelBody.outerWidth() });
        if (typeof (options['onClose']) == 'function') {
            result = options['onClose']();
        }
        if (result == false) {
            return true;
        }
        _container.addClass("remove");
        setTimeout(function () {
            _container.remove();
        }, options['removeTime']);
    }

    return {
        dom: _container,
        remove: remove,
    };

}

/**
 * jConfirm
 */
function jConfirm(content, inOptions, func) {
    inOptions = arguments[1] != undefined ? arguments[1] : {};
    if (typeof inOptions != 'object') {
        inOptions = { title: inOptions };
    }
    if (arguments[2] != undefined) {
        inOptions['onClose'] = arguments[2];
    }
    var options = {
        onClose: null,
        parent: $('body'),
        title: "注意",
        removeTime: 300,
        alignTop: false, //panel 的位置是否靠上
        panelCss: {}, //panel css
        confirmText: '決定する',
        cancelText: 'キャンセル',
        containerCss: {},
        panelCss: {},
    }
    $.extend(options, inOptions);
    var _container = $(document.createElement("div")).css(options['containerCss']);
    var _panel = $(document.createElement("div")).css(options['panelCss']);
    var _panelHeading = $(document.createElement("div"));
    var _panelBody = $(document.createElement("div"));
    var _panelFooter = $(document.createElement("div"));
    var _removeBtnTop = $(document.createElement("button"));
    var _removeBtnBottom = $(document.createElement("button"));
    var _confirmButton = $(document.createElement("button"));

    _container.addClass("alert-container" + (options['alignTop'] ? " align-panel-top" : ""));
    _panel.addClass("alert-panel");
    _panelHeading.addClass("alert-panel-heading");
    _panelBody.addClass("alert-panel-body");
    _panelFooter.addClass("alert-panel-footer");
    _removeBtnTop.addClass("alert-remove-button-top btn-remove");
    _removeBtnBottom.addClass("alert-remove-button-bottom btn-remove btn btn-sm no-border btn-default  light-hover btn-china btn-ec  ").html(options['cancelText']);
    _confirmButton.addClass("alert-remove-button-bottom btn-confirm btn btn-sm no-border btn-primary btn-gradient-primary light-hover btn-china btn-ec ").html(options['confirmText']);


    _panelHeading.html("<span class='alert-title-span title-span-pc low-weight-line' style='font-size:14px'>" + options['title'] + "</span>").append(_removeBtnTop);
    _panelBody.append(content);
    //以后可追加配置顺序
    _panelFooter.append(_confirmButton).append(_removeBtnBottom);
    _panel.append(_panelHeading).append(_panelBody).append(_panelFooter);
    _container.append(_panel);

    options['parent'].append(_container);
    _container.delegate("button.btn-remove,button.btn-confirm", 'click', function (e) {
        remove(!$(e.target).hasClass('btn-remove'));
    });
    _container.on('click', function (e) {
        if (e.target == e.currentTarget) {
            remove(false);
        }
    });
    function remove(flag) {
        let result = true;
        _panelBody.css({ height: _panelBody.outerHeight(), width: _panelBody.outerWidth() });
        if (typeof (options['onClose']) == 'function') {
            result = options['onClose'](flag);
        }
        if (result == false) {
            return true;
        }
        _container.addClass("remove");
        setTimeout(function () {
            _container.remove();
        }, options['removeTime']);
    }
    _container[0].submit = function () {
        _confirmButton.click();
    };
    _container[0].removeConfirm = remove;
    return {
        dom: _container,
        confirm: remove,
    };

}

/**
 * 添加loading动画
 * 配置见options：
 * ①背景默认为偏黑色，偏白色可以设置bgWhite为true;
 * ②样式大致有四种： CONTENT中配置了三种，可以指定type 0  1 2 来控制；设置hasContent为false时候为第四种样式
 * ③_container会被返回，可以通过对它的操作（如remove()，addClass('success')）来自定义样式；
 */
function jLoading(inOptions) {
    let options = {
        parent: $("body"),
        hasContent: true,
        contentWidth: "100px",
        bottom: "0px",//content的bottom
        opaque: false,//不透明
        type: 2,//哪一种类型的content
        bgNint: true,//是否有nint.png背景图
        bgWhite: false,//是否用白色背景
        containerOpacity: 0.95,
        overflowHidden: false,//是否设置parent overflow-hidden 
        zIndex: 99999999999999,
        height: "100%",
    };
    let CONTENT = [
        //white-bar旋转的样式
        "<i class='fa fa-spinner-nint has-border-after'></i>",
        //点旋转的样式
        '<div class="loading-dot-container">        <div class="loading-dot" style="opacity:1;animation-delay:0s"></div>        <div class="loading-dot" style="opacity:0.9;animation-delay:0.1s"></div>        <div class="loading-dot" style="opacity:.8;animation-delay:0.2s"></div>        <div class="loading-dot" style="opacity:.7;animation-delay:0.3s"></div>        <div class="loading-dot" style="opacity:.6;animation-delay:0.4s"></div>        <div class="loading-dot" style="opacity:.5;animation-delay:0.5s"></div>        <div class="loading-dot" style="opacity:.4;animation-delay:0.5s"></div>       </div>',
        //star旋转
        '<div class="loading-dot-container " style="width: 100px; height: 100px;">        <div class="loading-dot loading-star" style="opacity:1;animation-delay:0s"></div>        <div class="loading-dot loading-star" style="opacity:0.9;animation-delay:0.1s"></div>        <div class="loading-dot loading-star" style="opacity:.8;animation-delay:0.2s"></div>        <div class="loading-dot loading-star" style="opacity:.7;animation-delay:0.3s"></div>        <div class="loading-dot loading-star" style="opacity:.6;animation-delay:0.4s"></div>        <div class="loading-dot loading-star" style="opacity:.5;animation-delay:0.5s"></div>        <div class="loading-dot loading-star" style="opacity:.4;animation-delay:0.5s"></div></div>',
        //三色球
        '<div class="loading-ball-container"><div class="loading-ball" style="background:#0c54ac;"></div><div class="loading-ball" style="background:#ecc81d;animation-delay:.5s"></div><div class="loading-ball" style="background:#e94c3c;animation-delay:1s"></div></div>',
    ];
    $.extend(options, inOptions);
    let _container = $(document.createElement("div"));
    let _content;
    _container.addClass("alert-loading-container");
    if (options['hasContent']) {
        _container.append(CONTENT[options['type']]);
        _content = _container.children()
        _content.css('width', options['contentWidth']).css('height', options['contentWidth']).css('bottom', options['bottom']);
        if (_content.width() <= 50) {
            _content.addClass('sm-content');
        }
    } else {
        _container.addClass('no-content');
    }
    //container,content css
    if (options['bgNint']) {
        _container.children().addClass("bg-nint");
    } else {
        _container.children().addClass("no-bg-nint");
    }
    if (options['bgWhite']) {
        _container.addClass("my-bg-white");
    }
    if (options['opaque']) {
        _container.addClass('opaque');
    }
    _container.css("opacity", options['containerOpacity']).css("z-index", options['zIndex']).css('height', options['height']);
    _container.fadeMove = function (inOptions) {
        let tempOptions = {
            time: 200,
        };
        $.extend(tempOptions, inOptions);
        _container.fadeOut(tempOptions['time']);
        options['parent'].css('overflow', '');
        setTimeout(function () {
            _container.remove();
        }, tempOptions['time']);
    }

    options['parent'].append(_container)
        .css('overflow', options['overflowHidden'] ? 'hidden' : '')
        .css('position', options['parent'].css('position') == 'static' ? 'relative' : '');


    return _container;
}


/**
 * 从底部alert
 * 给content中的dom元素绑定btn-bottom-alert-remove类后，点击将会关闭alert;
 * 其他参数见options
 */
function jBottomAlert(content, inOptions) {
    var options = {
        parent: $("body"),
        duration: 2000,//显示2000ms, 负数表示不关闭，手动调用方法关闭
        transition: 500,//动画效果需要的时间
        theme: 'default',
        position: 'bottom', //bottom top bottomLeft bottomRight topLeft topRight
        //style 扩展
        containerCss: {},
        panelCss: {},
    };
    //支持的themes
    const themeArr = {
        default: 'default', success: 'success',
        warning: 'warning', danger: 'danger',
        primary: 'primary', info: 'info', white: 'white'
    };
    //支持的position
    const positionArr = {
        bottom: 'bottom', top: 'top',
        bottomRight: 'bottom-right', bottomLeft: 'bottom-left',
        topRight: 'top-right', topLeft: 'top-left'
    };
    $.extend(options, inOptions);
    //theme 枚举处理
    options['theme'] = themeArr[options['theme']] ? themeArr[options['theme']] : 'default';
    let containerClass = [
        'bottom-alert-container',
        'bottom-alert-' + (positionArr[options['position']] ? positionArr[options['position']] : 'bottom'),
    ];
    let panelClass = [
        'bottom-alert-panel',
        'bottom-alert-' + options['theme']
    ];
    let _container = options['parent'].children('.' + containerClass.join('.'));
    _container = _container.length == 0
        ? $("<div class='" + containerClass.join(' ') + "'></div>") : _container;

    let _panel = $("<div class='" + panelClass.join(' ') + "'></div>");
    let _panelContainer = $("<div class='bottom-alert-panel-container'></div>")
    let _body = options['parent'];
    let timeFunc;
    processDom();
    //一些监听
    bindListen();
    return { container: _container, panel: _panel, remove: removeBottomAlert };

    function processDom() {
        //处理
        _panel.append(content).css('animation-duration', options['transition'] + 'ms').css(options['panelCss']);
        _container.append(_panelContainer.append(_panel)).css(options['containerCss']);
        if (_container.parent().length == 0) {
            _body.append(_container);
        }

        //渐进后准备关闭
        setTimeout(function () {
            if (options['duration'] >= 0) {
                timeFunc = setTimeout(function () {
                    removeBottomAlert();
                }, options['duration']);
            }
        }, options['transition']);
    }

    function bindListen() {
        _panel.delegate(".btn-bottom-alert-remove", 'click', removeBottomAlert);
        _panel.on('mouseover', function () {
            if (timeFunc != undefined) {
                clearTimeout(timeFunc);
                timeFunc = true;
            }
        });
        _panel.on('mouseout', function (e) {
            if (!_panel[0].contains(e.relatedTarget) && timeFunc === true) {
                timeFunc = setTimeout(removeBottomAlert, 1000);
            }
        });
    }


    function removeBottomAlert() {
        _panel.addClass('bottom-alert-remove');
        setTimeout(function () {
            _panel.css({
                'visibility': 'hidden',
                'min-height': '0px',
                'over-flow': 'hidden',
                height: _panel.outerHeight(),
            }).slideUp(300, function () {
                _panel.remove();
            });
        }, options['transition'] - 50);
    }
}



/**
 * top公告
 */
function jBulletin(inOptions) {
    let options = {
        contents: null,//要添加到公告的jquery对象
        before: null,//公告栏在哪一个dom前面
        after: null,//公告栏在哪一个dom后面
        parent: $("body"),//公告栏的parent； parent，before，after只有一个会生效，优先级为：before,after,parent
        time: 10000,//time ms 轮播一次 注意单位是毫秒
        defaultTitle: "<i class='fa fa-volume-up text-muted' >【お知らせ】</i>",
        mobileDefaultTitle: "<i class='fa fa-volume-up text-muted' ></i>",
        msPerPx: 15,//每px移动所需要的ms数
    };
    $.extend(options, inOptions);
    let _container = $(document.createElement("div")).addClass('bulletin-container');
    let _header = $(document.createElement("div")).addClass('bulletin-header text-muted');
    let _body = $(document.createElement("div")).addClass('bulletin-body');
    let _footer = $(document.createElement("div")).addClass('bulletin-footer');
    let _ul = $(document.createElement("ul")).addClass('bulletin-ul');
    let _viceTitleUl = $(document.createElement("ul")).addClass('bulletin-ul vice-title-ul');
    let _viceTitleContainer = $(document.createElement("div")).addClass('vice-title-container');
    let _lis = [];
    let _removeBtn = $(document.createElement("button")).addClass('no-border bulletin-button no-bg text-muted').html("×").css('font-size', '20px').attr('title', '閉じる');
    let activeIndex = 0;//active li是第几个
    let count = 0;//多少个li
    options['contents'].each(function (index) {
        let _content = $(this);
        let _child = $(document.createElement("div")).addClass('li-child').append(_content);
        let _li = $(document.createElement("li")).addClass('bulletin-li').append(_child).addClass(index == 0 ? 'active' : '').data('vice-title', _content.data('vice-title') == undefined ? '' : _content.data('vice-title'));
        _lis.push(_li);
        _ul.append(_li);
        // 副标题 list
        let _viceTitle = $(document.createElement("div")).addClass('vice-title').html(_li.data('vice-title'));//副标题可以用来放日期在header中，随着li的变换而变换
        let _viceTitleLi = $(document.createElement("li")).addClass('bulletin-li').append(_viceTitle);
        _viceTitleUl.append(_viceTitleLi);
        count++;
    });
    if (count == 0) {
        return true;
    }
    _viceTitleContainer.append(_viceTitleUl);
    _container.append(_header).append(_body).append(_footer);
    _body.append(_ul);
    _footer.append(_removeBtn);
    _header.html(checkPC() ? options['defaultTitle'] : options['mobileDefaultTitle']).append(_viceTitleContainer);
    //在li长度过长或者有多个li的时候，设置定时器来控制公告的轮播
    if (options['before'] != null) {
        options['before'].before(_container);
    } else if (options['after'] != null) {
        options['after'].after(_container);
    } else if (options['parent'] != null) {
        options['parent'].append(_container);
    }
    bindListen();
    bindListenY();
    return _container;

    //公告的上下轮播
    function bindListenY() {
        let _activeLi = _ul.children('li.active');
        //更新viceTitleUl 位置
        _viceTitleUl.css('margin-top', _ul.offset()['top'] - _activeLi.offset()['top']);
        _ul.css('margin-top', _ul.offset()['top'] - _activeLi.offset()['top']);//ul的transition在css中设置为500ms
        //限制body最大宽度
        _body.css('max-width', _container.outerWidth() - _footer.outerWidth() - _header.outerWidth());
        setTimeout(function () {
            let interVal = swipeLi(_ul.children('li.active'));
            //swipeLi返回它需要的时间，interVal后执行上下轮播，activeIndex+1,调用bindListenY();
            setTimeout(function () {
                activeIndex = (activeIndex + 1) % count;
                _ul.children("li.active").removeClass('active');
                _ul.children("li:eq(" + activeIndex + ")").addClass('active');
                bindListenY();
            }, interVal);
        }, 700);


    }
    //左右轮播li , 返回轮播需要的时间
    function swipeLi(dom) {
        let transition = options['time'];//默认是10s
        let width = dom.outerWidth();
        let _child = dom.children('div.li-child');
        let realWidth = _child.outerWidth();
        let marginLeft = 80;//clone-child margin-left
        let stayTime = 1000;//轮播完后停留的时间
        if ((realWidth - width) >= 10) {
            let _cloneChild = dom.children('div.li-child').clone().css('margin-left', marginLeft);;
            dom.append(_cloneChild);
            transition = (realWidth + marginLeft) * options['msPerPx'];
            //transition最少为3000ms
            transition = transition < 3000 ? 3000 : transition;
            let duration = 0;
            moveLi();
            function moveLi() {
                _child.css('transition', 'all ' + transition + "ms linear").css('margin-left', -realWidth - marginLeft);
                setTimeout(function () {
                    _child.css('transition', 'all 0s').css('margin-left', 0);
                    duration = duration + transition + stayTime;
                    if (duration >= options['time']) {
                        _cloneChild.remove();
                    } else {
                        setTimeout(function () {
                            moveLi();
                        }, stayTime);
                    }
                }, transition);
            }

        }
        return Math.max(Math.ceil(options['time'] / (transition + stayTime)) * (transition + stayTime), options['time']);
    }
    //其他监听 一般为button
    function bindListen() {
        _removeBtn.on('click', function () {
            _container.slideUp(300, function () {
                _container.remove();
            });
        });
    }
}


/**
 * author:wyj 853288676@qq.com
 * @param {*} inOptions 
 */
function myIntro(inOptions) {
    let options = {
        /**
         * {dom:,tip:,align:,sizePlus:} 
         * dom是对应的jQuery对象，tip是该dom的说明，align是限制tip在left,right,bottom,top，sizePlus:panel比dom大多少px
         *  */
        doms: [],
        start: 0,//开始步骤
        body: $('body'),
        before: function (start, oldStart) { },
        observe: false,
        sizePlus: 10,
        onClose: function () { },
    };
    options = $.extend(options, inOptions);
    let start = options['start'];
    let oldStart = -1;
    let _panel;
    let _tip;
    let _pagination;
    let _body = options['body'];
    let _window = $(window);
    let _bg = $(document.createElement('div')).addClass('my-intro-bg');
    let intro = {};
    let observer; //mutation observer

    intro.resetOptions = function (inOptions) {
        options = $.extend(options, inOptions);
    }
    intro.show = function (inOptions) {
        options = $.extend(options, inOptions);
        initIntroParams();
        show();
    };
    intro.jumpTo = function (step) {
        start = step;
        align();
    }
    intro.align = align;
    intro.hide = hide;

    return intro;

    function initIntroParams() {
        start = options['start'];
        oldStart = -1;
        _body = options['body'];
    }

    function show(inOptions) {

        let _targetDoms = options['doms'];
        //tip
        _tip = $(document.createElement('div')).addClass('my-intro-tip')
            .append("<div class='my-intro-tip-body'></div><div class='my-intro-tip-footer'><button class='btn-intro-prev btn-intro'><i class='ic ic-left'></i></button><button class='btn-intro-next btn-intro' ><i class='ic ic-right'></i></button><button class='btn-intro btn-intro-skip align-right'>close</button></div>").attr('hidden', true);
        //panel
        _panel = $(document.createElement('div')).addClass('my-intro-panel');
        //pagination
        _pagination = $(document.createElement('div')).addClass('my-intro-pagination');
        for (var count = 0; count < _targetDoms.length; count++) {
            _pagination.append("<i class='my-intro-page'></i>");
        }
        //bg
        _bg.html(_panel).append(_tip.append(_pagination));
        if (_bg.parent()[0] == undefined) {
            _body.append(_bg.show());
        }
        align();
        bindListen();
        //隐藏多余的panel
    }

    function align(alignOptions) {
        let defaultOptions = { before: true, after: true, options: false };
        alignOptions = arguments[0] ? arguments[0] : {};
        alignOptions = $.extend(defaultOptions, alignOptions);
        options = $.extend(options, alignOptions['options']);
        if (alignOptions['before']) {
            if (options['before'](start, oldStart) == false) {
                return true;
            }
        };
        //before process
        if (oldStart != start) {
            $('.my-intro-target-active').removeClass('my-intro-target-active');
            observe();
        }
        let _target = options['doms'][start];
        let _targetTip = _target['tip'] ? options['doms'][start]['tip'] : '';
        let _targetDom = _target['dom'].addClass('my-intro-target my-intro-target-active');
        //bg
        _bg.width(_body.innerWidth()).height(_body.innerHeight());
        //tips
        _tip.removeClass('tip-align-top tip-align-left tip-align-bottom tip-align-right').attr('hidden', false);
        _tip.children('.my-intro-tip-body').html("<span class='intro-tip-span'>" + _targetTip + "</span>");
        _tip.find('button.btn-intro-prev').attr('disabled', start == 0);
        _tip.find('button.btn-intro-next').attr('disabled', start == (options['doms'].length - 1));
        //panel
        _panel.attr('data-intro-step', start + 1).removeClass('number-align-top-right number-align-right number-align-left');
        //滚动target到视窗范围内
        scrollIntoView();
        //panel css
        let sizePlus = _target['sizePlus'] == undefined ? options['sizePlus'] : _target['sizePlus'];
        let panelCss = {
            top: _targetDom.offset()['top'] - sizePlus / 2,
            left: _targetDom.offset()['left'] - sizePlus / 2,
            width: _targetDom.outerWidth() + sizePlus,
            height: _targetDom.outerHeight() + sizePlus,
            boxShadow: ' 0 0px 15px rgba(0,0,0,.4) ,' + "0px 0px 0px 99999px" + " rgba(0,0,0,0.2)",
            position: (function () {
                if (typeof options['doms'][start]['position'] == 'function') {
                    return (options['doms'][start]['position'])();
                } else {
                    return options['doms'][start]['position'] != undefined ? options['doms'][start]['position'] : 'absolute';
                }
            })(),
        };
        if (panelCss['width'] > _body.innerWidth() && _target['sizePlus'] == undefined) {
            panelCss['width'] = _targetDom.outerWidth();
            panelCss['left'] = _targetDom.offset()['left'];
        }
        if (panelCss['position'] == 'fixed') {
            panelCss['left'] -= _window.scrollLeft();
            panelCss['top'] -= _window.scrollTop();
        }
        _panel.css(panelCss);
        //tip css
        let tipCss = {
            position: panelCss['position']
        };
        let offset = {
            'left': panelCss['left'],
            'right': (panelCss['position'] == 'fixed' ? _window.outerWidth() : _body.outerWidth()) - panelCss['left'] - panelCss['width'],
            'top': panelCss['top'],
            'bottom': (panelCss['position'] == 'fixed' ? _window.outerHeight() : _body.outerHeight()) - panelCss['top'] - panelCss['height']
        };
        //判断是否指定了tip的位置
        if (_target['align'] && $.inArray(_target['align'], ['left', 'right', 'top', 'bottom']) >= 0) {
            let functions = { 'left': alignLeft, 'right': alignRight, 'top': alignTop, 'bottom': alignBottom };
            functions[_target['align']]();
        } else {
            //没有指定则通过计算来判断
            switch (Math.max(offset['left'], offset['top'], offset['right'], offset['bottom'])) {
                case offset['left']:
                    alignLeft();
                    break;
                case offset['top']:
                    alignTop();
                    break;
                case offset['right']:
                    alignRight();
                    break;
                case offset['bottom']:
                    alignBottom();
                    break;
            }
        }
        // end switch
        _tip.css(tipCss);
        //pagination css
        _pagination.children('i.my-intro-page').removeClass('active');
        _pagination.children('i.my-intro-page:eq(' + start + ')').addClass('active');
        oldStart = start;

        //在targetDom或_panel不在视窗范围内的时候滚动到那里
        function scrollIntoView() {
            //vertical scroll
            if (_targetDom.offset()['top'] > (_window.scrollTop() + _window.innerHeight() - _targetDom.outerHeight()) || (_targetDom.offset()['top'] + _targetDom.outerHeight()) < _window.scrollTop()) {
                // _window.animate({scrollTop:_targetDom.offset()['top']-100});
                scrollAnimation(_targetDom.offset()['top'] - 100, window);
            }
            //horizon scroll
            if (_targetDom.offset()['left'] > (_window.scrollLeft() + _window.innerWidth() - _targetDom.outerWidth()) || (_targetDom.offset()['left'] + _targetDom.outerWidth()) < _window.scrollLeft()) {
                // _window.animate({scrollLeft:_targetDom.offset()['left']-100});
                scrollAnimation(_targetDom.offset()['left'] - 100, window, 'left');
            }
        }
        //放置tips
        function alignLeft() {
            tipCss['width'] = Math.min(panelCss['left'] - 20, 300);
            tipCss['left'] = panelCss['left'] - tipCss['width'] - 20;
            tipCss['top'] = panelCss['top'] + (panelCss['height'] - _tip.outerHeight()) / 2;
            _tip.addClass('tip-align-left');
        }
        function alignRight() {
            tipCss['width'] = Math.min(_body.outerWidth() - panelCss['left'] - panelCss['width'] - 20, 300);
            tipCss['left'] = panelCss['left'] + panelCss['width'] + 20;
            tipCss['top'] = panelCss['top'] + (panelCss['height'] - _tip.outerHeight()) / 2;
            //移動number-step的位置到右邊
            _panel.addClass('number-align-top-right');
            _tip.addClass('tip-align-right');
        }
        function alignTop() {
            tipCss['width'] = Math.min(_body.outerWidth(), 300);
            tipCss['left'] = panelCss['left'] - tipCss['width'] / 2 + panelCss['width'] / 2;
            tipCss['top'] = panelCss['top'] - _tip.outerHeight() - 20;
            _tip.addClass('tip-align-top');
        }
        function alignBottom() {
            tipCss['width'] = Math.min(_body.outerWidth(), 300);
            tipCss['left'] = panelCss['left'] + (panelCss['width'] - tipCss['width']) / 2;
            tipCss['top'] = panelCss['top'] + panelCss['height'] + 20;
            _tip.addClass('tip-align-bottom');
        }
    }
    // end function align

    function bindListen() {
        $(window).on('resize', function () {
            if (_bg.is(':visible')) {
                align();
            }
        });
        _bg.delegate('.btn-intro-prev', 'click', function (e) {
            start--;
            align();
        });
        _bg.delegate('.btn-intro-next', 'click', function (e) {
            start++;
            align();
        });
        _bg.delegate('.btn-intro-skip', 'click', function (e) {
            hide();
        });
        _bg.delegate('i.my-intro-page', 'click', function (e) {
            start = $(this).index();
            align();
        })
    }

    //添加mutation observe
    function observe() {
        if (observer != undefined) {
            observer.disconnect();
        }
        if (!options['observe'] && options['doms'][start]['observe'] != true) {
            return true;
        }
        MutationObserver = window.MutationObserver || window.WebkitMutationObserver || window.MozMutationObserver;
        observer = new MutationObserver(function (mutations) {
            if (oldStart != start) {
                observer.disconnect();
            } else {
                align({ before: false, after: false });
            }
        });
        observer.observe(options['doms'][start]['dom'][0], {
            attributes: true, attributeOldValue: true, childList: true,
            subtree: true, characterData: true, characterDataOldValue: true
        });
    }
    /**
     * distance移动的距离;
     * dom：滚动条对应的元素
     */
    function scrollAnimation(distance, dom, direction, frame) {
        let _dom = $(dom);
        direction = arguments[2] ? arguments[2] : 'top';
        frame = arguments[3] ? arguments[3] : 20;
        let height = direction == 'top' ? _dom.scrollTop() : _dom.scrollLeft();
        let count = 0;
        let limit = frame;
        let num = (height - distance) / limit;
        function move() {
            if (count > limit) {
                switch (direction) {
                    case "left":
                        _dom.scrollLeft(distance);
                        break;
                    default:
                        _dom.scrollTop(distance);
                }
                return false;
            }
            switch (direction) {
                case "left":
                    _dom.scrollLeft(height);
                    break;
                default:
                    _dom.scrollTop(height);
            }
            height -= num;
            count++;
            requestAnimationFrame(move);
        }
        move(height);
    }


    function hide() {
        if (observer != undefined) {
            observer.disconnect();
        }
        $('.my-intro-target-active').removeClass('my-intro-target-active');
        _bg.fadeOut(500, function () {
            _bg.remove();
            (options['onClose'])();
        })
    }
}


/**
 * js 模拟的web notification
 */

function myNotification(inOptions) {
    let options = {
        title: '来自<i class="ic ic-nint-text"></i>的通知:',
        content: "",
        duration: -1,//持续时间 ms -1表示手动关闭
        onClose: function () { },
        parent: $('body'),
        style: 'default',
        bottom: "40px",
    };
    options = $.extend(options, inOptions);
    let timeFunc;
    let _container;
    let _panel = $(document.createElement('div')).addClass('my-notification-panel text-500');
    let _panelHeader = $(document.createElement('div')).addClass('my-notification-panel-header');
    let _panelBody = $(document.createElement('div')).addClass('my-notification-panel-body');
    let _panelFooter = $(document.createElement('div')).addClass('my-notification-panel-footer');
    let _body = options['parent'];

    initDom();
    bindListen();

    return _panel;
    function initDom() {
        if ($('div.my-notification-container').length == 0) {
            _container = $(document.createElement('div')).addClass('my-notification-container');
            _body.append(_container);
        } else {
            _container = $('div.my-notification-container');
        }
        _container.css({
            bottom: options['bottom']
        });
        _panel.append(_panelHeader).append(_panelBody).append(_panelFooter);
        _panelHeader.html("<span class='my-notification-title'>" + options['title'] + "</span> <button class='my-notification-btn btn-notification-remove'><i class='ic ic-close'></i></button>");
        _panelBody.html(options['content']);
        _panelFooter.html((new Date()).Format('yyyy-mm-dd hh:ii:ss'));
        _container.append(_panel);
    }

    function bindListen() {
        //timeFunc
        if (options['duration'] && options['duration'] > 0) {
            timeFunc = setTimeout(function () {
                close();
            }, options['duration']);
        }
        _panel.delegate('button.btn-notification-remove', 'click', function () {
            close();
        });
    }

    function close() {
        options["onClose"]();
        _panel.addClass('notification-removed');
        setTimeout(function () {
            _panel.remove();
        }, 1000);
    }

}

(function () {
    if (Date.prototype.Format == undefined) {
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
    }
})();


/**
 * tool tip 插件
 */
(function ($) {
    $.fn.jTip = function (content, inOptions) {
        if (this.length == 0) {
            return true;
        }
        let options = {
            align: '', // top left bottom right
            theme: 'default',
            parent: $('body'),
            containerCss: function (css, dom) {
                return {};
            },
            angleCss: function (css, dom) {
                return {};
            },
            mouseout: function (e, dom) {
                return true;
            },
            mouseover: function (e, dom) {
                return true;
            },
            onShow: function (_dom) { },
            onHide: function (_dom) { },
            offset: 5,
            showDelay: 0,
            hideDelay: 2000,
            inheritContainer: null, //继承的 container 指定后将不新建 jtip-container dom
        };
        let themes = {
            white: {
                text: 'white',
                color: 'white',
            },
            default: {
                text: 'default',
                color: 'rgba(0,0,0,1)',
            },
            danger: {
                text: 'danger',
                color: 'rgb(217, 55, 29)',
            },
            info: {
                text: 'info',
                class: 'jtip-info',
                color: 'rgb(32, 136, 153)',
            },
            primary: {
                text: 'primary',
                color: 'rgba(70, 107, 168, 1)',
            },
        };
        let aligns = {
            top: {
                text: 'top',
                class: 'jtip-top',
            },
            left: {
                text: 'left',
                class: 'jtip-left',
            },
            bottom: {
                text: 'bottom',
                class: 'jtip-bottom',
            },
            right: {
                text: 'right',
                class: 'jtip-right',
            },
        }

        options = $.extend(options, inOptions);
        options.theme = themes[options.theme] ? themes[options.theme] : themes['default'];
        options.align = aligns[options.align] ? aligns[options.align] : aligns['top'];

        let offset = options['offset']; //偏移量20
        // doms
        let _container, _angle;
        let _parent = options['parent'];
        let _this = $(this);

        if (_parent.css('position') == 'static') {
            _parent.css('position', 'relative');
        }
        if (options['inheritContainer'] == null) {
            _container = $("<div class='jtip-container'></div>").hide();
        } else {
            _container = options['inheritContainer'].addClass('jtip-container');
            _angle = _container.children("div.jtip-angle");
        }
        if (_angle == undefined || _angle.length == 0) {
            _angle = $("<div class='jtip-angle'></div>");
        }

        if (_container.parent == undefined || _parent[0] != _container.parent()[0]) {
            _parent.append(_container.css({ left: 0, top: 0, visibility: 'hidden' }));
        };

        _container.append(_angle);

        bindListen();

        var obj = {
            dom: _container,
            align: function () {
                alignTip();
                return obj;
            },
            show: function () {
                showTip();
                return obj;
            },
            hide: function () {
                hideTip();
                return obj;
            }
        };
        return obj;

        function bindListen() {
            _this.on('mouseover', mouseoverHandler);
            _container.on('mouseover', function (e) {
                if (_container[0].jTipActiveTarget == undefined || _container[0].jTipActiveTarget != _this[0]) {
                    return true;
                };
                mouseoverHandler(e);
            });

            _this.on('mouseout', mouseoutHandler);
            _container.on('mouseout', mouseoutHandler);

            function mouseoverHandler(e) {
                if (options['mouseover'](e, _this) == false) {
                    return true;
                }
                showTip();
            }

            function mouseoutHandler(e) {
                let _target = e.originalEvent.relatedTarget;
                if (_this[0].contains(_target) || _container[0] == _target || _container[0].contains(_target) || options['mouseout'](e, _this) == false) {
                    return true;
                };
                hideTip();
            }
        }
        function showTip() {
            clearTimeout(_container[0].jTipHideFunc);
            clearTimeout(_container[0].jTipShowFunc);
            //_container mouseover 时不执行后面的操作
            if (_container.parent == undefined || _parent[0] != _container.parent()[0]) {
                _parent.append(_container.css({ left: 0, top: 0, visibility: 'hidden' }));
            };
            if (content.parent == undefined || content.parent()[0] != _container[0]) {
                _container.append(content);
            };
            if (_container[0].jTipActiveTarget != undefined && _container[0].jTipActiveTarget == _this[0] && _container.is(":visible")) {
                return true;
            };
            _container.css('visibility', 'visible');
            _container[0].jTipShowFunc = setTimeout(function () {
                if (options['onShow'](_this) == false) {
                    return true;
                };
                _container[0].jTipActiveTarget = _this[0];
                _container.show();
                alignTip();
            }, _container.is(":visible") ? 0 : options['showDelay']);

        }

        function hideTip() {
            clearTimeout(_container[0].jTipHideFunc);
            clearTimeout(_container[0].jTipShowFunc);
            _container[0].jTipHideFunc = setTimeout(function () {
                options['onHide'](_this);
                _container.css('visibility', 'hidden').hide();
            }, options['hideDelay']);
        }

        function alignTip() {
            let css = {}, angleCss = {};
            let borderColors = {
                borderTopColor: 'transparent',
                borderBottomColor: 'transparent',
                borderRightColor: 'transparent',
                borderLeftColor: 'transparent',
            };
            let constCss = {
                transform: 'translate(0px,0px)',
            };
            switch (options.align.text) {
                case 'top':
                    // console.log(_this.offset()['top'],_parent.offset()['top']);
                    Object.assign(css, {
                        top: _this.offset()['top'] - _parent.offset()['top'] - offset + _parent.scrollTop(),
                        left: (_this.offset()['left'] - _parent.offset()['left']) + _this.outerWidth() / 2 - _container.outerWidth() / 2 + _parent.scrollLeft(),
                    });
                    borderColors.borderTopColor = options['theme'].color;
                    constCss.transform = 'translate(0px,-100%)';
                    Object.assign(angleCss, {
                        top: "100%",
                        left: "calc(50% - 8px)",
                    });
                    break;
                case 'bottom':
                    Object.assign(css, {
                        top: _this.offset()['top'] - _parent.offset()['top'] + offset + _this.outerHeight(),
                        left: (_this.offset()['left'] - _parent.offset()['left'] - _this.outerWidth()) / 2,
                    });
                    borderColors.borderBottomColor = options['theme'].color;
                    Object.assign(angleCss, {
                        top: "-16px",
                        left: "calc(50% - 8px)",
                    });
                    break;
                case 'left':
                    Object.assign(css, {
                        top: _this.offset()['top'] - _parent.offset()['top'] - offset,
                        left: _this.offset()['left'] - _parent.offset()['left'] - offset,
                    });
                    constCss.transform = 'translate(-100%,0px)';
                    borderColors.borderLeftColor = options['theme'].color;
                    Object.assign(angleCss, {
                        top: "10px",
                        left: "100%",
                    });
                    break;
                case 'right':
                    Object.assign(css, {
                        top: _this.offset()['top'] - _parent.offset()['top'] - offset,
                        left: _this.offset()['left'] - _parent.offset()['left'] + _this.outerWidth() + offset,
                    });
                    borderColors.borderRightColor = options['theme'].color;
                    Object.assign(angleCss, {
                        top: "10px",
                        left: "-16px",
                    });
                    break;
            }
            //border color
            Object.assign(angleCss, borderColors);
            //background
            css.background = options['theme'].color;
            //constCss
            Object.assign(css, constCss);

            //customize css
            Object.assign(css, options['containerCss'](css, _this));
            Object.assign(angleCss, options['angleCss'](angleCss, _this));

            _container.css(css).attr('data-align', options['align'].text);
            _angle.css(angleCss);

        }


    };
})(jQuery);


