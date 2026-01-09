(function($, undefined) {

    var $E = function() {
        $E.apply(this, arguments);
    };

    $.extend($E, {
        checkbox : {
            all : '#chk-all',
            box : '#chk-box',
            one : '.chk-one'
        },
        _checkbox : {
            checkAll : function() {
                $($E.checkbox.box).on('click',$E.checkbox.all,function() {
                    var checked = this.checked;
                    $($E.checkbox.box + ' ' + $E.checkbox.one + ':checkbox').each(function() {
                        if($(this).attr('disabled') != "disabled"){
                            $(this).attr('checked', checked);
                        }
                    });
                });
            },
            checkBox : function() {
                if ($($E.checkbox.box + ' ' + $E.checkbox.one + ':checkbox').length == $($E.checkbox.box + ' ' + $E.checkbox.one + ':checked').length) {
                    $($E.checkbox.all).attr('checked', true);
                }
            },
            checkOne : function() {
                $($E.checkbox.box).on('click',$E.checkbox.one + ':checkbox',function() {
                    if (!this.checked) {
                        $($E.checkbox.all).attr('checked', false);
                    } else {
                        $E._checkbox.checkBox();
                    }
                });
            }
        }
    });

    /**
	 * Public methods
	 */
    $.fn.ecore = function() {
		
    };
    $.ecore = function(opts) {
        if (typeof opts === 'object') {
            for ( var i = 0, l = opts.keys.length; i < l; i++ ) {
                switch (opts.keys[i]) {
                    case 'checkbox':
                        $.extend(true, $E.checkbox, opts.vals[i]);
                        break;
                }
            }
        }
        return $.ecore;
    };

    $.ecore.plugins = {
        checkAll : function() {
            $E._checkbox.checkAll();
            $E._checkbox.checkBox();
            $E._checkbox.checkOne();
        },
        checkBox : function() {
            $E._checkbox.checkBox();
        }
    };
    $.ecore.plugins.intro = function (opt) {
        var object = $.extend({}, {
            'showBullets': false,
            exitOnOverlayClick:false,
            nextLabel: '下个',
            prevLabel: '上个',
            skipLabel: null,
            doneLabel: '完成',
            tooltipPosition:'left'
        }, opt);
        
        if(typeof( this.intro === 'function')) {
            this.intro = introJs().setOptions(object);
        };
            return  this.intro;

    }
})(jQuery);

var Rakuten = $.ecore();
Rakuten.isLoading = false;
$(function() {
    $('#ShopForm_type').find('input[type="radio"]').on('change', function() {
        var type = $(this).val();
        if (type == 'month') {
            $('#month-range').show();
            $('#daily-range').hide();
        } else {
            $('#month-range').hide();
            $('#daily-range').show();
        }
    });
    $('div.number-row input').keyup(function(){
        this.value=this.value.replace(/[^\d\.]/g,'');
    })
});
function csvDownload(form_id,is_ajax){
    if(form_id){
        $('#is_csv').val(1);
        if(is_ajax){
            submit_button_ajax(form_id,"xls");
        }else{
            $('#'+form_id).submit();
        }
        $('#is_csv').val(0);
        return;
    }
    var current_url = location.href;
    if(current_url.indexOf("?") > 0 ){
        location.href = current_url+"&is_csv=1";
    }else{
        location.href = current_url+"?is_csv=1";
    }
}
function xlsDownload(form_id,is_ajax){
    if(form_id){
        $('#is_xls').val(1);
        if(is_ajax){
            submit_button_ajax(form_id,"csv");
        }else{
            $('#'+form_id).submit();
        }
        $('#is_xls').val(0);
        return;
    }
    var current_url = location.href;
    if(current_url.indexOf("?") > 0 ){
        location.href = current_url+"&is_xls=1";
    }else{
        location.href = current_url+"?is_xls=1";
    }
}