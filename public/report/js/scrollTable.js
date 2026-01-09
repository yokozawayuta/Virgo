
//判断是否是IE，edge， ie和edge不适用raf(效果不好)
var getExplorer = (function () {
    var explorer = window.navigator.userAgent,
        compare = function (s) { return (explorer.indexOf(s) >= 0); },
        ie11 = (function () { return ("ActiveXObject" in window) })();
    if (compare("MSIE") || ie11) { return 'ie'; }
    else if (compare("Firefox") && !ie11) { return 'firefox'; }
    else if (compare("Chrome") && !ie11) {
    if (explorer.indexOf("Edge") > -1) {
            return 'edge';
    } else {
        return 'chrome';
    }
}
else if (compare("Opera") && !ie11) { return 'opera'; }
else if (compare("Safari") && !ie11) { return 'safari'; }
})();
/**
 * 判断是否为移动设备
 */
var isPC = function ()
{
    var userAgentInfo = navigator.userAgent.toLowerCase();
    var Agents = new Array("android", "iphone", "symbianOS", "windows phone", "ipad", "ipod");
    var flag = true;
    for (var v = 0; v < Agents.length; v++) {
        if (userAgentInfo.indexOf(Agents[v]) > 0) { flag = false; break; }
    }
    return flag;
};


/**
 * showScrollTable处理表格采用了setTimeout异步处理的方式，如果要等待showScrollTable执行完后执行某些操作，请在options里面配置callback即可
 * 如 showScrollTable(a,b,{
 *  callback:function(){
 *      console.log('表格加载完毕了！！！');
 *      },
 * });
 */
