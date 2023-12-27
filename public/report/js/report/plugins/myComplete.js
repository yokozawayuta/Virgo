;(function($){
    $.fn.myComplete=function(inOptions){
        let options={
            // ajax confs
            url:'',
            ajaxData:function(){
                return {name:_this.val()};
            },
            success:function(data){
            },
            error:function(){
                console.error('myComplete ajax error');
                // if(typeof jAlert=='function'){
                //     jAlert('Error');
                // }else{
                //     alert('Error');
                // }
            },
            minLength:1,//最少输入多少字符
            returnDataType:'json',//controller f返回的data 类型
            delay:200,
            height:200,
            //width:0,
            parent:$('body'),
            innerHtml:'',
            // ajax confs end
            onComplete:function(){return true;},
            onClick:function(_target){},
            onClose:function(){return true;},
            animationVal:true,//是否需要动态输入value
            useAjax:true,//是否需要ajax
            liCss:{},//li 的 css
            ulCss:{},//ul 的 css
            ulPosition:'bottom',//ul 位於 input 的 下方還是上方 top bottom
        }
        if($(this).length>1){
            console.error('myComplete 不支持多个input！！！');
            return;
        }

        $.extend(options,inOptions);
        let _this=$(this).attr('autocomplete','off');//input
        let hoverIndex=-1,mouseoverIndex=-1;//mouseoverIndex：mouseover事件触发时获得的index而mouseover不一定要mousemove触发
        let compositionFlag=false;//是否正在用输入法
        let timeFunc,closeTimeFunc;//closeTimeFunc 关闭的 timefunc
        let _ul=$(document.createElement('div')).addClass('autocomplete-ul')
            .css({'z-index':9999,'position':'absolute'}).css(options['ulCss'])
            .addClass(options['ulPosition']=='top'?'autocomplete-ul-top':'');
        /* if(options['width']>0){
            _ul.css({'width':options['width']});
        } */
        let count=0;//input count
        let needInnerHtml=(typeof options['innerHtml']=='object'&&options['innerHtml'].length>0) || (typeof options['innerHtml']=='string'&&options['innerHtml']!='');//需要显示innerHtml
        let _htmlContainer=$("<div class='my-complete-html-container'></div>"),_liContainer=$("<div tabIndex='-1' class='my-complete-li-container'></div>");
        initDom();
        bindListen();
        _this[0].myComplete=completeHandler;
        return {dom:_ul,myComplete:completeHandler,closeUl:closeUl,showUl:showUl};

        function initDom(){
            _ul.append(_htmlContainer).append(_liContainer);
        }

    
        /**
         * 添加监听
         */
        function bindListen(){
            _this[0].addEventListener('compositionstart',function(){compositionFlag=true});
            _this[0].addEventListener('compositionend',function(){compositionFlag=false;completeHandler();});
                _this[0].addEventListener('focus',function(){
                    if(needInnerHtml){
                        showUl();
                    };
                    clearTimeout(closeTimeFunc);
                });
            _this[0].addEventListener('input',completeHandler);
            _this[0].addEventListener('blur',closeUl);
            _liContainer[0].addEventListener('keydown',keydownHandler)
            _this[0].addEventListener('keydown',keydownHandler);
            function keydownHandler(e){
                //方向键 ↓ 40 ↑ 38 回车 13
                if(jQuery.inArray(e.keyCode,[40,38,13])<0||_liContainer.find('li.autocomplete-li').length==0){
                    return true;
                }
                e.preventDefault();
                e.stopPropagation();
                if(e.keyCode==40){
                    hoverIndex++;
                }else if(e.keyCode==38){
                    hoverIndex--;
                }
                hoverIndex=Math.min(_liContainer.find('li.autocomplete-li').length-1,Math.max(0,hoverIndex));
                _hoverLi= _liContainer.find('li.autocomplete-li:eq('+hoverIndex+')');
                _liContainer.find('li.autocomplete-li').removeClass('hover');
                _hoverLi.addClass('hover');
                if(e.keyCode==13){
                    _hoverLi.click();
                }else{
                    if((_hoverLi.offset()['top']-_liContainer.offset()['top']+_hoverLi.outerHeight())>_liContainer.outerHeight()){
                        _liContainer.scrollTop(_hoverLi.offset()['top']-_liContainer.offset()['top']-_liContainer.outerHeight()+_hoverLi.outerHeight()+_liContainer.scrollTop());
                    }else if(_hoverLi.offset()['top']<_liContainer.offset()['top'] ){
                        _liContainer.scrollTop(_hoverLi.offset()['top']-_liContainer.offset()['top']+_liContainer.scrollTop());
                    }else if(_htmlContainer.offset()['top']<_liContainer.offset()['top']&&hoverIndex==0){
                        _liContainer.scrollTop(-50+_liContainer.scrollTop());
                    }
                }
            }
            _liContainer.delegate('li.autocomplete-li','mouseover',function(e){
                mouseoverIndex=$(this).index();
            });
            //mousemove的时候才触发hoverindex的改变
            _liContainer.delegate('li.autocomplete-li','mousemove',function(e){
                hoverIndex=mouseoverIndex;
                _liContainer.find('li.autocomplete-li').removeClass('hover');
                _liContainer.find('li.autocomplete-li:eq('+hoverIndex+")").addClass('hover');
            });
            //options['returnDataType']=='json'时候，插件来绑定监听
            _liContainer.delegate('li.autocomplete-li','click',function(){
                let _target=$(this);
                chooseLiHandler(_target);
            });
            //resize对齐
            $(window).on('resize',function(){
                alignUl();
            })
            //阻止滚轮事件冒泡
            _ul.on('mousewheel DOMMouseScroll',function(e){e.stopPropagation();});
            //选中li的handler
            function chooseLiHandler(_target){
                if(options['onClick'](_target)==false){
                    return true;
                }
                if(options['animationVal']){
                    animationVal(_target.data('value'),_target);
                }else{
                    _this.val(_target.html('value'));
                }
            }
            //动态过度input.value();
            function animationVal(value,_target){
                value+='';//轉string;
                let limit=value.length;
                let interval=50*10/limit;
                let index=1;
                render();
                function render(){
                    _this.val(value.substring(0,index));
                    index++;
                    if(index>limit){
                        return true;
                    }else{
                        setTimeout(function(){
                            render();
                        },interval);
                    }
                };
            }
        }
        // bind listen end

        //ajax方法
        function ajax(signal){
            _ul.addClass('loading');
            _liContainer.css({maxHeight:'40px'});
            if(options['useAjax']){
                $.ajax({
                    url: options['url'],
                    type: "POST",
                    data:options['ajaxData'](),
                    dataType: 'json',
                    success:function(data){
                        if(signal<count){
                            return true;
                        };
                        //处理 data
                        if( (options['success'])(data)===false){
                            return true;
                        };
                        renderUl(data);
                    },
                    error:options['error'],
                });
            }else{
                //不需要執行ajax 直接執行options['success']
                options['success'](renderUl);
            }

        }


        //输入完成后执行的函数
        function completeHandler(){
            if(options['onComplete']()==false){
                return true;
            }
            hoverIndex=-1;
            if(compositionFlag){
                return true;
            }
            count++;
            clearTimeout(timeFunc);
            clearTimeout(closeTimeFunc);
            //清空时取消匹配
            if(myTrim(_this.val())==""||myTrim(_this.val()).length<options['minLength']){
                _liContainer.html('');
                if(needInnerHtml){
                    showUl();
                }else{
                    _ul.detach();
                }
                return true;
            }
            timeFunc=setTimeout(function(){
                showUl();
                ajax(count);
            },options['delay']);
            _this.focus();
        };


        /**
         * 根据data渲染ul
         */
        function renderUl(data){
            if(options['useAjax']==false){
                _liContainer.html('');
            }else{
                _liContainer.find('li.autocomplete-li').remove();
            }
            _ul.removeClass('loading');
            if(options['returnDataType']=='html'||typeof data!='object'){
                _liContainer.html(data);
            }else{
                //返回值的说明：
                // ① ['','','',''] 会直接写入数组的每个值
                // ② [{value:'',html:'',attr:''},{},{}] <li> 标签的html会优先使用html,其次是value,同时会给li设置属性 data-attr=data['attr'];
                for(var i in data){
                    let _li=$(document.createElement('li')).addClass('autocomplete-li').css(options['liCss']);
                    if(typeof(data[i])=='string'){
                        _li.html(data[i]).data('value',data[i]);
                    }else{
                        for(var j in data[i]){
                            if(j == 'html' ){
                                _li.html(data[i][j]);
                            }else if( j == 'value' && data[i]['html']==undefined){
                                _li.html(data[i][j]);
                            }
                            if(j != 'html'){
                                let attr = typeof data[i][j] == 'object'?JSON.stringify(data[i][j]):data[i][j];
                                _li.attr('data-'+j,attr);
                            }
                        }
                    }
                    _liContainer.append(_li);
                }
                _liContainer.animate({maxHeight:options['height']},300,'linear');
            }
        }


        //顯示ul
        function showUl(){
            _ul.removeClass('loading');
            if(_ul.is(":visible")){
                return true;
            }
            _liContainer.css({maxHeight:options['height']});
            if(_htmlContainer.html()==''){
                _htmlContainer.append(options['innerHtml']);
            }
            alignUl();
            if(_ul.parent().length==0){
                options['parent'].append(_ul);
            }
        }
        //对齐ul
        function alignUl(){
            _ul.css({
                'top': _this.offset()['top'] 
                    + ( options['ulPosition']=='top'?-4:_this.outerHeight() )
                    - options['parent'].offset()['top'] 
                    + 2,
                'left':_this.offset()['left']-options['parent'].offset()['left'],
                'width':_this.outerWidth(),
            }).show();
        }
        //關閉ul
        function closeUl(needCallback,time,fadeTime){
            var needCallback = arguments.length == 0 ? true : arguments[0];
            var time = arguments.length > 1 ? arguments[1] : 200;
            var fadeTime = arguments.length > 2 ? arguments[2] : 500;
            if(needCallback && options['onClose']()==false){
                return true;
            }
            closeTimeFunc=setTimeout(function(){
                _ul.fadeOut(fadeTime,function(){
                    _ul.detach();
                });
            },time);
        }
        
    }
})(jQuery);



function myTrim(x) {
    return x.replace(/^\s+|\s+$/gm,'');
}
