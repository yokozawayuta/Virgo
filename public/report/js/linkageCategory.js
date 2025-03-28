/**
 * Created by diaoshoujun on 15/4/24.
 */
$(function () {
    $(document).on('change', '.item-category-list', function () {
        if (!Rakuten.isLoading) {
            var $this = $(this);
            var level = $this.val() ? $this.data('level') : 0;
            var page = $this.val() ? $this.data('page') : '';
            var cid = $this.val();
            var page_type = $this.data('page_type');
            var amazontree = $this.attr('amazontree');
            $this.nextAll().remove();
            if (cid) {
                Rakuten.isLoading = true;
                $.ajax({
                    url: baseUrl + '/attribute/getItemCategoryByCid',
                    type: 'POST',
                    data: {
                        level: level,
                        cid: cid,
                        page: page,
                        page_type: page_type,
                        amazontree: amazontree
                    },
                    dataType: 'json',
                    success: function (resp) {
                        Rakuten.isLoading = false;
                        if (resp.ok) {
                            $this.after(resp.html);
                            var currentCid = resp.cid ? resp.cid : cid;
                            $('#item-category-cid').val(level + "_" + currentCid);
                        } else {
                            $this.next().remove();
                            $('#item-category-cid').val(cid);
                        }
                    }
                });
            } else {
                if (!$this.data('parent')) {
                    $('#item-category-cid').val("0_0");
                } else {
                    if(page_type=="amazon" && amazontree==0){
                        $('#item-category-cid').val($this.attr('data-level') + "_" + $this.data('parent'));
                    }else{
                        $('#item-category-cid').val((parseInt($this.attr('data-level')) - 1) + "_" + $this.data('parent'));
                    }
                }
            }
        }
    });
});