function showScrollTable(responseText,tableId,options){
    let selector="#table_01";
    let defaultOptions={
        //回调函数 
        callback:function(){},
        //图片懒加载
        loadImg:false,
    };
    selector=arguments[1]?arguments[1]:selector;
    options=arguments[2]?arguments[2]:defaultOptions;
    options=$.extend(defaultOptions,options);

    let _this=$(selector).css('width','100%');
    if($(".stat-table").length==0||$(selector).hasClass('empty')||$(selector).children("div.table-right").hasClass('myScroll')||!$(selector).is(":visible")){
        return false;
    }
    if(isPC()){
        _this.parent().css('overflow','hidden');
    }
    if(responseText!=''){
        _this[0].originalHtml=responseText;
    }else{
        _this.html(_this[0].originalHtml);
    }
    console.time('showScrollTable');
    let _tableHeaderLeft;
    let _tableHeaderRight;
    let _tableLeft;
    let _tableRight;
    let _rightContainer;
    let _leftContainer;
    let _leftHeaderContainer;
    let _rightHeaderContainer;
    let _leftThs;
    let _rightThs;
    let _rightTh2ndTr;//右表头的第二行
    let needAlignRightWidth=true;
    let localMode=-1;//本地存储的Mode 默认为-1 ， 即由系统自动选择
    let scrollMode;//Mode  0：默认模式 1：流畅模式（原生滚动条） 2: 低配模式 （IE下表格是一个整体）
    let _resizeBg;//resize背景
    let _resizeBar;//resize bar
    let _cloneBarContainerX;
    let _cloneBarX;//clone的barX
    _this.addClass('loading');
    setTimeout(process,0);
    // end
    function process(){
        initParams();
        initClass();//给_this添加或删除类
        //判断使用哪一种模式
        switch(scrollMode){
            case 1:
                //大部分浏览器的滚动条会挤压元素，这里要后align();
                initScrollVice();
                align();
                break;
            case 0:
                align();
                initScrollMain();
                break;
            case 2:
                //ie模式，整个表格添加横向和纵向滚动条
                align();
                initScrollIE();
                break;
            default:
                initScrollVice();
                align();
                break;
        }
        //初始化resize 和右宽度自适应
        initResize();
        //添加监听
        bindListen();
        //结束
        _this.removeClass('loading');
        console.timeEnd('showScrollTable');
        options['callback']();
    }
   

    /**
     * 添加类
     */
    function initClass(){
        _this.removeClass('vice-mode ie-mode loading');
    }

    /**
     * 初始化变量
     */
    function initParams(){
        $('body').addClass('is-'+getExplorer.toLowerCase() );
        _tableHeaderLeft=$("#table-header-left");
        _tableHeaderRight=$("#table-header-right");
        _tableLeft=$("#table-left");
        _tableRight=$("#table-right");
        _leftThs=Array();
        _rightThs=Array();
        _rightContainer=_this.children('div.table-right-container');
        _leftContainer=_this.children('div.table-left-container');
        _rightHeaderContainer=_this.children('div.table-header-right-container');
        _leftHeaderContainer=_this.children('div.table-header-left-container');
        _rightTh2ndTr=$(_tableHeaderRight.find('tr')[1]);
        _rightTh1ndTr=$(_tableHeaderRight.find('tr')[0]);
        _tableHeaderLeft.find('th').each(function(){
            _leftThs.push($(this));
        });
        _tableHeaderRight.find('tr:eq(1)').find('th').each(function(){
            _rightThs.push($(this));
        });
        _right1Ths=Array();
        _tableHeaderRight.find('tr:eq(0)').find('th').each(function(){
            _right1Ths.push($(this));
        });
        // 外联滚动条
        _cloneBarContainerX=_this.children('div.scroll-bar-container-x');
        _cloneBarX=_cloneBarContainerX.children('div.scroll-bar-x');


        if(isPC()){
            scrollMode=1;
        }else{
            scrollMode=2;
        }

        // 模式部分
        // let modeText=['系统选择','美化模式','流畅模式','IE模式'];
        // //localStorage
        // localMode=(localStorage.getItem('scroll-mode')==null&&localStorage.getItem('scroll-mode')>=0&&localStorage.getItem('scroll-mode')<=2)?-1:localStorage.getItem('scroll-mode');
        // localMode=parseInt(localMode);
        // //确定使用哪一种模式
        // if(localMode==-1){
        //     if(!isPC()||jQuery.inArray(getExplorer,['ie'])>=0 ){
        //         scrollMode=2;
        //     }else if(_leftContainer.find('tr').length>150&&_rightTh2ndTr.length>7){
        //         scrollMode=1;
        //     }else{
        //         scrollMode=0;
        //     }
        // }else{
        //     scrollMode=localMode;
        // }
        // $("#scrollModeGroup input[value="+localMode +"]").attr('checked',true);
        // $("#scroll-mode-checked-label>span").html(modeText[localMode+1]);

    }

    /**
     * common监听
     */
    function bindListen(){
  
    }

    /**
     * 初始化resize
     */
    function initResize(){
        if(!isPC()){
            return true;
        }
        let mouseover=false;
        let mousedown=false;
        let indexx=0;
        let limitWidth=_leftHeaderContainer.outerWidth();//初始化后的左边最大宽度；
        _this.append("<div class='scroll-resize-bg'></div><div class='scroll-resize-bar'></div>");
        _resizeBar=_this.children('div.scroll-resize-bar');
        _resizeBg=_this.children('div.scroll-resize-bg');
        _resizeBar.css({
            'left':_leftHeaderContainer.outerWidth(),
        });
        _resizeBg.css({
            'width':_leftHeaderContainer.outerWidth(),
        });

        _resizeBar.on('mouseover',function(e){
            mouseover=true;
        });
        _resizeBar.on('mouseout',function(e){
            mouseover=false;
        })
        _resizeBar.on('mousedown',function(e){
            e.stopPropagation();
            e.preventDefault();
            indexx=e.pageX;
            _resizeBg.show();
            mousedown=true;
            _resizeBar.addClass('hover');
            //调整大小
        })
        $(document).on('mouseup',function(e){
            if(mousedown){
                _resizeBar.removeClass('hover');
                _resizeBg.hide();
                resizeTable();
            }
            mousedown=false;
        });
        $(document).on('mousemove',function(e){
            if(!mousedown){
                return true;
            }
            let movex=e.pageX-indexx;
            _resizeBg.width(Math.min( _resizeBg.outerWidth()+movex,limitWidth));
            _resizeBar.css('left',_resizeBg.outerWidth());
            indexx=e.pageX;
        });

        //自适应宽度
        _resizeBg.width(_this.outerWidth()-Math.min(_this.outerWidth()*2/3,_tableRight.outerWidth()));
        resizeTable();
    }

    /**
     * 表格重置宽度
     */
    function resizeTable(){
        if(!isPC()){
            return true;
        }
        updateWidth();
        align();
        //2019-09-10 safari 浏览器 在某些情况下，outerWidth只能获取到表格显示部分的宽度，不能获取全部的宽度
        if(_leftContainer.outerWidth()<_tableLeft.outerWidth()||_resizeBg.outerWidth()!=_leftContainer.outerWidth()||_leftHeaderContainer.outerWidth()<_tableHeaderLeft.outerWidth()){
            _resizeBg.outerWidth(Math.max(_tableLeft.outerWidth(),_tableHeaderLeft.outerWidth()));
            updateWidth();
            align();
        }
        if(scrollMode==0){
            _rightContainer[0].resetOptions({
                x:{
                    maxWidth:_rightContainer.width(),//这里用width不用outerWidth()的原因是考虑到rightContainer的右border的1px宽度
                }
            });
            _rightContainer[0].resetScroll(true,false,false);
        }
        function updateWidth(){
            _leftHeaderContainer.outerWidth(_resizeBg.outerWidth());
            _resizeBar.css('left',_leftHeaderContainer.outerWidth());
            _resizeBg.outerWidth(_leftHeaderContainer.outerWidth());
            _leftContainer.outerWidth(_resizeBg.outerWidth());
            _rightContainer.outerWidth(_this.outerWidth()-_leftContainer.outerWidth()-1);
            _rightHeaderContainer.outerWidth(_this.outerWidth()-_leftContainer.outerWidth()-1);
            if(scrollMode==0){
                _this.css({
                    height:Math.min(_rightContainer.outerHeight(),_tableRight.outerHeight())+_rightHeaderContainer.outerHeight(),
                    width:Math.max( Math.ceil(_rightContainer[0].getBoundingClientRect().width)+Math.ceil(_leftContainer[0].getBoundingClientRect().width),Math.ceil(_this.parent()[0].getBoundingClientRect().width)),
                });  
            }
        }
    }

    /**
     * chrom firefox的逻辑
     */
    function initScrollMain(){
        _rightContainer.addScroll({
            x:{
                maxWidth:_rightContainer.outerWidth(),
                scrollSpeed:_rightContainer.width()/2,
                moveObjectWhenWheel:true,
                scrollHeight:8,
                onScroll:function(data){
                    if(tx==0){
                        _tableHeaderRight.removeClass('shadow-left');
                    }else{
                        _tableHeaderRight.addClass('shadow-left');
                    }
                },
                inlineDom:selector=="#table_trend"?[_tableHeaderRight]:[_rightTh2ndTr],
                inlineBar:[_cloneBarX],
                frame:jQuery.inArray(selector,['#table_trend',"#table_shop"])>=0?10:5
            },
            y:{
                maxHeight:'calc(100% - 54px)',
                //scrollSpeed:(_this.height()-54)*1/2,
                //scrollSpeed:(_this.height()-54-143)*1/4,
                scrollSpeed:160,
                scrollWidth:8,
                scrollMode:1,
                fixHeight:false,
                moveObjectWhenWheel:true,
                onScroll:function(data){
                    let ty=data['ty'];
                    if(ty==0){
                        _leftContainer.removeClass('shadow-top');
                    }else{
                        _leftContainer.addClass('shadow-top');
                    };
                    //img-td的高度默认为160px 图片懒加载
                    if(options['loadImg']){
                        let length=Math.abs(ty);
                        let indexHeight=160;
                        let height=_rightContainer.outerHeight();
                        let imgStart=parseInt(length/indexHeight)+1;
                        let imgEnd=imgStart+parseInt(height/indexHeight)+2;
                        while(imgStart<imgEnd){
                            let imgTd=document.getElementById('img-td-'+imgStart);
                            if(imgTd==undefined){
                                imgStart++;
                                continue;
                            }
                            let img=imgTd.getElementsByTagName('img')[0];
                            if(img.getAttribute('src')!=img.getAttribute('data-src')){
                                img.setAttribute('src',img.getAttribute('data-src'));
                            }
                            imgStart++;
                        }
                    }
                },
                inlineDom:[_tableLeft],
                frame:jQuery.inArray(selector,['#table_trend',"#table_shop"])>=0?15:5,
            },
            common:{
                listenWindowResize:false,
                observe:true,
            }
        });
        //监听
        _leftContainer.on('mousewheel DOMMouseScroll',function(e){
            _rightContainer[0].mouseWheelHandler(e);
        });
        _leftContainer.on('keydown',function(e){
            _rightContainer[0].keydownHandler(e);
        });
        _this.css({
            height:Math.min(_rightContainer.outerHeight(),_tableRight.outerHeight())+_rightHeaderContainer.outerHeight(),
            width:Math.max( Math.ceil(_rightContainer[0].getBoundingClientRect().width)+Math.ceil(_leftContainer[0].getBoundingClientRect().width),Math.ceil(_this.parent()[0].getBoundingClientRect().width)),
        });  
    };

    /**
     * 使用浏览器原生的滚动条
     */
    function initScrollVice(){
        _this.addClass('vice-mode');//低配和手机的模式
        //添加监听
        bindListenViceMode();
    }


    /**
     * IE模式
     */
    function initScrollIE(){
        _this.addClass('ie-mode');

    }

    /**
     * 流畅模式下的监听
     */
    function bindListenViceMode(){
        _rightContainer.scroll(function(e){
            //requestAnimationFrame(_leftContainer.scrollTop(_rightContainer.scrollTop()));
            //scrollRightAnimation(_rightContainer.scrollTop(),_leftContainer);
            _leftContainer.scrollTop(_rightContainer.scrollTop());
            _rightTh2ndTr.css("margin-left",0-_rightContainer.scrollLeft());

            //让情势的table-header-right 滚动条左右滚动时对齐
            if(selector=='#table_trend'&&scrollMode==1){
                _rightTh1ndTr.css("margin-left",0-_rightContainer.scrollLeft());
            }
            
            $(".btn-scroll-table-left").css("margin-left",10 + _rightContainer.scrollLeft());
            $(".btn-scroll-table-right").css("margin-right",0 - _rightContainer.scrollLeft());
            $(".btn-scroll-table").css("margin-top", _rightContainer.scrollTop());
            if(_rightContainer.scrollTop()>0){
                _rightHeaderContainer.addClass('shadow-bottom');
                _leftHeaderContainer.addClass('shadow-bottom');
            }else{
                _rightHeaderContainer.removeClass('shadow-bottom');
                _leftHeaderContainer.removeClass('shadow-bottom');
            }
            if(_rightContainer.scrollLeft()>0){
                _leftContainer.addClass('shadow-right');
                _leftHeaderContainer.addClass('shadow-right');
            }else{
                _leftContainer.removeClass('shadow-right');
                _leftHeaderContainer.removeClass('shadow-right');
            }

            //img-td的高度默认为160px 图片懒加载
            if(options['loadImg']){
                let length=_rightContainer.scrollTop();
                let indexHeight=160;
                let height=_rightContainer.outerHeight();
                let imgStart=parseInt(length/indexHeight)+1;
                let imgEnd=imgStart+parseInt(height/indexHeight)+2;
                while(imgStart<imgEnd){
                    let imgTd=document.getElementById('img-td-'+imgStart);
                    if(imgTd==undefined){
                        imgStart++;
                        continue;
                    }
                    let img=imgTd.getElementsByTagName('img')[0];
                    if(img.getAttribute('src')!=img.getAttribute('data-src')){
                        img.setAttribute('src',img.getAttribute('data-src'));
                    }
                    imgStart++;
                }
            }
        });
        //左表格滚动事件的传递
        _leftContainer.on("mousewheel DOMMouseScroll",function(e){
            let isShift=e.originalEvent.shiftKey;
            e.preventDefault();
            let delta = (e.originalEvent.wheelDelta && (e.originalEvent.wheelDelta > 0 ? 1 : -1)) ||  // chrome & ie
            (e.originalEvent.detail && (e.originalEvent.detail > 0 ? -1 : 1));        
            let distance;
            if(isShift){
                distance=(delta>0?_rightContainer.width()*(-1):_rightContainer.width())*2/3;
            }else{
                //distance=(delta>0?(54-_this.height()):(_this.height()-54))*2/3;
                distance = delta>0?(-160):160;
            }
            _rightContainer[0].scrollCount=_rightContainer[0].scrollCount?(_rightContainer[0].scrollCount++):0;
            scrollAnimation(distance+(isShift?_rightContainer.scrollLeft():_rightContainer.scrollTop()),_rightContainer,isShift?1:0);
            // console.log('orign',e.originalEvent);
            // var orignalEvt=e.originalEvent;
            // var evt=new WheelEvent('mousewheel');
            // evt.pageX=_rightContainer.offset()['top']+10;
            // evt.pageY=_rightContainer.offset()['left']+10;
            // evt.clientX=evt.pageX+_rightContainer.scrollLeft();
            // evt.clientY=evt.pageY+_rightContainer.scrollTop();
            // evt.deltaX=orignalEvt.deltaX;
            // evt.deltaY=orignalEvt.deltaY;
            // _rightContainer[0].dispatchEvent(evt);
        });
        _leftContainer.on('keydown',function(e){
            e.preventDefault();
            var evt = document.createEvent("KeyboardEvent");
            evt.initKeyboardEvent("keydown", false, false, null, 'U+0009',0,false,false,false,false,false,e.keyCode); 
            evt.key='ArrowDown';
            evt.code='ArrowDown';
            _rightContainer.focus();
            _rightContainer[0].dispatchEvent(evt);
        });
    }



    /**
     * 表格对齐
     */
    function align(){
        console.time('align');
        thHeight=52;
        _thleftWidths=[];
        _thrightWidths=[];
        //2019-04-28: 左右表头的高度用css写死为52px;
        console.time('1');
        console.time('2');
        for(var i=0,length=_leftThs.length;i<length;i++){
            _thleftWidths.push(_leftThs[i][0].getBoundingClientRect().width);   
        }
        console.timeEnd('2');
        if(needAlignRightWidth){
            _tableHeaderRight.find("thead  tr:eq(1) th").each(function(index,element){
                $(this).outerWidth($(this)[0].getBoundingClientRect().width);
                _thrightWidths.push($(this)[0].getBoundingClientRect().width);
            });
        }

        console.timeEnd('1');
        //左表格和左body对齐
        console.time('3');
        _tableLeft.children("tbody").find(" tr:first td").each(function(index,element){
            // var width=$(this).outerWidth();
            var thWidth=_thleftWidths[index];
            $(this).css('min-width',thWidth+'px').css('width',thWidth+'px');
        });
        console.timeEnd('3');
        console.time('4');
        let sumWidth=0;
        //右表格body和head宽度对齐,因为右边部分不能换行，所以宽度只需要在第一次生成表格的时候对齐就可以了
        if(needAlignRightWidth){
            _tableRight.children("tbody").find(" tr:first td").each(function(index,element){
                var width=$(this)[0].getBoundingClientRect().width;
                // var width=$(this).outerWidth();
                var thWidth=_thrightWidths[index];
                if(thWidth>width){
                    sumWidth+=thWidth;
                    _rightThs[index].css('min-width',thWidth+'px').css('width',thWidth+'px');
                    $(this).css('min-width',thWidth+'px').css('width',thWidth+'px');
                }else if(width>thWidth){
                    $(this).css('min-width',width+'px').css('width',width+'px');
                    _rightThs[index].css('min-width',width+'px').css('width',width+'px');
                    sumWidth+=width;
                }else{
                    sumWidth+=width;
                }
                if(selector=="#table_trend"&&index%2==1){
                    _tableHeaderRight.children('thead').children('tr:eq(0)').children('th:eq('+parseInt(index/2)+')').outerWidth(sumWidth);
                    sumWidth=0;
                }
            });
            needAlignRightWidth=false;
        }else{
            _tableRight.css('width','auto');
            _tableHeaderRight.css('width','auto');
            //2019-09-10 safari 浏览器 在某些情况下，outerWidth只能获取到表格显示部分的宽度，不能获取全部的宽度 , 这里要解除对表格max-width 100% 的限制
            _tableHeaderLeft.css('max-width','unset');
            _tableLeft.css('max-width','unset');
        }
        //考虑大部分浏览器原生滚动条对元素产生的挤压 情势的表格第一行也要滚动
        if(selector!='#table_trend'&&scrollMode==1){
            _tableHeaderRight.find('tr:eq(0) th').css('width',_tableRight[0].clientWidth);
        }
        //根据scrollMode做不同的处理
        switch(scrollMode){
            case 1:
                _tableLeft.css('margin-bottom',_rightContainer[0].offsetWidth-_rightContainer[0].clientWidth);
                _rightHeaderContainer.css('overflow','hidden').css('width',_rightContainer[0].clientWidth).css('border-right','1px solid #ddd');
                break;
            case 2:
                //IE模式下容器的宽度不能小于table的宽度
                _rightHeaderContainer.outerWidth(Math.max(_rightHeaderContainer.outerWidth(),_tableRight.outerWidth()));
                _rightContainer.outerWidth(_rightHeaderContainer.outerWidth());
                _this.outerWidth(_rightHeaderContainer.outerWidth()+_leftHeaderContainer.outerWidth());
                _this.outerHeight(Math.max(_leftContainer.outerHeight(),_tableLeft.outerHeight()));
            default:
                break;

        }
        //让情势的table-header-right 滚动条左右滚动时对齐，min-width控制不会压缩
        if(selector=='#table_trend'&&scrollMode==1){
            for(index=0;index<_right1Ths.length;index++){
                _right1Ths[index].css('min-width',_right1Ths[index].outerWidth());
            }
        }
        
        console.timeEnd('4');
        console.timeEnd('align');
    }
}




/**
 * distance移动的距离;
 * dom：滚动条对应的元素
 * type:0表示上下，1表示左右
 */
function scrollAnimation(distance,dom,type){
    type=arguments[2]?arguments[2]:0;
    let _dom=$(dom);
    let height=type==0?_dom.scrollTop():_dom.scrollLeft();
    let count=0;
    let limit=10;
    let num=(height-distance)/limit;
    let scrollCount=dom[0].scrollCount?dom[0].scrollCount:0;
    function move(){
        if(scrollCount<dom[0].scrollCount){
            return true;
        }
        if(count>limit ){
            if(type==0){
                _dom.scrollTop(distance);
            }else{
                _dom.scrollLeft(distance);
            }
            return false;
        }
        if(type==0){
            _dom.scrollTop(height);
        }else{
            _dom.scrollLeft(height);
        }
        height-=num;
        count++;
        requestAnimationFrame(move);
    }
    move(height);
}


//暂时没用到
function scrollRightAnimation(distance,dom){
    let _dom=$(dom);
    let count=0;
    let limit=60;
    num = distance/limit;
    function move1(){
        _dom.scrollTop(distance);
        distance-=num;
        count++;
        requestAnimationFrame(move1);
    }
    move1(distance);
}
