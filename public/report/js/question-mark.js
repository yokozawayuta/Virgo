//链接提示
var pltsoffsetX = 12;   // 弹出窗口位于鼠标左侧或者右侧的距离；3-12 合适
var pltsoffsetY = 6;  // 弹出窗口位于鼠标下方的距离；3-12 合适

//初始化
$(function () {
    $("body").append($('<div id="pltsTipLayer" style="display:none;word-break:break-all;word-wrap:break-word;height:auto;max-width:270px;padding: 2px 5px;border: 1px solid #878787;position: absolute;color: #4f4f4f;text-align:left; z-index:10002;background:#fee6d6;vertical-align:middle;font-size:12px;line-height:18px;box-shadow:1px 3px 3px #ccc;"></div>'));
    $(document).on('click', function(e) {
        if ($(e.target).hasClass('question-mark')||$(e.target).hasClass('paypay-mark')) {
                var pltsTipLayer = $("#pltsTipLayer");
                if (pltsTipLayer.length < 1) {
                    return true;
                }
                var currentTag = $(e.target);
                if(currentTag.data('max')) {
                    pltsTipLayer.css("max-width", currentTag.data('max'));
                }
                var content = currentTag.attr("title");
                if (content == "" || content == undefined) {
                    content = currentTag.attr("data-alt");
                    if (content == "" || content == undefined) {
                        content = currentTag.attr("data-pop");
                    }
                    else {
                        currentTag.attr("data-pop", content);
                        currentTag.attr("data-alt", "");
                    }
                }
                else {
                    currentTag.attr("data-pop", content);
                    currentTag.attr("title", "");
                }
                if (content != null && content != "" && content != undefined) {
                    if ('undefined' == typeof(document.body.style.maxHeight)) {
                        if (content.length > 30) {
                            pltsTipLayer.css("width", 270);
                        }
                        else {
                            pltsTipLayer.css("width", content.length * 13);
                        }
                    }
                    pltsTipLayer.html(content.replace(/\n|\0x13/g, "<br/>")).show();
                }
                else {
                    pltsTipLayer.hide();
                    return true;
                }
                $offset = $(e.target).offset();
                var popX = $offset.left + 20 + pltsoffsetX;
                var popY = $offset.top + 20 + pltsoffsetY; // + document.documentElement.scrollTop;
                
                var popHeight = pltsTipLayer.height();
                var popWidth = pltsTipLayer.width();
                if (popY + pltsoffsetY + popHeight > $(window).height() + $(document).scrollTop()) {
                    //popY += -popHeight - pltsoffsetY * 2;
                    popY -= popY + pltsoffsetY + popHeight - $(window).height() - $(document).scrollTop();
                }
                if (popX + pltsoffsetX + popWidth > $(window).width()) {
                    popX += -popWidth - pltsoffsetX * 2;
                }
                pltsTipLayer.css("top", popY < 0 ? 0 : popY).css("left", popX < 0 ? 0 : popX);
                return true;

        } else {
            $('#pltsTipLayer').hide();
        }
    });
});
