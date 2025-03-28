$(document).ready(function () {
    Rakuten.isLoading = false;

    $("#showCategory input").change(function () {
        var showCategory = $(this).val();
        var priceRow = $('#priceRow');
        if (showCategory == 5) {
            priceRow.show();
        } else {
            priceRow.hide();
        }
    });

    //$('#brand').on('keyup', function () {
    //    var $this = $(this);
    //    var title = $this.val();
    //    if (title.length) {
    //        if (!Rakuten.isLoading) {
    //            Rakuten.isLoading = true;
    //            $('#dropdown-autocomplete').remove();
    //            $.ajax({
    //                url: baseUrl + '/brand/autocomplete',
    //                type: 'POST',
    //                data: $("#f1").serialize(),
    //                success: function (resp) {
    //                    Rakuten.isLoading = false;
    //                    if (resp) {
    //                        $this.after(resp);
    //                        $('#dropdown-autocomplete').css({
    //                            'top': $this.position().top + 34,
    //                            'left': $this.position().left
    //                        }).show().find('li').on('hover', function () {
    //                            $(this).toggleClass('current');
    //                        }).on('click', function () {
    //                            $this.val($(this).text());
    //                            $('#dropdown-autocomplete').remove();
    //                        });
    //                    }
    //                }
    //            });
    //        }
    //    } else {
    //        $('#dropdown-autocomplete').remove();
    //    }
    //});
    //
    //$(document).on('click', function (e) {
    //    if ($(e.target).hasClass('dropdown-autocomplete')) {
    //        $('#dropdown-autocomplete').show();
    //    } else {
    //        $('#dropdown-autocomplete').hide();
    //    }
    //});
})