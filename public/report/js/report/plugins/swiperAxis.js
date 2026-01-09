/**
 * swiper axis js
 * css:swiperAxis.css 
 * API: _this[0].getX() 返回当前移动的距离
 *      _this[0].swiperTo(x,inOptions); x表示移动的总距离 inOptions参考move方法里面的options
 *      _this[0].resetSwiper(options); 重置swiper，手动重新对齐可以用，并且允许重新传入配置参数
 */
;(function($){
    $.fn.swiperAxis=function(inOptions){
        let options={
            alignVice:true,
            objectCss:{},//swiper-object 的css 指定padding的时候常用
            onResize:function(){
                return true;
            },//window.resize的执行函数
            resize:function(){
                return false;
            },//是否需要监听window.resize
            scrollSpeed:function(e){
                return 40;
            },//滚轮移动的速度
            onScroll:function(e){
                return true;
            },//滚轮事件是否响应
            moveSpeed:function(){
                if(options['direction']=='horizon'){
                    return _this.find('div.swiper-axis-content').length>0?_this.find('div.swiper-axis-content:eq(0)').width():_this.width();
                }else{
                    return _this.find('div.swiper-axis-content').length>0?_this.find('div.swiper-axis-content:eq(0)').height():_this.height();
                }
            },//点击按钮移动的距离
            animationSpeed:function(){
                return Math.max( ( isX ? _this.outerWidth():_this.outerHeight() ) / 2,200);
            },//滚动动画的speed
            animationLimit:function(){return 50},
            clickFrame:10,//点击按钮移动需要的帧数
            scrollFrame:10,//滚轮移动需要的帧数
            fixWidth:false,
            direction:'horizon',//vertical
            hideBtn:true,//是否需要显示button
            fixLimit:function(){
                return {correctMin:correctMin,correctMax:correctMax,maxX:maxX,minX:minX};
                // correct*表示最大移动的距离，  max min表示动画效果能移动的最大/最小距离
            },//可以调整滚动的距离限制，值可以为number，也可以为javascript表达式，如：return {minX:' minX + 10 '};
            disabled:function(){
                return false;
            },//是否使插件disabled
            afterMove:function(){},
            beforeMove:function(){return true},
            preventTouchDefault:true,//是否阻止touch事件default行為
        };
        options=$.extend(options,inOptions);
        let _this=$(this).addClass('swiper-axis-container').addClass(options['direction']=='horizon'?'':'vertical-align');
        let _leftBtn=$(document.createElement('button')).addClass('swiper-left-btn swiper-btn').attr('type','button').attr("hidden",options['hideBtn']);
        let _rightBtn=$(document.createElement('button')).addClass('swiper-right-btn swiper-btn').attr('type','button').attr("hidden",options['hideBtn']);
        let _contents=_this.children();
        let _object=$(document.createElement('div')).addClass('swiper-object');
        let maxX,minX;//limit
        let correctMax,correctMin;
        let containerWidth;
        let contentWidth;
        let isX=options['direction']=='horizon';//是横向还是纵向
        let isMoving=false;//记录是否在移动
        
        _this[0].swiperMove=move;
        _this[0].getX=getX;
        _this[0].getSwiperLimit=function(){return {correctMin:correctMin,correctMax:correctMax,maxX:maxX,minX:minX};}
        _this[0].resetLimit=function(datas){
            options=$.extend(options,inOptions);
            let fixed=options['fixLimit']();
            correctMin=fixed['correctMin']?fixed['correctMin']:correctMin;
            correctMax=fixed['correctMax']?fixed['correctMax']:correctMax;
            minX=fixed['minX']?fixed['minX']:minX;
            maxX=fixed['maxX']?fixed['maxX']:maxX;
        };
        _this[0].alignSwiper=align;
        _this[0].resetSwiper=function(inOptions){
            options=$.extend(options,inOptions);
            align();
        };
        _this[0].swiperTo=function(x,inOptions){
            move(x,inOptions,false);   
        };
        _this[0].swiperLeftBtn=_leftBtn;
        _this[0].swiperRightBtn=_rightBtn;

        initDom();
        align();
        bindListen();
        listenBtn();
        // process end
        function initDom(){
            _object.append(_contents);
            _this.append(_object);
            //light
            _contents.each(function(index){
                let _content=$(this);
                if(index==0){
                    _firstContent=_content;
                }   
                _content.children("div.swiper-axis-title").after('<i class="swiper-axis-light"></i>');
                if(_content.children('div.swiper-axis-vice-title').length>0){
                }
            });
            if(options['alignVice']){
                _leftBtn.addClass('align-vice');
                _rightBtn.addClass('align-vice');
            }
            _this.append(_leftBtn).append(_rightBtn);
        }
  
        function align(){
            contentWidth=getContentWidth();
            if(options['fixWidth']){
                if(isX&&getContentWidth()<_this.width()){
                    _this.width(getContentWidth());
                }else if(!isX&&getContentWidth()<_this.height()){
                    _this.height(getContentWidth());
                }
            }
            containerWidth=isX?_this.width():_this.height();
            correctMax=0;
            correctMin=-0+(containerWidth-contentWidth);
            correctMin=Math.min(correctMin,correctMax);
            maxX=correctMax+250;
            minX=correctMin-250;
            let fixed=options['fixLimit']();
            correctMin=fixed['correctMin']!=undefined?eval(fixed['correctMin']):correctMin;
            correctMax=fixed['correctMax']!=undefined?eval(fixed['correctMax']):correctMax;
            minX=fixed['minX']!=undefined?eval(fixed['minX']):minX;
            maxX=fixed['maxX']!=undefined?eval(fixed['maxX']):maxX;
            
        }
  
        function bindListen(){
            let mousedown=false;
            let index;
            let moveCount=0;
            let limit=5;//limit次以内move事件
            let recordIndex;//10次前的index
            // _this.on('mouseout',function(){mousedown=false});
            _this[0].mousedown=false;
            $(window).on('resize',function(e){
                if(!options['resize'](e)){
                    return true;
                }
                options['onResize']();
                align();
                move(0);
            });
            _this.on('mousedown',mouseDownHandler);
            _this.on('mousemove',mouseMoveHandler);
            _this.on("mousewheel DOMMouseScroll",mouseWheelHandler);
            _this.on('mouseup',function(e){
                if(options['disabled']()){
                    return true;
                }
                mousedown=false;
                mouseUpHandler(e);
                _this[0].mousedown=false;
            });
            _this.on('touchstart',function(e){
                if(options['disabled']()){
                    return true;
                }
                let newE=processEvent(e);
                mouseDownHandler(newE);
            });
            _this.on('touchmove',function(e){
                if(!mousedown||options['disabled']()){
                    return true;
                }
                let newE=processEvent(e);
                mouseMoveHandler(newE);
            });
            _this.on('touchend',function(e){
                if(options['disabled']()){
                    return true;
                }
                let newE=processEvent(e);
                mouseUpHandler(newE);
            });
            //部分浏览器mousedown 会触发mousemove
            $(document).on('mousemove',function(e){
                if(!mousedown||options['disabled']()){
                    return true;
                }
                e.preventDefault();
                moveCount++;
                if(moveCount>limit){
                    moveCount=0;
                    recordIndex=(isX?e.pageX:e.pageY);
                }
            });
            $(document).on('mouseup',function(e){
                if(!mousedown||options['disabled']()){
                    return true;
                }
                mouseUpHandler(e);
                _this[0].mousedown=false;
                mousedown=false;
            });
  
            //处理mobile 事件
            function processEvent(e){
                if(options['disabled']()){
                    return true;
                }
                if(e.target==e.currentTarget && options['preventTouchDefault']){
                    e.preventDefault();
                }
                let _touch = e.originalEvent.targetTouches[0]?e.originalEvent.targetTouches[0]:e.originalEvent.changedTouches[0];
                e.pageX=_touch.pageX;
                e.pageY=_touch.pageY;
                return e;
            }
            //滚轮
            function mouseWheelHandler(e){
                if(options['disabled']()||options['onScroll'](e)==false){
                    return true;
                }
                e.preventDefault();
                e.stopPropagation();
                let delta = (e.originalEvent.wheelDelta && (e.originalEvent.wheelDelta > 0 ? 1 : -1)) ||  // chrome & ie
                (e.originalEvent.detail && (e.originalEvent.detail > 0 ? -1 : 1));              // firefox
                let movey=delta>0?options['scrollSpeed'](e):-options['scrollSpeed'](e);
                _object[0].rafCount=( _object[0].rafCount!=undefined?( _object[0].rafCount+1):0 );
                let distance=movey+getX();
                let func=function(){};
                if(distance>correctMax){
                    func=function(){
                        move(correctMax,{useRaf:true,frame:30});
                    }
                }else if(distance<correctMin){
                    func=function(){
                        move(correctMin,{useRaf:true,frame:30});
                    }
                }
                move(distance,{useRaf:true,func:func,frame:options['scrollFrame']});
            }
  
  
            //touch mousedown
            function mouseDownHandler(e){
                if(options['disabled']()){
                    return true;
                }
                e.stopPropagation();
                _this[0].mousedown=mousedown=true;
                recordIndex=index=(isX?e.pageX:e.pageY);
                _object[0].rafCount = _object[0].rafCount!=undefined ? ( _object[0].rafCount+1):0;
            }
  
  
            function mouseMoveHandler(e){
                if(!mousedown||index==undefined||options['disabled']()){
                    return true;
                }
                e.stopPropagation();
                if( e.type != 'touchmove' || options['preventTouchDefault'] == true ){
                    e.preventDefault();
                }
                moveCount++;
                if(moveCount>limit){
                    moveCount=0;
                    recordIndex=(isX?e.pageX:e.pageY);
                }
                move((isX?e.pageX:e.pageY)-index+getX());
                index=isX?e.pageX:e.pageY;
            }
  
  
            function mouseUpHandler(e){
                if(options['disabled']()){
                    return true;
                }
                _this[0].mousedown=mousedown=false;
                let x;
                let distance;
                let func=function(){options['afterMove'](true);};
                let animationMove=Math.abs(
                    (isX?e.pageX:e.pageY)-recordIndex) > 
                    ( isX ? 
                        Math.min( _this.outerWidth() , options['animationLimit']() )
                        :
                        Math.min( _this.outerHeight() , options['animationLimit']() ) 
                    );
                if(animationMove){
                    if(isX){
                        x=(e.pageX-recordIndex)>0?options['animationSpeed']():-options['animationSpeed']();
                    }else{
                        x=(e.pageY-recordIndex)>0?options['animationSpeed']():-options['animationSpeed']();
                    }
                    distance=x+getX();
                }else{
                    x=getX();
                    distance=x;
                }
                if(distance>correctMax){
                    func=function(){
                        move(correctMax,{useRaf:true,frame:30});
                    }
                }else if(distance<correctMin){
                    func=function(){
                        move(correctMin,{useRaf:true,frame:30});
                    }
                }
                if(animationMove){
                    move(distance,{useRaf:true,func:func});
                }else{
                    func();
                }
                //fix bug 点击select option 时 e.pageX=0;
                recordIndex=0;
            }
  
  
        }
  
  
        function listenBtn(){
            let distance;
            let correctDistance;
            _rightBtn.on('click',function(e){
                if(options['disabled']()){
                    return true;
                }
                e.stopPropagation();
                distance=getX()-options['moveSpeed']('next');
                // _object[0].rafCount=_object[0].rafCount==undefined?0:_object[0].rafCount++;
                btnClickHandler();
            });
            _leftBtn.on('click',function(e){
                if(options['disabled']()){
                    return true;
                }
                e.stopPropagation();
                distance=getX()+options['moveSpeed']('last');
                // _object[0].rafCount=_object[0].rafCount==undefined?0:_object[0].rafCount++;
                btnClickHandler(e);
            });
  
            let btnClickHandler=function(){
                if(options['disabled']()){
                    return true;
                }
                if(isMoving){
                    return true;
                }
                isMoving=true;
                let func=function(){};
                if(distance>correctMax||distance<correctMin){
                    correctDistance=distance>getX()?correctMax:correctMin;
                    func=function(){
                        move(correctDistance,{
                            useRaf:true,
                            frame:30,
                            func:function(){}
                        });
                    }
                }
                move(distance,{
                    useRaf:true,func:func,
                    frame:typeof options['clickFrame'] == 'function' ? options['clickFrame'](distance) : options['clickFrame'], 
                });
            }
        }
  
        function move(x,funOptions,isTrusted){
            funOptions=arguments[1]?arguments[1]:{};
            isTrusted=arguments[2]||arguments[2]===false?arguments[2]:true;
            if(options['disabled']()&&isTrusted){
                return true;
            }
            let moveOptions={
                useRaf:false,
                frame:20,
                func:function(){},
                callback:true,
            };
            moveOptions=$.extend(moveOptions,funOptions);
            if(x>maxX){
                x=maxX;
            }else if(x<minX){
                x=minX;
            };
            if(isTrusted==false){
                if(x>correctMax){
                    x=correctMax;
                }else if(x<correctMin){
                    x=correctMin;
                }
            }
            //允许阻止滚动
            if(options['beforeMove'](x)==false){
                return true;
            }
            if(!moveOptions['useRaf']){
                _object.css('transform',new Matrix(1,0,0,1,isX?x:0,isX?0:x).toString());
                moveOptions['func']();
                options['afterMove'](isTrusted);
            }else{
                rafMove(new Matrix(1,0,0,1,isX?x:0,isX?0:x),[_object],'transform',moveOptions['frame'],{func:moveOptions['func'],isTrusted:isTrusted});
            }
        }
        function getX(){
            return isX?new Matrix(_object.css('transform')).e:new Matrix(_object.css('transform')).f;
        }
  
        function getContentWidth(){
            return isX?_object.outerWidth():_object.outerHeight();
        }
  
  
        //raf使得滚动效果更加平滑 frame可以手动设置
        function rafMove(y,doms,css,f,inOptions){
            isMoving=true;
            let rafOptions={
                func:function(){},
                isTrusted:true,
            };
            inOptions=arguments[4]?arguments[4]:0;
            rafOptions=$.extend(rafOptions,inOptions);
            let func=rafOptions['func'];
            let frame=f==0?5:f;
            let index=0;
            let addNum;
            if(css=='transform'){
                index=new Matrix(doms[0].css('transform'));
                addNum=new Matrix(1,0,0,1,(y.e - index.e) / frame, (y.f - index.f) / frame );
            }else{
                index=parseFloat(doms[0].css(css).replace('px',''));
                addNum=(y-index)/frame;
            }
            let originIndex=index;
            
            if(doms[0][0].rafCount==undefined){
                doms[0][0].rafCount=0;
            }
            let rafSignal=doms[0][0].rafCount;
            let count=0;
            move();
            function move(){
                for(let i in doms){
                    if(css=='transform'){
                        doms[i].css('transform',index.toString());
                    }else{
                        doms[i].css(css,(index)+'px');
                    }
                }
                options['afterMove'](rafOptions['isTrusted']);
                //最小1px
                if(css=='transform'){
                    index=index.multi(addNum);
                }else{
                    index+=addNum;
                }
                frame--;
                count++;
                if(frame <= 0 || (rafSignal-doms[0][0].rafCount) < 0 || checkOffset() ){
                    for(let i in doms){
                        if(css=='transform'){
                            doms[i].css('transform',index.toString());
                        }else{
                            doms[i].css(css,(index)+'px');
                        }
                    }
                    isMoving=false;
                    func();
                    return true;
                }
                requestAnimationFrame(move);
            }
            //判断offset是否超出
            function checkOffset(){
                if(css=='transform'){
                    return ( Math.abs(index.e - originIndex.e) >= Math.abs(y.e - originIndex.e) && y.e!=0 )
                        || ( Math.abs(index.f - originIndex.f) >= Math.abs(y.f - originIndex.f) && y.f!=0 );
                }else{
                    return Math.abs(index-originIndex) >= Math.abs(y-originIndex);
                }
            }
        }
  
        /**
         * 判断是否为移动设备
         */
        let isPC = function ()
        {
            var userAgentInfo = navigator.userAgent.toLowerCase();
            var Agents = new Array("android", "iphone", "symbianOS", "windows phone", "ipad", "ipod");
            var flag = true;
            for (var v = 0; v < Agents.length; v++) {
                if (userAgentInfo.indexOf(Agents[v]) > 0) { flag = false; break; }
            }
            return flag;
        }
        //css transform 2d matrix
        if(window.Matrix==undefined){
            (function(w){w.Matrix=function(a,b,c,d,e,f){let params;if(arguments.length===0||arguments[0]==='none'||arguments[0]===''){return new Matrix(1,0,0,1,0,0)}else if(isArray(a)){params=a}else if(typeof a==='string'){a=a.replace(/[^\d,.-]/g,'');params=a.split(',');for(var i in params){params[i]=parseFloat(params[i])}}else{params=[a,b,c,d,e,f]}if(this==window){return"matrix("+params.join(',')+")"}this.a=params[0];this.b=params[1];this.c=params[2];this.d=params[3];this.e=params[4];this.f=params[5];return this};Matrix.prototype={multi:function(m){if(!(m instanceof Matrix)){return false}let arr=[this.a*m.a+this.c*m.b,this.b*m.a+this.d*m.b,this.a*m.c+this.c*m.d,this.b*m.c+this.d*m.d,this.a*m.e+this.c*m.f+this.e,this.b*m.e+this.d*m.f+this.f,];return new Matrix(arr)},add:function(m){if(!(m instanceof Matrix)){return false}return new Matrix([this.a+m.a,this.b+m.b,this.c+m.c,this.d+m.d,this.e+m.e,this.f+m.f,])},sub:function(m){if(!(m instanceof Matrix)){return false}return new Matrix([this.a-m.a,this.b-m.b,this.c-m.c,this.d-m.d,this.e-m.e,this.f-m.f,])},toString:function(){let params=[this.a,this.b,this.c,this.d,this.e,this.f];return"matrix("+params.join(',')+")"}}})(window);
        }
    };
  })(jQuery);
  
  